import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import { App as CapApp } from "@capacitor/app";
import { isNativePlatform } from "./lib/platform/platform";
import { ErrorBoundary } from "./components/ui/error-boundary";
import "./styles.css";

// Normalize local asset path: if Android WebView opens /index.html,
// rewrite to '/' before TanStack Router initializes so the landing route matches.
if (typeof window !== "undefined") {
  if (window.location.pathname.endsWith("/index.html")) {
    const cleanPath = window.location.pathname.replace(/\/index\.html$/, "/") || "/";
    window.history.replaceState(null, "", cleanPath);
  }

  window.addEventListener("error", (event) => {
    console.error("[ShieldOne App Error]:", event.error || event.message);
  });
  window.addEventListener("unhandledrejection", (event) => {
    console.error("[ShieldOne Unhandled Rejection]:", event.reason);
  });
}

// Instantiate TanStack Router with client query context
const router = getRouter();

// Handle Android hardware back-button navigation
if (isNativePlatform()) {
  CapApp.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back();
    } else {
      CapApp.exitApp();
    }
  });
}

// Mount the SPA into the root element
const rootElement = document.getElementById("root");
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </React.StrictMode>
  );
} else {
  console.error("Critical: #root element not found in DOM");
}
