export default defineNitroConfig({
  preset: "vercel",
  externals: {
    external: ["firebase", "firebase/firestore", "firebase/firestore/lite", "firebase/auth", "firebase/app"],
  },
});
