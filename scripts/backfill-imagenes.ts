import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const products = await db.product.findMany();
  let updated = 0;
  for (const p of products) {
    if ((!p.imagenes || p.imagenes.length === 0) && p.imagen) {
      await db.product.update({
        where: { id: p.id },
        data: { imagenes: [p.imagen] },
      });
      updated += 1;
    }
  }
  console.log(`Backfill OK: ${updated}/${products.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
