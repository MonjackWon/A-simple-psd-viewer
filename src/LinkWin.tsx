import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useEffect,
  } from "react";
import type { CSSProperties } from "react";

export type LinkWinHandle = {
  getUrl: () => string;
  setUrl: (url: string) => void;
  isValid: () => boolean;
  focus: () => void;
  clear: () => void;
};

type LinkWinProps = {
  initialUrl?: string;
  placeholder?: string;
  onChange?: (url: string, valid: boolean) => void;
  style?: CSSProperties;
  className?: string;
};

const containerStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
  width: "100%",
  maxWidth: 520,
  padding: 12,
  borderRadius: 0,
  background: "#fff",
  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
};

const rowStyle: CSSProperties = {
  display: "flex",
  gap: 8,
  alignItems: "center",
};

const inputStyle: CSSProperties = {
  flex: 1,
  padding: "8px 10px 2px 8px",
  minWidth: "360px",
  borderRadius: 0,
  border: "none",
  borderBottom: "1px solid #d0d7de",
  fontSize: 14,
  outline: "none",
};

const buttonStyle: CSSProperties = {
  padding: "8px 10px",
  // background: "#f6f8fa",
  justifyContent: "end",
  height: 28,
  fontFamily: "Source Han Sans SC, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
  cursor: "pointer",
  fontSize: 12,
};

const statusStyleValid: CSSProperties = {
  color: "#0b6e2f",
  fontSize: 13,
};

const statusStyleInvalid: CSSProperties = {
  color: "#c92a2a",
  fontSize: 13,
};

function isProbablyUrl(value: string) {
  if (!value) return false;
    try {
        // new URL accepts relative origins only when base provided; this is strict but safe
        // allow missing protocol by trying to add https://
        new URL(value);
        return true;
    } catch {
        try {
            new URL("https://" + value);
            return true;
        } catch {
            return false;
        }
  }
}

const normalizeUrl = (value: string) => {
if (!value) return "";
try {
    return new URL(value).toString();
} catch {
    try {
        return new URL("https://" + value).toString();
    } catch {
        return value.trim();
    }
}
};

const LinkWin = forwardRef<LinkWinHandle, LinkWinProps>(
({ initialUrl = "", placeholder = "输入或粘贴 URL（例如 https://example.com）", onChange, style, className }, ref) => {
    const [url, setUrl] = useState<string>(initialUrl);
    const [touched, setTouched] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        // propagate initial value
        onChange?.(url, isProbablyUrl(url));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (copied) {
            const t = setTimeout(() => setCopied(false), 2000);
            return () => clearTimeout(t);
        }
    }, [copied]);

    useImperativeHandle(
        ref,
        (): LinkWinHandle => ({
            getUrl: () => url,
            setUrl: (u: string) => {
                setUrl(u);
                onChange?.(u, isProbablyUrl(u));
            },
            isValid: () => isProbablyUrl(url),
            focus: () => inputRef.current?.focus(),
            clear: () => {
                setUrl("");
                onChange?.("", false);
            },
        }),
        [url, onChange]
    );

    const handleChange = (v: string) => {
        setUrl(v);
        onChange?.(v, isProbablyUrl(v));
    };

    const handleOpen = () => {
        const n = normalizeUrl(url);
        if (!n || !isProbablyUrl(url)) {
            setTouched(true);
            inputRef.current?.focus();
            return;
        }
        window.open(n, "_blank", "noopener,noreferrer");
    };
    const handleClear = () => {
        setUrl("");
        onChange?.("", false);
        inputRef.current?.focus();
    };

    const valid = isProbablyUrl(url);

    return (
      <>
        <div className="top-0 h-1 w-full bg-blue-900"></div>
        <div style={{ ...containerStyle, ...style }} className={className}>
           
            <label style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                <span style={{ fontSize: 13, color: "#111827", fontWeight: 600 }}>链接 (URL)</span>
                <span style={{ fontSize: 12, color: "#6b7280" }}>用于打开或分享</span>
            </label>

            <div style={rowStyle}>
                <input
                    ref={inputRef}
                    aria-label="链接输入框"
                    placeholder={placeholder}
                    value={url}
                    onChange={(e) => handleChange(e.target.value)}
                    onBlur={() => setTouched(true)}
                    style={{
                        ...inputStyle,
                        borderBottomColor: touched && !valid ? "#f87171" : inputStyle.borderBottomColor,
                    }}
                />
                <button
                    type="button"
                    onClick={handleOpen}
                    title="在新标签打开"
                    style={{ ...buttonStyle, minWidth: 50 }}
                >
                    打开
                </button>
                <button
                    type="button"
                    onClick={handleClear}
                    title="清空"
                    style={{ ...buttonStyle, minWidth: 64 }}
                >
                    清空
                </button>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <div style={valid ? statusStyleValid : statusStyleInvalid}>
                    {url ? (valid ? "链接格式看起来有效" : touched ? "无效的链接格式" : "可能是无效链接") : "请输入链接"}
                </div>
                <div style={{ fontSize: 12, color: "#6b7280" }}>
                    示例: https://example.com 或 example.com
                </div>
            </div>
        </div>
        </>
    );
}
);

export default LinkWin;