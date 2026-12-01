# Queerness Experiences site notes

## Group trips archive (read this when Santi mentions group trips, camps, 2027, or "the old page")
- In Oct 2026 the site pivoted to "Plan my Tulum trip" (itinerary planning). Group trips were paused and moved to "Coming 2027".
- The full original group-trips page (8+ hours of work) is saved at `src/archive/group-trips-2026-original.astro`. It is not built, linked, or indexed.
- The original home page group section is at `src/archive/home-group-trips-section-2026.html`.
- Git tag `group-trips-original` points to the last commit with the full original site. Restore with `git show group-trips-original:src/pages/group-trips.astro`.
- Removed group prices (from $300/night, $500 plan, weekend/short/full trip prices) are in that archived file.
- Verified Oct 2026: the archive file is byte-identical to the original page (md5 d4b9f13c0607904b9d3a502d5a8d13ad) and all 43 images it uses exist in public/images. NEVER delete images from public/images that the archive file references (grep /images/ in it before any image cleanup).
- Also removed from the live page in Oct 2026 (all in the archive): camp styles, "Where you'll stay" villa, "We give back", partner/host section, Learn activities, picnics, 5 of 8 photo strips, group prices.
- Hidden live copy of the original page (noindex, not in sitemap): https://queernessexperiences.com/vault-group-trips-e905d524eb/ (works after deploy). Use it to inspect the original visually or copy code.
- To bring group trips back: copy the archive file over `src/pages/group-trips.astro` (or merge sections), then update copy and prices.

## Camps pivot (Dec 2026)
- Santi is promoting only 3 trial camps in 2027: Thrift and Market Camp (Mexico City), Birding Camp and Dance Camp (Tulum). The waitlist page (`/waitlist/`) is the camp page and has the camp choice checkboxes.
- Nothing was deleted. Saved copies: `src/archive/group-trips-plan-my-trip-2026-12.astro` (the Plan my Tulum trip version of the page just before the camps changes), `src/archive/home-before-camps-2026-12.astro`, git tag `group-trips-plan-my-trip-before-camps`, plus everything listed above.

## Standing rules
- Never push until Santi says "push" (Netlify credits).
- Show exact new copy to Santi before changing it.
- Santi uses they/them. Keep replies short and phone-friendly.
