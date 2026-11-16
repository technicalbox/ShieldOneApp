import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.shieldone.app",
  appName: "ShieldOne",
  webDir: "dist",
  server: {
    androidScheme: "https",
    cleartext: false,
  },
  android: {
    buildOptions: {
      keystorePath: undefined,
      keystoreAlias: undefined,
    },
  },
  plugins: {
    SystemBars: {
      insetsHandling: "disable",
    },
    Camera: {
      permissionsType: "prompt",
    },
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
