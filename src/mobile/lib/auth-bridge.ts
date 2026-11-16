import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { friendlyAuthError } from "@/lib/auth/errors";
import { setState, getState, uid } from "@/mobile/lib/store";

let syncInitialized = false;

export function initAuthSync() {
  if (syncInitialized || typeof window === "undefined") return;
  syncInitialized = true;

  onAuthStateChanged(auth, async (user: FirebaseUser | null) => {
    if (user && user.email) {
      const email = user.email.toLowerCase();
      let displayName = user.displayName || email.split("@")[0] || "User";
      let mobile = "";

      try {
        const profileSnap = await getDoc(doc(db, `users/${user.uid}/profile`, "main"));
        if (profileSnap.exists()) {
          const data = profileSnap.data();
          if (data?.display_name) displayName = data.display_name;
          if (data?.mobile) mobile = data.mobile;
        }
      } catch (err) {
        console.warn("[AuthSync] Offline or failed to load profile from Firestore:", err);
      }

      setState((s) => {
        const existing = s.users.find((u) => u.email === email);
        const updatedUser = {
          name: displayName,
          email,
          mobile: mobile || existing?.mobile || "",
        };
        const users = existing
          ? s.users.map((u) => (u.email === email ? updatedUser : u))
          : [...s.users, updatedUser];

        return {
          session: email,
          users,
        };
      });
    } else {
      setState(() => ({ session: null }));
    }
  });
}

export async function mobileLogin(
  id: string,
  pw: string,
  remember: boolean
): Promise<{ ok: true } | { error: string; field: "id" | "password" }> {
  const trimmed = id.trim();
  let email = trimmed.toLowerCase();

  // If user entered a mobile number, attempt to find associated email in device store
  if (!email.includes("@")) {
    const cleanMobile = trimmed.replace(/\D/g, "");
    const matching = getState().users.find((u) => u.mobile === cleanMobile);
    if (matching?.email) {
      email = matching.email;
    } else {
      return {
        field: "id",
        error: "Please enter your registered email address (e.g. name@example.com).",
      };
    }
  }

  try {
    const cred = await signInWithEmailAndPassword(auth, email, pw);
    const user = cred.user;

    let displayName = user.displayName || email.split("@")[0] || "User";
    let mobile = "";
    try {
      const snap = await getDoc(doc(db, `users/${user.uid}/profile`, "main"));
      if (snap.exists()) {
        const d = snap.data();
        if (d?.display_name) displayName = d.display_name;
        if (d?.mobile) mobile = d.mobile;
      }
    } catch {}

    setState((s) => ({
      session: email,
      remember,
      users: s.users.some((u) => u.email === email)
        ? s.users.map((u) => (u.email === email ? { ...u, name: displayName, mobile: mobile || u.mobile } : u))
        : [...s.users, { name: displayName, email, mobile }],
    }));

    return { ok: true };
  } catch (err: any) {
    const friendly = friendlyAuthError(err);
    const code = err?.code || "";
    if (code.includes("user-not-found") || code.includes("invalid-email")) {
      return { field: "id", error: friendly.message };
    }
    return { field: "password", error: friendly.message };
  }
}

export async function mobileRegister(data: {
  name: string;
  email: string;
  mobile: string;
  password: string;
}): Promise<{ ok: true } | { error: string }> {
  const email = data.email.trim().toLowerCase();
  const name = data.name.trim();
  const mobile = data.mobile.trim();

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, data.password);
    const user = cred.user;

    try {
      await updateProfile(user, { displayName: name });
    } catch {}

    try {
      await setDoc(
        doc(db, `users/${user.uid}/profile`, "main"),
        {
          id: user.uid,
          display_name: name,
          mobile,
          created_at: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn("[AuthBridge] Profile write offline or deferred:", err);
    }

    setState((s) => ({
      session: email,
      remember: true,
      users: [...s.users.filter((u) => u.email !== email), { name, email, mobile }],
      notices: [
        {
          id: uid(),
          kind: "account",
          title: "Welcome to ShieldOne",
          body: "Your secure ShieldOne account has been created.",
          createdAt: Date.now(),
          read: false,
          to: "/profile",
        },
        {
          id: uid(),
          kind: "tip",
          title: "Tip: Never share your OTP",
          body: "No genuine bank or institution will ever ask for your OTP.",
          createdAt: Date.now(),
          read: false,
          to: "/learn/otp",
        },
        ...s.notices,
      ],
    }));

    return { ok: true };
  } catch (err: any) {
    const friendly = friendlyAuthError(err);
    return { error: friendly.message };
  }
}

export async function mobileResetPassword(email: string): Promise<{ ok: true } | { error: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { error: "Please enter a valid email address." };
  }

  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return { ok: true };
  } catch (err: any) {
    const friendly = friendlyAuthError(err);
    return { error: friendly.message };
  }
}

export async function mobileLogout(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    console.warn("[AuthBridge] Firebase signout error:", err);
  }
  setState(() => ({ session: null }));
}

