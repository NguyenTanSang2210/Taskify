// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
import Toaster from "./components/Toaster.jsx";
import ConfirmHost from "./components/ConfirmHost.jsx";
import "./index.css";
import { applyTheme, readTheme } from "./theme";
import { watchInstallPrompt } from "./pwa";

// P5-A7: áp chế độ giao diện gần nhất trước lần vẽ đầu (CSP chặn script nội tuyến trong index.html)
applyTheme(readTheme());

watchInstallPrompt();

// P5-C1: cài Taskify như một app và mở được giao diện khi mất mạng (chỉ bản build, không bật khi chạy dev)
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <Toaster />
      <ConfirmHost />
    </AuthProvider>
  </React.StrictMode>
);
