import path from "path";
import fs from "fs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedData {
  products: Array<{
    id: number;
    title: string;
    description?: string | null;
    image?: string | null;
    created_at?: string;
    color: string[];
    size: string[];
    price: string;
    rating: string;
    reviews: string[];
    gender?: string | null;
    variants: string[];
    keyFeatures: string[];
  }>;
  trending: Array<{
    id: number;
    title: string;
    description?: string | null;
    image?: string | null;
    created_at?: string;
  }>;
  testimonials: Array<{
    id: number;
    name: string;
    image?: string | null;
    text: string;
    likes: number;
    postedAt?: string;
  }>;
}

function parseSeedDate(raw?: string): Date {
  if (!raw) return new Date();
  const iso = raw.includes("T") ? raw : `${raw.replace(" ", "T")}Z`;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

async function main() {
  const dataPath = path.resolve(
    __dirname,
    "../../frontend/src/data_frontend/data.json"
  );
  const raw = fs.readFileSync(dataPath, "utf-8");
  const seedData: SeedData = JSON.parse(raw);

  for (const p of seedData.products) {
    const payload = {
      title: p.title,
      description: p.description ?? null,
      image: p.image ?? null,
      color: p.color ?? [],
      size: p.size ?? [],
      price: p.price,
      rating: p.rating ?? "0",
      reviews: p.reviews ?? [],
      reviewsCount: (p.reviews ?? []).length,
      gender: p.gender ?? null,
      variants: p.variants ?? [],
      keyFeatures: p.keyFeatures ?? [],
      createdAt: parseSeedDate(p.created_at),
    };

    await prisma.product.upsert({
      where: { id: p.id },
      update: payload,
      create: { id: p.id, ...payload },
    });
  }

  for (const t of seedData.trending) {
    const payload = {
      title: t.title,
      description: t.description ?? null,
      image: t.image ?? null,
      createdAt: parseSeedDate(t.created_at),
    };

    await prisma.trending.upsert({
      where: { id: t.id },
      update: payload,
      create: { id: t.id, ...payload },
    });
  }

  for (const tm of seedData.testimonials) {
    const payload = {
      name: tm.name,
      image: tm.image ?? null,
      text: tm.text,
      likes: tm.likes ?? 0,
      postedAt: parseSeedDate(tm.postedAt),
    };

    await prisma.testimonial.upsert({
      where: { id: tm.id },
      update: payload,
      create: { id: tm.id, ...payload },
    });
  }

  // Advance PostgreSQL identity/serial sequences past explicitly seeded IDs
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1), true);`
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('trending', 'id'), COALESCE((SELECT MAX(id) FROM trending), 1), true);`
  );
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('testimonials', 'id'), COALESCE((SELECT MAX(id) FROM testimonials), 1), true);`
  );

  const [productCount, trendingCount, testimonialCount] = await Promise.all([
    prisma.product.count(),
    prisma.trending.count(),
    prisma.testimonial.count(),
  ]);

  console.log(
    `Seed complete: products=${productCount}, trending=${trendingCount}, testimonials=${testimonialCount}`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
