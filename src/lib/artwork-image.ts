// Display-sized artwork URLs. Artwork originals live in the public
// `artworks` Storage bucket; the walls never need more than a few hundred
// pixels per piece, so route them through Supabase's transform endpoint,
// which resizes on the fly and serves WebP to browsers that accept it.
//
// Anything that is not a Supabase artworks object (blob: previews while
// uploading, demo picsum URLs, local /art paths, PDFs) is returned as-is.

// 32 exists only for the blur-up placeholder (a few hundred bytes).
export const ARTWORK_IMAGE_WIDTHS = [32, 240, 480, 800, 1200, 2000] as const;
export const ARTWORK_LQIP_WIDTH = 32;
export const ARTWORK_IMAGE_QUALITY = 80;

const OBJECT_PATH = "/storage/v1/object/public/artworks/";
const RENDER_PATH = "/storage/v1/render/image/public/artworks/";

export function artworkImageUrl(
  fileUrl: string,
  width: number,
  quality: number = ARTWORK_IMAGE_QUALITY
): string {
  if (!fileUrl) return fileUrl;
  const i = fileUrl.indexOf(OBJECT_PATH);
  if (i === -1) return fileUrl;
  if (/\.pdf(\?|$)/i.test(fileUrl)) return fileUrl;
  const w = ARTWORK_IMAGE_WIDTHS.find((b) => b >= width) ?? ARTWORK_IMAGE_WIDTHS[ARTWORK_IMAGE_WIDTHS.length - 1];
  const base = fileUrl.slice(0, i) + RENDER_PATH + fileUrl.slice(i + OBJECT_PATH.length);
  // Preserve any existing query string, then add ours.
  const sep = base.includes("?") ? "&" : "?";
  // resize=contain is required: Supabase defaults to cover, which with only a
  // width keeps the original height and crops a centre strip (a 1314×1313
  // original came back 800×1313), so the art showed zoomed in on the walls.
  return `${base}${sep}width=${w}&resize=contain&quality=${quality}`;
}

const AVATAR_OBJECT_PATH = "/storage/v1/object/public/avatars/";
const AVATAR_RENDER_PATH = "/storage/v1/render/image/public/avatars/";

// Square avatar thumbnail from the `avatars` bucket, cropped to fill. The
// upload's ?t= cache-buster is kept, so a new avatar still shows at once.
// Non-avatar URLs are returned as-is.
export function avatarImageUrl(url: string, size: number): string {
  if (!url) return url;
  const i = url.indexOf(AVATAR_OBJECT_PATH);
  if (i === -1) return url;
  const base = url.slice(0, i) + AVATAR_RENDER_PATH + url.slice(i + AVATAR_OBJECT_PATH.length);
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}width=${size}&height=${size}&resize=cover&quality=${ARTWORK_IMAGE_QUALITY}`;
}

// Room for the longest file name an upload can have, once it's encoded.
const STORED_URL_MAX = 1000;

/** A stored picture address, or null unless it's in this project's Storage. */
export function ownStorageUrl(url: string | null | undefined): string | null {
  if (!url || url.length > STORED_URL_MAX) return null;
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
  return url.startsWith(`${base}/storage/v1/`) ? url : null;
}
