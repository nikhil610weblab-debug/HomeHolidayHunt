# Handoff

Status: initial scaffold complete — landing page, 4-tab app shell (Near Me / My Tour / Nominate / Log In),
Prisma schema + seed data, and stub REST API routes are all in place and match the reference screenshots.

Not yet wired:
- Real authentication (Log In view is UI-only; no session/JWT yet)
- Near Me / My Tour views render demo pin data from `lib/mockData.ts` rather than live `/api/homes` + `/api/geocode` results
- Real map tiles (current map is a stylized abstract SVG/CSS map, matching the reference art direction rather than a Google/Mapbox embed)

Next steps: wire NearMeView/MyTourView to `fetch('/api/homes')`, add a session layer, and decide on a real map provider if needed.
