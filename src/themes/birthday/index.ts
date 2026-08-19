import type { ThemeDefinition } from "../types";
import { BirthdayHero } from "./Hero";
import { BirthdayGallerySection, BirthdayUploadCta } from "./Sections";

export const birthdayTheme: ThemeDefinition = {
  key: "birthday",
  label: "Birthday",
  Hero: BirthdayHero,
  GallerySection: BirthdayGallerySection,
  UploadCta: BirthdayUploadCta,
  uploadThankYouMessage: "Thanks for the photos! \ud83c\udf89",
  tokensCssPath: "birthday/tokens.css",
};
