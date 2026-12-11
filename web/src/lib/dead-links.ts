import { commerce } from "@/lib/commerce";
import { brandHref, slugifyBrand } from "@/lib/slugs";

/**
 * Where a URL that no longer exists should send people instead of a 404.
 *
 * Search Console (Dec 2026) listed 45 dead URLs Google still crawls: products
 * the shop stopped carrying (/p/lost-mary-mt-15k), and brand pages under a
 * shelf the brand has since moved off (/cigars/brands/swisher-sweets, now
 * under cigarillos). Each had earned some links and rankings; a 404 throws
 * that away, while a redirect to the closest live page keeps it.
 *
 * Only ever an exact brand, never a guess: if nothing matches, the caller
 * still returns a real 404.
 */

/** A dead product → its brand's page, matched by the slug's leading words. */
export async function productFallback(slug: string): Promise<string | null> {
  const all = await commerce.getProducts();
  const brands = [...new Set(all.map((p) => p.brand).filter((b): b is string => Boolean(b)))];
  // Longest match first, so "geek-bar-pulse" prefers "Geek Bar Pulse" over "Geek Bar".
  const match = brands
    .map((name) => ({ name, slug: slugifyBrand(name) }))
    .filter((b) => b.slug && (slug === b.slug || slug.startsWith(`${b.slug}-`)))
    .sort((a, b) => b.slug.length - a.slug.length)[0];
  return match ? brandHref(match.name, all) : null;
}

/** A brand page that is gone from this shelf → the brand where it is now. */
export async function brandFallback(slug: string): Promise<string | null> {
  const all = await commerce.getProducts();
  const name = all.map((p) => p.brand).find((b) => b && slugifyBrand(b) === slug);
  return name ? brandHref(name, all) : null;
}
