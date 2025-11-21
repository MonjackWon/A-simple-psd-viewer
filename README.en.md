# a-simple-psd-viewer
A lightweight PSD/PSB online viewer built with React + TailwindCSS.  
Supports loading from local files or URLs, downloading the original PSD, fullscreen viewing, and rendering the **final composed image** of a PSD (no layer parsing).

---

## ✨ Features

### 🖼 PSD/PSB Rendering (Flattened Image)
- Renders the **final composed image** of PSD/PSB files  
- **Layers are not parsed** (faster & lightweight)

### 📂 File Loading Methods
- Upload local `.psd` / `.psb` files  
- Load PSD from a URL  
  Example:  
```

[https://yourdomain.com?url=https://example.com/test.psd](https://yourdomain.com/?url=https://example.com/test.psd)

```
- URL input dialog included in UI

### 📥 Download
- Download the original PSD file (raw data)

### ℹ File Info Window
- Display width, height, filename, etc.

### 🖥 Viewing Experience
- Hide/Show header for minimal UI
- Fullscreen mode
- Optimized for long vertical pages (e.g., **webtoon PSDs**)

### 🎁 Additional Components
- react-icons UI  
- Buy Me a Coffee popup  

---

## 📦 Tech Stack

- React 18  
- TypeScript  
- TailwindCSS  
- axios  
- psd.js-browser (or compatible)  
- Vite  

---

## 🚀 Quick Start

### 1. Clone the repo
```bash
git clone https://github.com/yourname/a-simple-psd-viewer.git
cd a-simple-psd-viewer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start development

```bash
npm run dev
```

### 4. Build for production

```bash
npm run build
```

---

## 🧩 Usage

### Toolbar Buttons

| Icon             | Feature                |
| ---------------- | ---------------------- |
| 📁 Folder        | Open local PSD/PSB     |
| ⬇ Download      | Download original file |
| 🔗 Link          | Load PSD from URL      |
| ℹ Info          | View PSD properties    |
| ⬆ / ⬇ Maximize | Toggle header          |
| ⛶ Fullscreen    | Enter fullscreen       |
| ☕ Coffee        | Buy Me a Coffee        |

---

## 🔗 URL Loading Example

Visit:

```
http://localhost:5173/?url=https://example.com/test.psd
```

The viewer will automatically fetch and render the PSD.

---

## 📁 Project Structure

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

## 📘 Component API

### `<PSD ref={psdViewerRef} />`

**Methods:**

| Method                     | Description                  |
| -------------------------- | ---------------------------- |
| `renderPsd(arrayBuffer)` | Render a flattened PSD image |

**Callbacks:**

| Callback                      | Description           |
| ----------------------------- | --------------------- |
| `onPropertiesChange(props)` | Returns file metadata |

---

## 📝 TODO

* [ ] Mobile layout optimization
* [ ] Recent file history

---

## ☕ Buy Me a Coffee

If this viewer helps you, consider supporting me 🙏

---

## 📄 License

MIT License

PRs and issues are welcome!
