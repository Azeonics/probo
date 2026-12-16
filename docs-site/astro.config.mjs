// @ts-check
// Azeonics Comply documentation. Content adapted from the MIT-licensed
// Probo docs (https://github.com/getprobo/probo.com, see LICENSE.probo-docs).
// Built as static files and served by probod under /docs.
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { fileURLToPath } from "node:url";
import { docsSidebar } from "./src/lib/sidebar.ts";

export default defineConfig({
  site: "https://compliance.azeonics.com",
  base: "/docs",
  trailingSlash: "ignore",
  build: { format: "directory" },
  vite: {
    resolve: {
      alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  },
  integrations: [
    starlight({
      title: "Azeonics Comply Docs",
      favicon: "/favicon.svg",
      logo: { src: "./src/assets/azeonics-icon.svg", alt: "Azeonics Comply" },
      customCss: ["./src/styles/docs.css"],
      pagination: true,
      sidebar: docsSidebar,
    }),
  ],
});
