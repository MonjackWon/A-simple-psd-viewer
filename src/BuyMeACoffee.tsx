// BuyMeACoffee.tsx
import React, {useState} from 'react';
import { IoLogoWechat } from "react-icons/io5";
import shoukuanma from "./assets/mm_facetoface_collect_qrcode_1763391132306.png"

export type BMCVariant = 
  | 'default' 
  | 'outline' 
  | 'ghost' 
  | 'icon' 
  | 'minimal' 
  | 'support';

export type BMCVSize = 'sm' | 'md' | 'lg';

export interface BuyMeACoffeeProps {
  /** Buy Me A Coffee 用户名 */
  username: string;
  /** 按钮变体样式 */
  variant?: BMCVariant;
  /** 按钮尺寸 */
  size?: BMCVSize;
  /** 背景颜色 */
  color?: string;
  /** 文字颜色 */
  textColor?: string;
  /** 自定义额外类名 */
  className?: string;
  /** 预设消息 */
  message?: string;
  /** 预设金额 */
  amount?: string;
  /** 点击回调 */
  onClick?: () => void;
}

const BuyMeACoffee: React.FC<BuyMeACoffeeProps> = ({
  username,
  variant = 'default',
  size = 'md',
  color = '#FFDD00',
  textColor = '#000000',
  className = '',
  message = '',
  amount = '',
  onClick
}) => {
  const [showSKM, setShowSKM] = useState("none");

  const buildUrl = (): string => {
    let url = `https://buymeacoffee.com/${username}`;
    const params: string[] = [];
    
    if (message) params.push(`message=${encodeURIComponent(message)}`);
    if (amount) params.push(`amount=${amount}`);
    
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    
    return url;
  };

  const handleClick = (): void => {
    if (onClick) {
      onClick();
    }
    window.open(buildUrl(), '_blank', 'noopener,noreferrer');
  };

  // 尺寸类映射
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm gap-1.5',
    md: 'px-4 py-2 text-base gap-2',
    lg: 'px-6 py-3 text-lg gap-2.5'
  };

  // 变体类映射
  const variantClasses = {
    default: 'border-0 shadow-sm hover:shadow-md',
    outline: 'border-2 bg-transparent',
    ghost: 'border-0 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800',
    icon: 'p-2 rounded-full aspect-square justify-center',
    minimal: 'border border-gray-300 bg-transparent hover:bg-gray-50',
    support: 'border-0 shadow-sm hover:shadow-md'
  };

  // 获取按钮内容
  const getButtonContent = (): React.ReactNode => {
    switch (variant) {
      case 'icon':
        return <span>☕</span>;
      case 'minimal':
        return (
          <span className="flex items-center gap-1.5">
            <span>☕</span>
            <span>Coffee</span>
          </span>
        );
      case 'support':
        return (
          <span className="flex items-center gap-2">
            <span>☕</span>
            <span>Support my work</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-2">
            <span>☕</span>
            <span>Buy me a coffee</span>
          </span>
        );
    }
  };

  // 动态样式
  const dynamicStyles: React.CSSProperties = {};
  if (variant === 'default' || variant === 'support' || variant === 'icon') {
    dynamicStyles.backgroundColor = color;
    dynamicStyles.color = textColor;
  } else if (variant === 'outline') {
    dynamicStyles.borderColor = color;
    dynamicStyles.color = color;
  } else if (variant === 'ghost' || variant === 'minimal') {
    dynamicStyles.color = textColor;
  }

  return (
    <>
    <div className='flex flex-col gap-4'>
      <button
        type="button"
        onClick={handleClick}
        style={dynamicStyles}
        className={`
          flex-1
          inline-flex items-center justify-center
          font-semibold rounded-lg
          transition-all duration-200 ease-in-out
          cursor-pointer
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400
          disabled:opacity-50 disabled:cursor-not-allowed
          ${sizeClasses[size]}
          ${variantClasses[variant]}
          ${className}
        `.trim()}
        aria-label={
          variant === 'icon' 
            ? 'Buy me a coffee' 
            : undefined
        }
      >
        {getButtonContent()}
      </button>
      <button
        type="button"
        style={dynamicStyles}
        className={`
        inline-flex items-center justify-center
        font-semibold rounded-lg
        transition-all duration-200 ease-in-out
        cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400
        disabled:opacity-50 disabled:cursor-not-allowed
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${className}
        `.trim()}
        onClick={()=>{setShowSKM("")}}
      >
        <IoLogoWechat/>
        
        In China
      </button>
      <img className='skm' src={shoukuanma} alt='shoukuanma' width={'400px'}  style={{"display": showSKM}}/>
      </div>
    </>
  );
};

export default BuyMeACoffee;