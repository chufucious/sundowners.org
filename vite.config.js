import adapter from "@sveltejs/adapter-netlify";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sveltekit } from "@sveltejs/kit/vite";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// On Netlify deploy/branch previews, point social tags (og:url, og:image) at
// DEPLOY_PRIME_URL so newly hashed OG assets resolve in live unfurl debuggers
// before merge. Local builds and Netlify production keep https://sundowners.org.
const previewOrigin =
  process.env.CONTEXT && process.env.CONTEXT !== "production"
    ? process.env.DEPLOY_PRIME_URL?.replace(/\/$/, "")
    : "";

// enhancedImages() bundles vite-imagetools: `?enhanced` imports become
// <enhanced:img> sources, and plain directives (`?w=800&format=webp`) still work.
export default defineConfig({
  define: {
    "import.meta.env.VITE_SOCIAL_ORIGIN": JSON.stringify(previewOrigin || "https://sundowners.org"),
  },
  plugins: [
    tailwindcss(),
    enhancedImages(),
    sveltekit({ preprocess: vitePreprocess(), adapter: adapter() })
  ]
});
