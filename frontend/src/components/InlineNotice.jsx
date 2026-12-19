import React, { useEffect } from "react";

export default function InlineNotice({ type = "success", message, onClose, autoHideMs }) {
  useEffect(() => {
    if (autoHideMs && onClose) {
      const timer = setTimeout(onClose, autoHideMs);
      return () => clearTimeout(timer);
    }
  }, [autoHideMs, onClose]);

  if (!message) return null;

  const config = {
    success: {
      bg: "bg-secondary-container",
      text: "text-on-secondary-container",
      icon: "check_circle",
      iconColor: "text-secondary"
    },
    danger: {
      bg: "bg-error-container",
      text: "text-on-error-container",
      icon: "error",
      iconColor: "text-error"
    },
    warning: {
      bg: "bg-tertiary-container",
      text: "text-on-tertiary-container",
      icon: "warning",
      iconColor: "text-tertiary"
    }
  };

  const current = config[type] || config.success;

  return (
    <div 
      className={`flex items-center gap-3 px-4 py-3 rounded-xl ${current.bg} ${current.text}`}
      role="alert"
    >
      <span className={`material-symbols-outlined ${current.iconColor} text-xl`} aria-hidden="true" style={{ fontVariationSettings: "'FILL' 1" }}>
        {current.icon}
      </span>
      <span className="text-[15px] font-medium flex-1">
        {message}
      </span>
      {onClose && (
        <button 
          type="button" 
          className="p-1 hover:bg-black/10 rounded-lg transition-colors" 
          onClick={onClose}
          aria-label="Đóng thông báo"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">close</span>
        </button>
      )}
    </div>
  );
}
