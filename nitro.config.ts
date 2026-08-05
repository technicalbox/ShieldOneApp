export default defineNitroConfig({
  externals: {
    external: ["firebase", "firebase/firestore", "firebase/firestore/lite", "firebase/auth", "firebase/app", "firebase/storage", "firebase/functions", "firebase/app-check"],
  },
});
