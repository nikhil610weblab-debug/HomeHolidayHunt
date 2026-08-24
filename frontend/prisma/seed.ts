import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

// The generated client (moduleFormat = "cjs" in schema.prisma) is a
// CommonJS package. We use require() here rather than dynamic import()
// because Node's import() always resolves through the strict ESM
// algorithm, which does not support resolving a bare directory to its
// index.js/package.json "main" — require() does.
function loadPrismaClient() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("../app/generated/prisma/client");
    return mod.PrismaClient;
  } catch (err) {
    console.error("\nFailed to load the generated Prisma client from app/generated/prisma/client.\n");
    console.error(err);
    console.error(
      "\nIf the message above mentions a missing module/file, run `npm run db:generate` " +
        "(or `npx prisma generate`) and try again. Otherwise this is the real error to debug.\n"
    );
    process.exit(1);
  }
}

const HOMES = [
  {
    address: "123 Maple Street",
    city: "Sandy Springs",
    state: "GA",
    lat: 33.9243,
    lng: -84.3781,
  },
  {
    address: "456 Oak Avenue",
    city: "Sandy Springs",
    state: "GA",
    lat: 33.9301,
    lng: -84.3699,
  },
  {
    address: "789 Pine Road",
    city: "Dunwoody",
    state: "GA",
    lat: 33.9462,
    lng: -84.3346,
  },
  {
    address: "321 Elm Drive",
    city: "Brookhaven",
    state: "GA",
    lat: 33.8654,
    lng: -84.3382,
  },
  {
    address: "12 Frost Lane",
    city: "Decatur",
    state: "GA",
    lat: 33.7748,
    lng: -84.2963,
  },
  {
    address: "9 Snowbell Way",
    city: "Decatur",
    state: "GA",
    lat: 33.7701,
    lng: -84.29,
  },
  {
    address: "204 Candy Cane Ln",
    city: "Atlanta",
    state: "GA",
    lat: 33.749,
    lng: -84.388,
  },
  {
    address: "77 Tinsel Trail",
    city: "Atlanta",
    state: "GA",
    lat: 33.755,
    lng: -84.392,
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let prisma: any;

async function main() {
  const PrismaClient = await loadPrismaClient();
  const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  });
  prisma = new PrismaClient({ adapter });

  const event = await prisma.event.upsert({
    where: {
      slug: "christmas-2026",
    },
    update: {},
    create: {
      name: "Christmas 2026",
      slug: "christmas-2026",
      icon: "tree",
      startDate: new Date("2026-11-15"),
      endDate: new Date("2026-12-31"),
      status: "active",
    },
  });

  for (const h of HOMES) {
    const slug = `${h.address}-${h.city}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    await prisma.home.upsert({
      where: {
        slug,
      },
      update: {},
      create: {
        ...h,
        slug,
        eventId: event.id,
      },
    });
  }

  await prisma.sponsor.createMany({
    data: [
      {
        name: "Peachtree Hardware",
        tier: "gold",
      },
      {
        name: "North Metro Realty",
        tier: "platinum",
      },
      {
        name: "Sandy Springs Coffee Co.",
        tier: "local",
      },
    ],
  });

  await prisma.alert.create({
    data: {
      title: "Christmas 2026 is live!",
      body: "New homes are being added daily — check the map for fresh lights.",
      eventId: event.id,
    },
  });

  console.log(
    `Seeded ${HOMES.length} homes for event "${event.name}".`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma?.$disconnect();
  });