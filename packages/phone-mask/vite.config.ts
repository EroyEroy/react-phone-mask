import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

function isExternalDependency(id: string): boolean {
  return (
    id === "react" ||
    id === "react-dom" ||
    id === "react/jsx-runtime" ||
    id === "libphonenumber-js" ||
    id.startsWith("libphonenumber-js/")
  );
}

export default defineConfig({
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
      rollupTypes: true,
      tsconfigPath: "./tsconfig.build.json",
      exclude: [
        "src/**/*.test.ts",
        "src/**/*.test.tsx",
        "src/**/__tests__/**",
        "src/test/**",
        "src/dev-check.ts",
      ],
    }),
  ],

  build: {
    lib: {
      entry: "src/index.ts",
      name: "ReactPhoneMask",
      formats: ["es", "cjs"],
      fileName: (format) => {
        return format === "es" ? "index.js" : "index.cjs";
      },
      cssFileName: "styles",
    },

    rollupOptions: {
      external: isExternalDependency,
    },

    sourcemap: true,
    emptyOutDir: true,
  },
});
