import { Capacitor } from "@capacitor/core";

/**
 * Checks whether the app is running in a native Capacitor shell (Android or iOS)
 * versus a standard web browser.
 */
export function isNativePlatform(): boolean {
  return typeof window !== "undefined" && Capacitor.isNativePlatform();
}

/**
 * Returns 'android' | 'ios' | 'web'
 */
export function getPlatform(): string {
  return typeof window !== "undefined" ? Capacitor.getPlatform() : "web";
}

/**
 * Returns true if running as an Android native app.
 */
export function isAndroid(): boolean {
  return getPlatform() === "android";
}

