import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// PWA: Guard against iframe/preview contexts
const isInIframe = (() => {
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
})();

const isPreviewHost =
  window.location.hostname.includes("id-preview--") ||
  window.location.hostname.includes("lovableproject.com");

if (isPreviewHost || isInIframe) {
  navigator.serviceWorker?.getRegistrations().then((registrations) => {
    registrations.forEach((r) => r.unregister());
  });
}

// Remove only the obsolete authenticated-response cache; leave Quran/audio and local data intact.
if ("caches" in window) void window.caches.delete("supabase-cache").catch(() => {});
// Apply saved readability preferences at launch; new installs use the calm light theme.
try {
  const theme = localStorage.getItem("hafiz-theme");
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.dataset.uiSize = localStorage.getItem("hafiz-ui-size") === "large" ? "large" : "normal";
} catch {}
createRoot(document.getElementById("root")!).render(<App />);
