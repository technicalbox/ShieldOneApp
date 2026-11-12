import { auth } from "@/lib/firebase/client";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  UserCredential,
} from "firebase/auth";
import { isNativePlatform } from "@/lib/platform/platform";

/**
 * Native-compatible Google authentication helper.
 * On standard desktop/mobile browsers, uses Firebase's `signInWithPopup`.
 * In native Capacitor WebView where window popups may be restricted or blocked,
 * it provides resilient fallback to redirect authentication or native sign-in.
 */
export async function signInWithGoogle(): Promise<UserCredential | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  if (isNativePlatform()) {
    try {
      return await signInWithPopup(auth, provider);
    } catch (popupErr: any) {
      if (
        popupErr?.code === "auth/popup-blocked" ||
        popupErr?.code === "auth/popup-closed-by-user" ||
        popupErr?.code === "auth/cancelled-popup-request"
      ) {
        await signInWithRedirect(auth, provider);
        return null;
      }
      throw popupErr;
    }
  }

  // Web browser default
  return await signInWithPopup(auth, provider);
}

/**
 * Checks for pending redirect auth results upon app resume or mount.
 */
export async function checkRedirectAuth(): Promise<UserCredential | null> {
  if (typeof window === "undefined") return null;
  try {
    return await getRedirectResult(auth);
  } catch {
    return null;
  }
}

