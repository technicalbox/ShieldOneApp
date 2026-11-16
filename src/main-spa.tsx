import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./mobile/router";
import { initAuthSync } from "./mobile/lib/auth-bridge";
import { App as CapApp } from "@capacitor/app";
import { isNativePlatform } from "./lib/platform/platform";
import { initCameraRecovery, getPendingCamera } from "./lib/platform/camera-recovery";
import { ErrorBoundary } from "./components/ui/error-boundary";
import "./mobile/styles.css";

// Early initialization of camera result recovery for Android process recreation
initCameraRecovery();

// Normalize route or restore pending camera route on Android app recreation
if (typeof window !== "undefined") {
  const pendingCamera = getPendingCamera();
  if (
    pendingCamera?.route &&
    (window.location.pathname === "/" || window.location.pathname.endsWith("/index.html"))
  ) {
    // App was recreated after external camera activity: restore directly to the calling scanner screen
    window.history.replaceState(null, "", pendingCamera.route);
  } else if (window.location.pathname.endsWith("/index.html")) {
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

// Synchronize Firebase auth state with mobile store
initAuthSync();

// Instantiate TanStack Router with client query context
const router = getRouter();

// Handle Android hardware back-button navigation
if (isNativePlatform()) {
  CapApp.addListener("backButton", ({ canGoBack }) => {
    const path = window.location.pathname;
    if (path === "/home" || path === "/welcome" || path === "/" || !canGoBack) {
      CapApp.exitApp();
    } else {
      window.history.back();
    }
  });
}

// Mount the SPA into the root element
const rootElement = document.getElementById("root");
if (rootElement) {
  rootElement.setAttribute("data-status", "mounted");
  const root = ReactDOM.createRoot(rootElement);
  // NOTE: React.StrictMode is intentionally NOT used for the Android SPA build.
  // StrictMode's double-invocation of effects in development mode interacts
  // badly with the Firebase onAuthStateChanged listener + Zustand store:
  // every keystroke can trigger setState() → localStorage.setItem() → all
  // subscriber callbacks fire → component tree re-renders synchronously
  // mid-IME composition. When this destroys the focused <input> while Gboard
  // holds an open InputConnection, Chromium's IPC deadlocks, freezing the app.
  root.render(
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
} else {
  console.error("Critical: #root element not found in DOM");
}
