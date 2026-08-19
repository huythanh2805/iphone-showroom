import { PrismaClient, Role, ConditionGrade, Availability } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Deterministic placeholder image so seeded variants aren't left with no
 * photo (which the app's own publish rule would otherwise forbid). Real
 * product photography should replace these via the admin media uploader.
 */
function placeholderImageUrl(label: string): string {
  const text = encodeURIComponent(label);
  return `https://placehold.co/800x800/F7F7F5/171717/png?text=${text}`;
}

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@showroom.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      name: "Store Admin",
      role: Role.ADMIN,
    },
  });

  const brand = await prisma.brand.upsert({
    where: { slug: "apple" },
    update: {},
    create: { name: "Apple", slug: "apple", description: "Apple devices" },
  });

  const category = await prisma.category.upsert({
    where: { slug: "iphone" },
    update: {},
    create: { name: "iPhone", slug: "iphone", description: "Used iPhones" },
  });

  await prisma.store.deleteMany({});
  await prisma.store.create({
    data: {
      name: "iPhone Showroom",
      tagline: "Premium used iPhones, inspected and guaranteed",
      description:
        "We hand-inspect every iPhone we sell across 40+ checkpoints, so you can buy pre-owned with confidence.",
      phone: "+84 90 000 0000",
      zaloLink: "https://zalo.me/0900000000",
      messengerLink: "https://m.me/iphoneshowroom",
      facebookLink: "https://facebook.com/iphoneshowroom",
      defaultSeoTitle: "iPhone Showroom — Premium Used iPhones",
      defaultSeoDescription:
        "Browse quality-inspected used iPhones with transparent condition reports, battery health, and warranty.",
    },
  });

  const locationName = "iPhone Showroom — District 1";
  const location =
    (await prisma.storeLocation.findFirst({ where: { name: locationName } })) ??
    (await prisma.storeLocation.create({
      data: {
        name: locationName,
        addressLine: "123 Nguyen Hue",
        ward: "Ben Nghe",
        city: "Ho Chi Minh City",
        phone: "+84 90 000 0000",
        latitude: 10.7769,
        longitude: 106.7009,
        isPrimary: true,
        businessHours: {
          create: Array.from({ length: 7 }, (_, dayOfWeek) => ({
            dayOfWeek,
            openTime: "09:00",
            closeTime: "20:00",
            isClosed: false,
          })),
        },
      },
    }));

  const seedProducts = [
    {
      name: "iPhone 15 Pro",
      series: "iPhone 15",
      slug: "iphone-15-pro",
      description: "A17 Pro chip, titanium design, Action button.",
      specs: [
        { group: "Performance", label: "Chip", value: "A17 Pro" },
        { group: "Display", label: "Screen", value: "6.1\" Super Retina XDR" },
        { group: "Camera", label: "Rear Camera", value: "48MP Main + Ultra Wide + Telephoto" },
      ],
      variants: [
        {
          storageGb: 256,
          color: "Natural Titanium",
          conditionGrade: ConditionGrade.LIKE_NEW,
          batteryHealthPct: 96,
          price: 24990000,
          originalPrice: 29990000,
          warrantyMonths: 6,
        },
        {
          storageGb: 128,
          color: "Blue Titanium",
          conditionGrade: ConditionGrade.EXCELLENT,
          batteryHealthPct: 90,
          price: 21990000,
          originalPrice: 26990000,
          warrantyMonths: 6,
        },
      ],
    },
    {
      name: "iPhone 14",
      series: "iPhone 14",
      slug: "iphone-14",
      description: "A15 Bionic chip, advanced dual-camera system.",
      specs: [
        { group: "Performance", label: "Chip", value: "A15 Bionic" },
        { group: "Display", label: "Screen", value: "6.1\" Super Retina XDR" },
      ],
      variants: [
        {
          storageGb: 128,
          color: "Midnight",
          conditionGrade: ConditionGrade.GOOD,
          batteryHealthPct: 87,
          price: 13990000,
          originalPrice: 17990000,
          warrantyMonths: 3,
        },
      ],
    },
  ];

  for (const p of seedProducts) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        series: p.series,
        slug: p.slug,
        description: p.description,
        brandId: brand.id,
        categoryId: category.id,
        isFeatured: true,
        isPublished: true,
        specifications: {
          create: p.specs.map((s, i) => ({ ...s, sortOrder: i })),
        },
      },
    });

    for (const v of p.variants) {
      const slug = `${p.slug}-${v.storageGb}gb-${v.color.toLowerCase().replace(/\s+/g, "-")}`;
      const variant = await prisma.productVariant.upsert({
        where: { slug },
        update: {},
        create: {
          productId: product.id,
          slug,
          storageGb: v.storageGb,
          color: v.color,
          conditionGrade: v.conditionGrade,
          batteryHealthPct: v.batteryHealthPct,
          price: v.price,
          originalPrice: v.originalPrice,
          warrantyMonths: v.warrantyMonths,
          availability: Availability.IN_STOCK,
          isPublished: true,
          conditionItems: {
            create: [
              { label: "Exterior", value: "99%", sortOrder: 0 },
              { label: "Display", value: "Original", sortOrder: 1 },
              { label: "Face ID", value: "Working", sortOrder: 2 },
              { label: "iCloud", value: "Clean", sortOrder: 3 },
            ],
          },
        },
      });

      const existingImageCount = await prisma.productImage.count({ where: { variantId: variant.id } });
      if (existingImageCount === 0) {
        const media = await prisma.media.create({
          data: {
            url: placeholderImageUrl(`${p.name}\n${v.storageGb}GB ${v.color}`),
            storageKey: `seed-placeholder-${slug}`,
            mimeType: "image/png",
            sizeBytes: 0,
            width: 800,
            height: 800,
            altText: `${p.name} ${v.storageGb}GB ${v.color}`,
          },
        });
        await prisma.productImage.create({
          data: { variantId: variant.id, mediaId: media.id, isPrimary: true, sortOrder: 0 },
        });
      }
    }
  }

  const existingGalleryCount = await prisma.storeGalleryImage.count({ where: { locationId: location.id } });
  if (existingGalleryCount === 0) {
    const galleryCaptions = ["Showroom Floor", "Inspection Bench", "Display Wall", "Checkout Counter"];
    for (const [index, caption] of galleryCaptions.entries()) {
      const media = await prisma.media.create({
        data: {
          url: placeholderImageUrl(caption),
          storageKey: `seed-placeholder-gallery-${index}`,
          mimeType: "image/png",
          sizeBytes: 0,
          width: 800,
          height: 800,
          altText: caption,
        },
      });
      await prisma.storeGalleryImage.create({
        data: { locationId: location.id, mediaId: media.id, caption, sortOrder: index },
      });
    }
  }

  console.log(`Seed complete. Admin login: ${adminEmail} / ${adminPassword}`);
  console.log(`Primary location: ${location.name}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
