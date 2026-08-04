//#region node_modules/.nitro/vite/services/ssr/assets/errors-DBHb1L2-.js
var EMAIL_TAKEN = {
	message: "An account with this email already exists.",
	dataSafe: "Your information was not stored — nothing was created.",
	nextStep: "Try signing in instead, or use a different email address."
};
var INVALID_CREDENTIALS = {
	message: "The email or password you entered does not match an account.",
	dataSafe: "No account details were changed.",
	nextStep: "Check your spelling, or reset your password if you have forgotten it."
};
var RATE_LIMITED = {
	message: "Too many attempts in a short period.",
	dataSafe: "Your account is safe — this is a temporary speed limit.",
	nextStep: "Wait a minute or two, then try again."
};
var RESET_SENT = {
	message: "If an account exists for that email, a reset link has been sent.",
	dataSafe: "No account details were changed.",
	nextStep: "Check your inbox (and spam folder) for the reset link."
};
var NETWORK = {
	message: "We could not reach the authentication service.",
	dataSafe: "Your data is safe — nothing was submitted.",
	nextStep: "Check your internet connection and try again."
};
var WEAK_PASSWORD = {
	message: "That password is too short or too common.",
	dataSafe: "Your account was not created.",
	nextStep: "Use at least 8 characters with a mix of letters, numbers, and symbols."
};
var GENERIC = {
	message: "We could not complete that request.",
	dataSafe: "Your data is safe — no changes were made.",
	nextStep: "Please try again. If the problem continues, contact support."
};
function friendlyAuthError(error) {
	if (!error) return GENERIC;
	const msg = (error.message ?? "").toLowerCase();
	const code = error.code ?? "";
	if (code === "auth/email-already-in-use") return EMAIL_TAKEN;
	if (code === "auth/invalid-credential" || code === "auth/user-not-found" || code === "auth/wrong-password") return INVALID_CREDENTIALS;
	if (code === "auth/too-many-requests") return RATE_LIMITED;
	if (code === "auth/weak-password") return WEAK_PASSWORD;
	if (code === "auth/network-request-failed") return NETWORK;
	if (msg.includes("already registered") || msg.includes("already been registered")) return EMAIL_TAKEN;
	if (msg.includes("invalid login") || msg.includes("invalid credentials")) return INVALID_CREDENTIALS;
	if (msg.includes("rate limit") || msg.includes("too many") || msg.includes("over_email_send_rate")) return RATE_LIMITED;
	if (msg.includes("weak") || msg.includes("password should be") || msg.includes("password is too")) return WEAK_PASSWORD;
	if (msg.includes("failed to send") || msg.includes("email_send") || msg.includes("for_reset")) return RESET_SENT;
	if (msg.includes("network") || msg.includes("fetch") || msg.includes("timeout")) return NETWORK;
	return GENERIC;
}
//#endregion
export { friendlyAuthError as t };
