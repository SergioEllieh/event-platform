import type { ThemeDefinition } from "../types";
import { EngagementHero } from "./Hero";
import { EngagementGallerySection, EngagementUploadCta } from "./Sections";

export const engagementTheme: ThemeDefinition = {
  key: "engagement",
  label: "Engagement",
  Hero: EngagementHero,
  GallerySection: EngagementGallerySection,
  UploadCta: EngagementUploadCta,
  uploadThankYouMessage: "Thank you for celebrating with us!",
  tokensCssPath: "engagement/tokens.css",
};
