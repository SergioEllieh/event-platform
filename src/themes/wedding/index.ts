import type { ThemeDefinition } from "../types";
import { WeddingHero } from "./Hero";
import { WeddingGallerySection, WeddingUploadCta } from "./Sections";

export const weddingTheme: ThemeDefinition = {
  key: "wedding",
  label: "Wedding",
  Hero: WeddingHero,
  GallerySection: WeddingGallerySection,
  UploadCta: WeddingUploadCta,
  uploadThankYouMessage: "Thank you for sharing these memories \u2764\ufe0f",
  tokensCssPath: "wedding/tokens.css",
};
