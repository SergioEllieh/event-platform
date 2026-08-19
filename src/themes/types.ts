import type { ComponentType } from "react";
import type { PublicEvent } from "@/lib/types/database";

export interface ThemeComponentProps {
  event: PublicEvent;
}

/** Every theme implements this same shape. Shared code (the event page,
 *  gallery data-fetching, upload flow, lightbox, QR) never branches on
 *  `theme === "wedding"` -- it renders whatever `ThemeDefinition` the
 *  registry hands back for the event's `theme_key`. Adding a 5th theme is
 *  "add a folder + register it", not "touch every shared component". */
export interface ThemeDefinition {
  key: string;
  label: string;

  /** Full hero section: name/title, date, location, cover image. */
  Hero: ComponentType<ThemeComponentProps>;

  /** Wraps the gallery grid with theme-specific chrome (heading, section
   *  background, decorative elements). Receives the actual grid as
   *  `children` so the grid/lightbox logic itself stays shared. */
  GallerySection: ComponentType<ThemeComponentProps & { children: React.ReactNode }>;

  /** Renders the floating/prominent "Add Your Photos" call to action.
   *  Copy and styling are theme-specific; the click handler that opens the
   *  shared UploadModal is passed in so the theme never owns upload logic. */
  UploadCta: ComponentType<ThemeComponentProps & { onOpenUpload: () => void }>;

  /** Copy shown after a successful upload. */
  uploadThankYouMessage: string;

  /** Path to the CSS file defining this theme's --eh-* design tokens,
   *  imported once by the theme's layout. */
  tokensCssPath: string;
}
