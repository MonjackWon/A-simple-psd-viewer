# A-simple-psd-viewer

一个轻量级的 PSD/PSB 在线查看器（React + TailwindCSS）。  
支持本地文件加载、URL 加载、下载原文件，渲染 PSD 的**合成图像**（不解析图层），并提供全屏与隐藏 UI 模式。

---

👉 **[English README](README_EN.md)**

## ✨ 功能特性

### 🖼 PSD/PSB 渲染（合成图）
- 渲染 PSD/PSB 的**最终合成图像**
- **不支持图层解析**（更快更轻量）

### 📂 文件加载方式
- 本地文件上传（`.psd` / `.psb`）
- 从 URL 加载 PSD 文件  
  示例：  

[https://yourdomain.com?url=https://example.com/test.psd](https://yourdomain.com/?url=https://example.com/test.psd)

- UI 弹窗支持输入/粘贴 URL

### 📥 下载功能
- 下载原始 PSD 文件（无损，来自本地或 URL）

### ℹ 文件信息显示
- 宽度、高度、文件名等元数据

### 🖥 阅读模式
- 隐藏/显示标题栏（简洁模式）
- 全屏模式查看 PSD
- 适合查看 **Webtoon / 长漫画** 的长图滚动

### 🎁 其他组件
- react-icons UI 图标
- Buy Me a Coffee 支持窗口

---

## 📦 技术栈

- React 18  
- TypeScript  
- TailwindCSS  
- axios  
- psd.js-browser（或兼容库）  
- Vite  

---

## 🚀 快速开始

### 1. 克隆仓库
```bash
git clone https://github.com/yourname/a-simple-psd-viewer.git
cd a-simple-psd-viewer
```

### 2. 安装依赖

```bash
npm install
```

### 3. 开发环境运行

```bash
npm run dev
```

### 4. 打包

```bash
npm run build
```

---

## 🧩 使用指南

### 工具栏按钮

| 图标             | 功能                  |
| ---------------- | --------------------- |
| 📁 Folder        | 打开本地 PSD/PSB 文件 |
| ⬇ Download      | 下载源文件            |
| 🔗 Link          | 通过 URL 加载 PSD     |
| ℹ Info          | 查看 PSD 信息         |
| ⬆ / ⬇ Maximize | 隐藏/显示顶部栏       |
| ⛶ Fullscreen    | 全屏                  |
| ☕ Coffee        | Buy Me a Coffee       |

---

## 🔗 URL 加载示例

直接在地址栏访问：

```
http://localhost:5173/?url=https://example.com/test.psd
```

应用会自动加载并渲染合成图。

---

## 📁 项目结构

```
src/
├── App.tsx
├── Viewer.tsx
├── LinkWin.tsx
├── DownloadWin.tsx
├── InfoWin.tsx
├── BuyMeACoffee.tsx
├── App.css
└── index.css
```

---

## 📘 组件 API

### `<PSD ref={psdViewerRef} />`

**方法：**

| 方法名                     | 描述              |
| -------------------------- | ----------------- |
| `renderPsd(arrayBuffer)` | 渲染 PSD 合成图像 |

**回调：**

| 回调名                        | 描述               |
| ----------------------------- | ------------------ |
| `onPropertiesChange(props)` | 返回文件宽高等信息 |

---

## 📝 TODO

* [ ] 移动端适配
* [ ] 最近打开文件历史

---

## ☕ Buy Me a Coffee

如果这个工具帮到你，可以请我喝杯咖啡 🙏

---

## 📄 许可证

MIT License

欢迎提交 PR 或 issue！

```