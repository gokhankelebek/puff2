import type { NextConfig } from "next";
/* The old Ecwid storefront's URLs, 301'd to their nearest page here.
   Regenerate with `npx tsx scripts/build-ecwid-redirects.ts`; never hand-edit. */
import ecwidRedirects from "./src/lib/ecwid-redirects.generated.json";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/store/directions",
        destination: "/pickup",
        permanent: true,
      },
      // The Mirage closed in July 2024; its old delivery page was indexed.
      // Treasure Island is the next property along on the same kerb.
      {
        source: "/delivery/mirage",
        destination: "/delivery/treasure-island",
        permanent: true,
      },
      /* Short links printed on paper (Kemal, 2026-11-29). Temporary (307) on
         purpose: the QR codes on the sign and the delivery cards are permanent,
         so where they land must stay changeable here. */
      // Shop sign QR → the order sheet, tagged so analytics can count scans.
      {
        source: "/order",
        destination: "/delivery/order?utm_source=sign&utm_medium=qr&utm_campaign=shop-sign",
        permanent: false,
      },
      // Texted or carded after each delivery → Google's "write a review" form
      // for the shop's listing (place ID read off Google Maps, matches the
      // listing's feature id 0x80c8c5d67697a61f:0xc2bd6b7d825bcbc3).
      {
        source: "/review",
        destination:
          "https://search.google.com/local/writereview?placeid=ChIJH6aXdtbFyIARw8tbgn1rvcI",
        permanent: false,
      },
      // Old storefront share links and map page, still crawled (Search
      // Console, Dec 2026). No product id survives to map them by.
      { source: "/shared-products/:path*", destination: "/floor", permanent: true },
      { source: "/maps", destination: "/pickup", permanent: true },
      ...ecwidRedirects.map((r) => ({ ...r, permanent: true })),
      // Anything under the old /products/ the crawl did not see. Must stay
      // after the exact map above: redirects match first-listed-first.
      {
        source: "/products/:path*",
        destination: "/floor",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
