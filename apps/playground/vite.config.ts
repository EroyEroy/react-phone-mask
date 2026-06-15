import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const phoneMaskStylesPath = fileURLToPath(
  new URL("../../packages/phone-mask/src/styles/styles.css", import.meta.url),
);

const phoneMaskEntryPath = fileURLToPath(
  new URL("../../packages/phone-mask/src/index.ts", import.meta.url),
);

export default defineConfig({
  base: "/react-phone-mask/",
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: "@eroyeroy/react-phone-mask/styles.css",
        replacement: phoneMaskStylesPath,
      },
      {
        find: "@eroyeroy/react-phone-mask",
        replacement: phoneMaskEntryPath,
      },
    ],
  },
});
