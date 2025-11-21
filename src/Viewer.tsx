import type { JSX } from "react";
import { MdZoomIn, MdZoomOut } from "react-icons/md";

import {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from "react";
import Psd from "@webtoon/psd";
import { ColorMode, Depth } from "@webtoon/psd";
import { useHotkeys } from "react-hotkeys-hook";

interface PSDViewerProps {
  onPropertiesChange?: (properties: fileProperties) => void;
}

export interface fileProperties {
  name: string | null;
  width: number;
  height: number;
  channelCount: number;
  depth: Depth;
  colorMode: ColorMode;
  layerCount: number;
  fileSize: number;
}

export interface PSDViewerRef {
  renderPsd: (arrayBuffer: ArrayBuffer) => Promise<void>;
}

function PSDViewer(props: PSDViewerProps, ref: React.Ref<PSDViewerRef>) {
  const { onPropertiesChange } = props;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scaleRef = useRef<number>(1); // 缩放倍数
  const redrawRef = useRef<(() => void) | null>(null); // 保存 draw 函数引用
  const [isAltPressed, setIsAltPressed] = useState(false);

  // 拖拽状态
  const dragStateRef = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  // 暴露 renderPsd 方法供父组件调用
  useImperativeHandle(
    ref,
    () => ({
      renderPsd,
    }),
    []
  );

  const viewerObj = document.querySelector(".viewer");

  const keyMap = {
    ZOOMIN: "alt+equal",
    ZOOMOUT: "alt+minus",
    COPY: "ctrl+c",
  };

  const zoominHandle = (time:number=1.02) => {
    scaleRef.current *= time; // 放大 2%
    redrawRef.current?.();
  };
  const zoomouthandle = (time:number=0.98) => {
    scaleRef.current *= time; // 缩小 2%
    redrawRef.current?.();
  };

  useHotkeys(keyMap.ZOOMIN, () => {
    zoominHandle();
  });
  useHotkeys(keyMap.ZOOMOUT, () => {
    zoomouthandle();
  });

  // 鼠标拖拽事件处理
  const handleMouseDown = (e: MouseEvent) => {
    const container = containerRef.current;
    const canvas = canvasRef.current;

    // 只有在 canvas 上按下鼠标才触发拖拽
    if (!container || !canvas || e.target !== canvas) return;

    dragStateRef.current.isDragging = true;
    dragStateRef.current.startX = e.pageX;
    dragStateRef.current.startY = e.pageY;
    dragStateRef.current.scrollLeft = container.scrollLeft;
    dragStateRef.current.scrollTop = container.scrollTop;

    canvas.style.cursor = "grabbing";
  };

  const handleMouseMove = (e: MouseEvent) => {
    const container = containerRef.current;
    if (!container || !dragStateRef.current.isDragging) return;

    const walkX = e.pageX - dragStateRef.current.startX;
    const walkY = e.pageY - dragStateRef.current.startY;

    container.scrollLeft = dragStateRef.current.scrollLeft - walkX;
    container.scrollTop = dragStateRef.current.scrollTop - walkY;
  };

  const handleMouseUp = () => {
    dragStateRef.current.isDragging = false;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "grab";
    }
  };

  const handleMouseEnter = () => {
    if (canvasRef.current && !dragStateRef.current.isDragging) {
      canvasRef.current.style.cursor = "grab";
    }
  };

  const handleMouseLeave = () => {
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "default";
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Alt") {
        setIsAltPressed(true);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Alt") {
        setIsAltPressed(false);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const isAltCurrentlyPressed = event.altKey;
      if (isAltCurrentlyPressed) {
        if (event.deltaY > 0) {
          zoomouthandle();
        } else {
          zoominHandle();
        }
      } else {
        viewerObj?.scrollBy({
          top: event.deltaY > 0 ? 50 : -50,
          behavior: "smooth",
        });
      }
    };

    // 添加监听
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("wheel", handleWheel, { passive: false });

    // canvas 事件监听（在这里添加而不是 document）
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener("mousedown", handleMouseDown);
      canvas.addEventListener("mouseenter", handleMouseEnter);
      canvas.addEventListener("mouseleave", handleMouseLeave);
    }

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    // 清理函数
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);

      if (canvas) {
        canvas.removeEventListener("mousedown", handleMouseDown);
        canvas.removeEventListener("mouseenter", handleMouseEnter);
        canvas.removeEventListener("mouseleave", handleMouseLeave);
      }

      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isAltPressed, viewerObj]);
  // 公共渲染方法，file/URL 都调用
  const renderPsd = async (arrayBuffer: ArrayBuffer) => {
    const psdFile = Psd.parse(arrayBuffer);
    const width = psdFile.width;
    const height = psdFile.height;
    const windowHeight = window.innerHeight;
    const viewerHeight = windowHeight;
    const compositeBuffer = await psdFile.composite();

    // 设置文件属性
    const properties: fileProperties = {
      name: null,
      width: psdFile.width,
      height: psdFile.height,
      channelCount: psdFile.channelCount,
      depth: psdFile.depth,
      colorMode: psdFile.colorMode,
      layerCount: psdFile.layers?.length || 0,
      fileSize: arrayBuffer.byteLength,
    };

    onPropertiesChange?.(properties);

    // 把原始像素先绘制到离屏 canvas（保持原始分辨率）
    const imageData = new ImageData(
      new Uint8ClampedArray(compositeBuffer),
      width,
      height
    );
    const offscreen = document.createElement("canvas");
    offscreen.width = width;

    offscreen.height = height;

    const offCtx = offscreen.getContext("2d");
    offCtx?.putImageData(imageData, 0, 0);

    // 创建展示 canvas
    const displayCanvas = document.createElement("canvas");
    const displayCtx = displayCanvas.getContext("2d");

    const draw = () => {
      const container = containerRef.current;
      if (!container || !displayCtx) return;
      const rect = container.getBoundingClientRect();
      // 优先按容器高度填满（保持纵横比），但如果按高度计算的宽度超过容器宽度，则退回按宽度适配
      let containerHeight = Math.max(
        1,
        Math.round(rect.height || viewerHeight)
      );
      let pixelHeight = containerHeight;
      let pixelWidth = Math.max(1, Math.round(pixelHeight * (width / height)));

      // 如果按高度计算后宽度超出容器宽度，则以容器宽度为准
      if (pixelWidth > Math.max(1, Math.round(rect.width))) {
        pixelWidth = Math.max(1, Math.round(rect.width));

        pixelHeight = Math.max(1, Math.round(pixelWidth * (height / width)));
      }

      // 应用缩放倍数
      pixelWidth = Math.max(1, Math.round(pixelWidth * scaleRef.current));
      pixelHeight = Math.max(1, Math.round(pixelHeight * scaleRef.current));

      // 设置 canvas 内部像素尺寸并重绘
      displayCanvas.width = pixelWidth;
      displayCanvas.height = pixelHeight;
      displayCanvas.style.width = `${pixelWidth}px`;
      displayCanvas.style.height = `${pixelHeight}px`;
      displayCanvas.style.transition = "none";

      displayCtx.clearRect(0, 0, pixelWidth, pixelHeight);
      // 从离屏 canvas 绘制并缩放到展示 canvas
      displayCtx.drawImage(
        offscreen,
        0,
        0,
        width,
        height,
        0,
        0,
        pixelWidth,
        pixelHeight
      );
    };

    // 保存 draw 函数引用，供 hotkey 调用
    redrawRef.current = draw;

    if (containerRef.current) {
      const prev = (
        containerRef.current as HTMLElement & {
          _resizeObserver?: ResizeObserver;
        }
      )._resizeObserver;
      if (prev) prev.disconnect();

      // 重置缩放倍数
      scaleRef.current = 1;

      // 清空并插入新的展示 canvas
      containerRef.current.innerHTML = "";
      containerRef.current.style.display = "flex";
      containerRef.current.style.justifyContent = "space-around";
      containerRef.current.style.alignItems = "flex-start";
      containerRef.current.style.overflow = "auto";

      canvasRef.current = displayCanvas;
      containerRef.current.appendChild(displayCanvas);

      // 使用 ResizeObserver 在容器大小变化时重绘
      const ro = new ResizeObserver(() => draw());
      ro.observe(containerRef.current);
      (
        containerRef.current as HTMLElement & {
          _resizeObserver?: ResizeObserver;
        }
      )._resizeObserver = ro;

      // 初始绘制
      draw();
    }
  };

  const ZoomControls = (): JSX.Element => {
    return (
    <div className={`control fixed p-2 bg-white shadow text-justify font-bold justify-items-center bottom-8 right-30 rounded-3xl`}>
      <div className="flex flex-row gap-5">
        <MdZoomOut className="text-3xl hover:cursor-pointer hover:fill-blue-500 transition duration-300 ease-in-out" onClick={()=>{zoomouthandle(0.9)}}/>
        <MdZoomIn className="text-3xl hover:cursor-pointer hover:fill-blue-500 transition duration-300 ease-in-out" onClick={()=>{zoominHandle(1.2)}}/>
      </div>
    </div>
  );
  };

  return (
    <>
      <div className="viewer" ref={containerRef}></div>
      <ZoomControls/>
    </>
  );
}

export default forwardRef(PSDViewer);
