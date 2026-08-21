export type HomePin = {
  id: string;
  address: string;
  city: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  kind: "home" | "event";
};

export const AREA_LABELS = [
  { name: "Johns Creek", x: 62, y: 12 },
  { name: "Peachtree Corners", x: 74, y: 16 },
  { name: "Lawrenceville", x: 90, y: 20 },
  { name: "Norcross", x: 78, y: 30 },
  { name: "Roswell", x: 35, y: 27 },
  { name: "Sandy Springs", x: 45, y: 33 },
  { name: "Dunwoody", x: 60, y: 37 },
  { name: "Tucker", x: 84, y: 44 },
  { name: "Vinings", x: 26, y: 42 },
  { name: "Brookhaven", x: 52, y: 44 },
  { name: "Snellville", x: 92, y: 55 },
  { name: "Mableton", x: 14, y: 55 },
  { name: "Decatur", x: 63, y: 58 },
  { name: "East Point", x: 22, y: 70 },
  { name: "Atlanta", x: 44, y: 62 },
  { name: "Stonecrest", x: 90, y: 72 },
];

export const HOME_PINS: HomePin[] = [
  { id: "h1", address: "123 Maple Street", city: "Sandy Springs", x: 40, y: 32, lat: 33.974, lng: -84.33, kind: "home" },
  { id: "h2", address: "456 Oak Avenue", city: "Sandy Springs", x: 44, y: 30, lat: 33.985, lng: -84.308, kind: "event" },
  { id: "h3", address: "789 Pine Road", city: "Dunwoody", x: 57, y: 36, lat: 33.952, lng: -84.2365, kind: "home" },
  { id: "h4", address: "321 Elm Drive", city: "Brookhaven", x: 50, y: 45, lat: 33.9025, lng: -84.275, kind: "home" },
  { id: "h5", address: "88 Holly Court", city: "Brookhaven", x: 54, y: 46, lat: 33.897, lng: -84.253, kind: "event" },
  { id: "h6", address: "12 Frost Lane", city: "Decatur", x: 62, y: 55, lat: 33.8475, lng: -84.209, kind: "home" },
  { id: "h7", address: "9 Snowbell Way", city: "Decatur", x: 65, y: 58, lat: 33.831, lng: -84.1925, kind: "home" },
  { id: "h8", address: "204 Candy Cane Ln", city: "Atlanta", x: 45, y: 63, lat: 33.8035, lng: -84.3025, kind: "home" },
  { id: "h9", address: "77 Tinsel Trail", city: "Atlanta", x: 42, y: 66, lat: 33.787, lng: -84.319, kind: "event" },
  { id: "h10", address: "310 Reindeer Rd", city: "Vinings", x: 27, y: 44, lat: 33.908, lng: -84.4015, kind: "home" },
  { id: "h11", address: "18 Sleigh Bell St", city: "Mableton", x: 15, y: 57, lat: 33.8365, lng: -84.4675, kind: "home" },
  { id: "h12", address: "5 Garland Grove", city: "Roswell", x: 34, y: 29, lat: 33.9905, lng: -84.363, kind: "home" },
];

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
