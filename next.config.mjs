// Pictures come from our own storage. Demo mode has none, so it uses stock
// photos (Picsum passes every request on to its "fastly" address).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const pictureHosts = supabaseUrl.startsWith("https://")
  ? new URL(supabaseUrl).origin
  : "https://images.unsplash.com https://picsum.photos https://fastly.picsum.photos";

// A new place to load pictures from has to be added to img-src, or the browser blocks it.
const contentSecurityPolicy = [
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  `img-src 'self' data: blob: ${pictureHosts}`,
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Supabase resizes the artwork. Next only resizes the landing page's own picture.
  images: {
    localPatterns: [{ pathname: "/art/star.png", search: "" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
