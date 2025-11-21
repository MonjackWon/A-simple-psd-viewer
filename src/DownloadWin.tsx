import { forwardRef, useRef } from "react";

type DownloadWinProps = {
  arrayBuffer: ArrayBuffer;
  filename: string;
  setShowDownloadMenu?: (show: boolean) => void;
};

const DownloadWin = forwardRef<null,DownloadWinProps>(
  ({ arrayBuffer, filename, setShowDownloadMenu },) => {
    // 保存最近加载的源数据以便下载（本地文件或从 URL 加载）
    const lastArrayBufferRef = useRef<ArrayBuffer | null>(null);
    const lastFilenameRef = useRef<string | null>(null);
    
    const downloadBlob = (filename: string, blob: Blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    };

    // 根据当前 canvas 或源 ArrayBuffer 导出不同格式
    const handleDownload = (format: "png" | "jpeg" | "webp" | "psd") => {
      // PSD 源文件下载
      if (format === "psd") {
        const buf = lastArrayBufferRef.current;
        if (!buf) {
          alert("没有可下载的源文件（请先加载 PSD）。");
          return;
        }
        const base = lastFilenameRef.current
          ? lastFilenameRef.current.replace(/\.[^/.]+$/, "")
          : "source";
        const blob = new Blob([buf], { type: "application/octet-stream" });
        downloadBlob(`${base}.psd`, blob);
        setShowDownloadMenu?.(false);
        return;
      }

      // 导出 canvas 图像
      const canvas = document.querySelector(
        ".viewer canvas"
      ) as HTMLCanvasElement | null;
      if (!canvas) {
        alert("未找到渲染的画布，请先加载 PSD。");
        return;
      }

      const mime =
        format === "png"
          ? "image/png"
          : format === "jpeg"
          ? "image/jpeg"
          : "image/webp";
      const base = lastFilenameRef.current
        ? lastFilenameRef.current.replace(/\.[^/.]+$/, "")
        : "export";

      // 使用 toBlob（异步）
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            alert("导出失败：无法生成图像数据。");
            return;
          }
          downloadBlob(`${base}.${format === "jpeg" ? "jpg" : format}`, blob);
          setShowDownloadMenu?.(false);
        },
        mime,
        0.92
      );
    };

    lastArrayBufferRef.current = arrayBuffer;
    lastFilenameRef.current = filename;
    setShowDownloadMenu?.(true);

    return (
      <>
        <div className="top-0 h-1 w-full bg-blue-900 absolute left-0"></div>
        <div className="font-semibold mb-2">选择下载格式</div>
        <div className="flex flex-col gap-2">
          <button
            className="px-3 py-1 bg-gray-100 rounded focus-within:bg-gray-200"
            onClick={() => handleDownload("png")}
          >
            导出 PNG
          </button>
          <button
            className="px-3 py-1 bg-gray-100 rounded focus-within:bg-gray-200"
            onClick={() => handleDownload("jpeg")}
          >
            导出 JPEG
          </button>
          <button
            className="px-3 py-1 bg-gray-100 rounded focus-within:bg-gray-200"
            onClick={() => handleDownload("webp")}
          >
            导出 WebP
          </button>
          <button
            className="px-3 py-1 bg-gray-100 rounded focus-within:bg-gray-200"
            onClick={() => handleDownload("psd")}
          >
            下载源文件 (PSD)
          </button>
        </div>
        <div className="flex justify-end mt-3">
          <button
            className="px-3 py-1"
            onClick={() => {setShowDownloadMenu?.(false)}}
          >
            取消
          </button>
        </div>
      </>
    );
  }
);

export default DownloadWin;
