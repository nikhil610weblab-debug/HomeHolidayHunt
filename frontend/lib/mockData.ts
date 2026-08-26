// Starter content for a brand-new visitor's tour, shown before they've added
// any real stops of their own. Not backed by the database — `MyTourView`
// treats this purely as example content, and it's replaced entirely once
// the visitor removes it or adds their own stops (persisted client-side).
// Real home listings always come from the live backend via `lib/api.ts`.
export const TOUR_STOPS = [
  { id: "t1", order: 1, address: "123 Maple Street", miles: 0.5, min: 5, x: 46, y: 20, lat: 34.04, lng: -84.297 },
  { id: "t2", order: 2, address: "456 Oak Avenue", miles: 1.2, min: 7, x: 62, y: 24, lat: 34.018, lng: -84.209 },
  { id: "t3", order: 3, address: "789 Pine Road", miles: 1.8, min: 8, x: 70, y: 44, lat: 33.908, lng: -84.165 },
  { id: "t4", order: 4, address: "321 Elm Drive", miles: 2.1, min: 9, x: 58, y: 62, lat: 33.809, lng: -84.231 },
  { id: "t5", order: 5, address: "12 Frost Lane", miles: 1.4, min: 6, x: 40, y: 68, lat: 33.776, lng: -84.33 },
  { id: "t6", order: 6, address: "9 Snowbell Way", miles: 2.0, min: 8, x: 24, y: 58, lat: 33.831, lng: -84.418 },
  { id: "t7", order: 7, address: "204 Candy Cane Ln", miles: 1.9, min: 8, x: 22, y: 38, lat: 33.941, lng: -84.429 },
  { id: "t8", order: 8, address: "77 Tinsel Trail", miles: 1.5, min: 7, x: 34, y: 22, lat: 34.029, lng: -84.363 },
];