import { defineConfig, minimal2023Preset } from "@vite-pwa/assets-generator/config";

// Generates PWA icons from public/pwa-icon.svg: `bun run icons`
export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: {
    ...minimal2023Preset,
    // pixel art: nearest-neighbour scaling keeps it crisp
    transparent: { ...minimal2023Preset.transparent, resizeOptions: { kernel: "nearest" } },
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { kernel: "nearest", background: "#2e3a1c" } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { kernel: "nearest", background: "#2e3a1c" } },
  },
  images: ["public/pwa-icon.svg"],
});
