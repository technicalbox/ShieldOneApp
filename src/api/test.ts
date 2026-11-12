export default async function GET(request: Request) {
  return new Response(JSON.stringify({
    env: {
      FIREBASE_API_KEY: !!process.env.FIREBASE_API_KEY,
      VITE_FIREBASE_API_KEY: !!process.env.VITE_FIREBASE_API_KEY,
      GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
      viteMeta: import.meta.env ? true : false,
    },
    message: "Debug endpoint",
  }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}
