import type { ThemeKey } from "@/lib/types/database";
import type { ThemeDefinition } from "./types";
import { weddingTheme } from "./wedding";
import { engagementTheme } from "./engagement";
import { birthdayTheme } from "./birthday";
import { basketballTheme } from "./basketball";

/** Adding theme #5: build src/themes/<key>/ implementing ThemeDefinition,
 *  add one line here, add the key to the `theme_key` CHECK constraint in
 *  supabase/schema.sql and to the ThemeKey union in lib/types/database.ts.
 *  Nothing under src/app or src/components changes. */
const registry: Record<ThemeKey, ThemeDefinition> = {
  wedding: weddingTheme,
  engagement: engagementTheme,
  birthday: birthdayTheme,
  basketball: basketballTheme,
};

export function getTheme(key: ThemeKey): ThemeDefinition {
  return registry[key];
}

export const ALL_THEME_KEYS = Object.keys(registry) as ThemeKey[];
