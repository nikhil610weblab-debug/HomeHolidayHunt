# Production plan

1. Auth: add credential-based login backed by `User` model (hash with a modern KDF), issue a session cookie.
2. Maps: swap the abstract SVG map for Mapbox GL (dark style already matches the theme) once an API key is available.
3. Geocoding: replace `app/api/geocode/route.ts`'s offline hash with a real provider behind `GEOCODE_API_KEY`.
4. Moderation: nominations should move `pending -> approved` through an admin review queue before appearing on the public map.
5. Deploy: SQLite is fine for demo/low-traffic; move to Postgres (swap the Prisma adapter) before production scale.
