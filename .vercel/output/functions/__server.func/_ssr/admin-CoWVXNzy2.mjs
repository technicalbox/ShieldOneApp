import { a as getApps, i as cert, n as getAuth, o as initializeApp, r as getFirestore, t as getStorage } from "../_libs/firebase-admin+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-CoWVXNzy2.js
if (!getApps().length) try {
	if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
		const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
		initializeApp({ credential: cert(serviceAccount) });
	} else initializeApp();
} catch (e) {
	console.warn("Failed to initialize Firebase Admin with service account, falling back to default.", e);
	initializeApp();
}
var db = getFirestore();
var auth = getAuth();
getStorage();
//#endregion
export { auth, db };
