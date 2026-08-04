"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.streamScan = streamScan;
const client_1 = require("@/lib/firebase/client");
/** Streams the live pipeline from the server, one event per stage. */
async function streamScan(request, onEvent, signal) {
    const user = client_1.auth.currentUser;
    if (!user)
        throw new Error("Your session expired. Sign in again to run a scan.");
    const token = await user.getIdToken();
    const init = {
        method: "POST",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(request),
    };
    if (signal)
        init.signal = signal;
    const response = await fetch("/api/scan/stream", init);
    if (!response.ok || !response.body) {
        if (response.status === 401)
            throw new Error("Your session expired. Sign in again.");
        throw new Error("The scanner is unavailable right now. Please try again.");
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
        const { value, done } = await reader.read();
        if (done)
            break;
        buffer += decoder.decode(value, { stream: true });
        let boundary = buffer.indexOf("\n\n");
        while (boundary !== -1) {
            const frame = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            const line = frame.split("\n").find((l) => l.startsWith("data: "));
            if (line) {
                try {
                    onEvent(JSON.parse(line.slice(6)));
                }
                catch (_a) {
                    /* ignore malformed frame */
                }
            }
            boundary = buffer.indexOf("\n\n");
        }
    }
}
//# sourceMappingURL=stream-client.js.map