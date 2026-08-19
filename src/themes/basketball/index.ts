import type { ThemeDefinition } from "../types";
import { BasketballHero } from "./Hero";
import { BasketballGallerySection, BasketballUploadCta } from "./Sections";

export const basketballTheme: ThemeDefinition = {
  key: "basketball",
  label: "Basketball / Sports",
  Hero: BasketballHero,
  GallerySection: BasketballGallerySection,
  UploadCta: BasketballUploadCta,
  uploadThankYouMessage: "Nice shots. They're in the feed.",
  tokensCssPath: "basketball/tokens.css",
};
