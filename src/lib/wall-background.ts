// A gallery's wall background, checked before it goes into a page's styles.
// The gallery page and the directory's covers both read it through here.

import { ownStorageUrl } from "@/lib/artwork-image";
import type { WallBackground } from "@/lib/types";

const DEFAULT_COLOR = "#e8ddd0";

// The settings panel's colour box takes any text ("white", "rgb(…)"), so this
// allows whatever can't start a second CSS rule: no colons, semicolons or
// quotes. Text that isn't a colour is ignored by the browser.
const PLAIN_COLOR = /^[\w\s#.,%()/-]{0,64}$/;

interface BackgroundRow {
  background_type: string | null;
  background_color: string | null;
  background_image_url: string | null;
  background_image_mode: string | null;
}

export function safeBackground(row: BackgroundRow | null | undefined): WallBackground {
  const color = row?.background_color ?? DEFAULT_COLOR;
  // Encoded so nothing in the address can close url() early. It still opens
  // the same file.
  const imageUrl =
    ownStorageUrl(row?.background_image_url)?.replace(
      /[\s"'()\\]/g,
      (c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`
    ) ?? null;
  const mode = row?.background_image_mode;

  return {
    type: row?.background_type === "image" && imageUrl ? "image" : "color",
    color: PLAIN_COLOR.test(color) ? color : DEFAULT_COLOR,
    imageUrl,
    imageMode: mode === "tile" || mode === "cover" ? mode : null,
  };
}
