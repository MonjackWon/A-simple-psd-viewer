import {
  forwardRef,
  } from "react";
import type { fileProperties } from "./Viewer";

const InfoWin = forwardRef<null, { properties: fileProperties | null; setShowInfoWin: (show: boolean) => void }>(
  ({ properties }) => {
    const sizeStr = (origin: fileProperties["fileSize"]) => {
      if(origin){
        if(origin > 1024){
          if(origin > 1024* 1024){
            if(origin > 1024* 1024* 1024){
                // GB
                return (origin / 1024 / 1024 / 1024).toFixed(2) + "GB";
            }else{
              // MB
              return (origin / 1024 / 1024).toFixed(2) + "MB";
            }
          
          }else{
            return (origin / 1024).toFixed(2) + "KB";
          // KB
          }
        }else{
          // B
          return origin + "B";
        }
      }
      else
        return NaN;
    };
    return (
      <div className="info-win" >
        <div className="top-0 h-1 absolute left-0 w-full bg-blue-900"></div>
        <h2 className="text-lg font-bold mb-4">文件信息</h2>
        {!properties ? <p>未加载文件。</p> : (
          <div className="space-y-2">
            <p><strong>文件名:</strong> {properties.name}</p>
            <p><strong>文件大小:</strong> {sizeStr(properties.fileSize)}</p>
            <p><strong>图层数量:</strong> {properties.layerCount}</p>
            <p><strong>图像尺寸:</strong> {properties.width} x {properties.height} px</p>
          </div>
        )}
      </div>
    )
  })
  
export default InfoWin;