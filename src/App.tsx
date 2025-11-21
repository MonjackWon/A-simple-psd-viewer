import './App.css'
import { useRef, useState, useEffect} from 'react';
import { CgCoffee , CgSoftwareDownload, CgLink, CgInfo, CgFolder, CgMaximize, CgMaximizeAlt   } from "react-icons/cg";
import PSD from './Viewer.tsx'
import type { PSDViewerRef, fileProperties } from './Viewer.tsx';
import LinkWin from './LinkWin';
import type { LinkWinHandle } from './LinkWin';
import axios from 'axios';
import DownloadWin from './DownloadWin.tsx';
import InfoWin from './InfoWin.tsx';
import BuyMeACoffee from './BuyMeACoffee';

function App() {
  const psdViewerRef = useRef<PSDViewerRef>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const linkWinRef = useRef<LinkWinHandle | null>(null);
  const [showLinkWin, setShowLinkWin] = useState(false);

  // 保存最近加载的源数据以便下载（本地文件或从 URL 加载）
  const lastArrayBufferRef = useRef<ArrayBuffer | null>(null);
  const lastFilenameRef = useRef<string | null>(null);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  const [currentProperties, setCurrentProperties] = useState<fileProperties | null>(null);
  const [showInfoWin, setShowInfoWin] = useState(false);

  const [showCoffee, setShowCoffee] = useState(false);


  // 在组件挂载时检查 URL 参数
  useEffect(() => {
    const loadFromUrl = async () => {
      const params = new URLSearchParams(window.location.search);
      const urlParam = params.get('url');
      
      if (urlParam) {
        try {
          const resp = await axios.get(urlParam, { responseType: 'arraybuffer' });
          const arrayBuffer = resp.data as ArrayBuffer;
          // 保存源数据和文件名（从 URL 推断）
          lastArrayBufferRef.current = arrayBuffer;
          try {
            const parsed = new URL(urlParam);
            lastFilenameRef.current = decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || 'download.psd');
          } catch {
            lastFilenameRef.current = 'download.psd';
          }
          await psdViewerRef.current?.renderPsd(arrayBuffer);
        } catch (err) {
          const msg = (axios.isAxiosError(err) && err.response)
            ? `网络请求失败: ${err.response.status}`
            : (err instanceof Error ? err.message : String(err));
          console.error('从 URL 加载 PSD 失败: ' + msg);
        }
      }
    };
    
    loadFromUrl();
  }, []);


  // 在 PSDViewer 组件中添加回调
  const handlePropertiesChange = (properties: fileProperties) => {
    setCurrentProperties(properties);
    setCurrentProperties(prev => prev ? {
      ...prev,
      name: lastFilenameRef.current
      } : { name: lastFilenameRef.current } as fileProperties);
  };

  const handleSetShowDownloadMenu = (show: boolean) => {
    setShowDownloadMenu(show);
  }


  const openFile = () => {
    // 触发隐藏的 file input
    fileInputRef.current?.click();
  };

  const hideHeader = () => {
    const header = document.querySelector('header');
    const headerLine = document.querySelector('.header-line');
    const toollbar = document.querySelector('.toolbar');
    const content = document.querySelector('.content');
    const viewer = document.querySelector('.viewer');
    // 使用 collapsed 类代替直接使用 Tailwind 的 hidden，这样可以做透明度过渡
    if (header?.classList.contains('collapsed')) {
      header.classList.remove('collapsed');
      headerLine?.classList.remove('collapsed');
      toollbar?.classList.remove('top-0');
      toollbar?.classList.add('top-9');
      content?.classList.remove('top-5');
      content?.classList.add('top-14');
      content?.classList.remove('clicked');
      viewer?.classList.remove('clicked');
    }
    else{
      header?.classList.add('collapsed');
      headerLine?.classList.add('collapsed');
      toollbar?.classList.remove('top-9');
      toollbar?.classList.add('top-0');
      content?.classList.remove('top-14'); 
      content?.classList.add('top-5');
      content?.classList.add('clicked');
      viewer?.classList.add('clicked');
    }
  };

  const fullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };
  
  const openDownloadWin = () => setShowDownloadMenu(true); 
  const openLinkWin = () => setShowLinkWin(true);
  const openInfoWin = () => setShowInfoWin(true);
  const openBuyMeACoffee = () => setShowCoffee(true);

  const handleLinkConfirm = async () => {
    const url = linkWinRef.current?.getUrl();
    if (!url) {
      alert('请输入或选择 URL');
      return;
    }
    try {
      const resp = await axios.get(url, { responseType: 'arraybuffer' });
      const arrayBuffer = resp.data as ArrayBuffer;
      // 保存源数据和文件名（从 URL 推断）
      lastArrayBufferRef.current = arrayBuffer;
      try {
        const parsed = new URL(url);
        lastFilenameRef.current = decodeURIComponent(parsed.pathname.split('/').filter(Boolean).pop() || 'download.psd');
        
                // 更新文件名
      } catch {
        lastFilenameRef.current = 'download.psd';

      }
      await psdViewerRef.current?.renderPsd(arrayBuffer);
      setShowLinkWin(false);
    } catch (err) {
      const msg = (axios.isAxiosError(err) && err.response)
        ? `网络请求失败: ${err.response.status}`
        : (err instanceof Error ? err.message : String(err));
      alert('加载 PSD 失败: ' + msg);
    }
  };


  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const arrayBuffer = await file.arrayBuffer();
      // 保存源数据与文件名，便于下载源文件
      lastArrayBufferRef.current = arrayBuffer;
      lastFilenameRef.current = file.name;
      // 通过 ref 调用 Viewer 的 renderPsd 方法
      await psdViewerRef.current?.renderPsd(arrayBuffer);
      
    } catch (err) {
      alert('加载失败: ' + (err instanceof Error ? err.message : err));
    }
  };

  return (
    <>
    
    <header className='header w-screen h-8 select-none bg-blue-950 top-0 absolute'>
      <div className='flex items-center justify-center h-full'>
        <div className='text-white font-semibold flex-wrap flex-auto ms-2'>PSD Viewer</div>
      </div>      
    </header>
    <div className="header header-line w-screen h-1 bg-blue-900 top-8 absolute z-10"></div>
    <div className='toolbar w-screen h-5 bg-amber-50 shadow z-10 top-9 absolute'>
      <div className='flex items-center justify-center h-full flex-gap-2 left-0 absolute'>
        <div className="flex ms-2 me-2 rounded cursor-pointer hover:bg-amber-100 transition-colors duration-300 " onClick={openFile}><CgFolder/></div>
        <div className="flex me-2 rounded cursor-pointer hover:bg-amber-100 transition-colors duration-300 " onClick={openDownloadWin}><CgSoftwareDownload/></div>
        <div className="flex me-2 rounded cursor-pointer hover:bg-amber-100 transition-colors duration-300 " onClick={openLinkWin}><CgLink/></div>
        <div className="flex me-2 rounded cursor-pointer hover:bg-amber-100 transition-colors duration-300 " onClick={openInfoWin}><CgInfo/></div>
        <div className="flex me-2 rounded cursor-pointer hover:bg-amber-100 transition-colors duration-300 "><CgMaximize onClick={hideHeader} /></div>
        <div className="flex me-2 rounded cursor-pointer hover:bg-amber-100 transition-colors duration-300 "><CgMaximizeAlt onClick={fullScreen} /></div>
        <div className="flex rounded cursor-pointer hover:bg-amber-100 transition-colors duration-300 "><CgCoffee onClick={openBuyMeACoffee} /></div>
      </div>
    </div>
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".psd,.psb"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      {/* LinkWin 弹窗 */}
      {showLinkWin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowLinkWin(false)} />
          <div className="relative z-10">
            <LinkWin ref={linkWinRef}  />
            <div className="flex justify-end gap-2 mt-1">
              <button className="content-center-safe" onClick={() => setShowLinkWin(false)}>取消</button>
              <button className="text-white" onClick={handleLinkConfirm}>加载并渲染</button>
            </div>
          </div>
        </div>
      )}
      {/* DownloadWin 弹窗 */}
      {showDownloadMenu && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">  
          <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowDownloadMenu(false)} />
          <div className="relative z-10 bg-white p-4 shadow-lg min-w-[220px]">
            <DownloadWin arrayBuffer={lastArrayBufferRef.current!} filename={lastFilenameRef.current || 'download.psd'} setShowDownloadMenu={handleSetShowDownloadMenu}/>
          </div>
        </div>
      )}
      {showInfoWin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">  
          <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowInfoWin(false)} />
          <div className="relative z-10 bg-white p-4 shadow-lg min-w-[220px]">
            <InfoWin properties={currentProperties} setShowInfoWin={setShowInfoWin}/>
          </div>
        </div>
      )}
      {showCoffee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">  
          <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowCoffee(false)} />
          <div className="relative z-10 bg-white p-4 shadow-lg min-w-[220px]">
            <BuyMeACoffee  username="monjack" />
          </div>
        </div>
      )}



    </div>
    
    <div className='content w-screen bg-gray-200 top-14 absolute overflow-auto'>
      <div className='pt-2 bg-gray-50   w-screen flex items-start justify-center'>
        <PSD ref={psdViewerRef} onPropertiesChange={handlePropertiesChange}/>   
      </div>
    </div>
    </>
  )
}

export default App;