import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
    root: "app",
    plugins: [tailwindcss()],
    build: {
        outDir: "../dist",
        emptyOutDir: true,
        rollupOptions: {
            input: {
                index: resolve(projectRoot, "app/index.html"),
                informationsLegales: resolve(projectRoot, "app/informations-legales.html"),
            },
        },
    },
});
