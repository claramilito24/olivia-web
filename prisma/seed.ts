import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const samples = [
  {
    nombre: "Collar de muestra 1",
    categoria: "Collares",
    descripcion: "Descripción de muestra del producto.",
    precio: 12000,
    tag: "novedad",
    stock: 5,
  },
  {
    nombre: "Collar de muestra 2",
    categoria: "Collares",
    descripcion: "Descripción de muestra del producto.",
    precio: 14500,
    tag: "mas_elegido",
    stock: 3,
  },
  {
    nombre: "Collar de muestra 3",
    categoria: "Collares",
    descripcion: "Descripción de muestra del producto.",
    precio: 13000,
    tag: null,
    stock: 8,
  },
  {
    nombre: "Pulsera de muestra 1",
    categoria: "Pulseras",
    descripcion: "Descripción de muestra del producto.",
    precio: 9000,
    tag: "destacado",
    stock: 4,
  },
  {
    nombre: "Pulsera de muestra 2",
    categoria: "Pulseras",
    descripcion: "Descripción de muestra del producto.",
    precio: 9500,
    tag: null,
    stock: 6,
  },
  {
    nombre: "Pulsera de muestra 3",
    categoria: "Pulseras",
    descripcion: "Descripción de muestra del producto.",
    precio: 10500,
    tag: "novedad",
    stock: 2,
  },
  {
    nombre: "Sujetador de lentes de muestra 1",
    categoria: "Accesorios",
    descripcion: "Descripción de muestra del producto.",
    precio: 11000,
    tag: "destacado",
    stock: 7,
  },
  {
    nombre: "Collar rojo",
    categoria: "Accesorios",
    descripcion: "Descripción de muestra del producto.",
    precio: 16000,
    tag: "novedad",
    stock: 1,
    imagen: "/uploads/1796054813716-33699a4caee7.jpg",
    imagenes: ["/uploads/1796054813716-33699a4caee7.jpg"],
  },
];

async function main() {
  const count = await db.product.count();
  if (count > 0) {
    console.log(`Ya hay ${count} productos, seed omitido.`);
    return;
  }

  for (const [index, p] of samples.entries()) {
    const imagenes =
      "imagenes" in p && Array.isArray(p.imagenes)
        ? p.imagenes
        : p.imagen
          ? [p.imagen]
          : [];
    await db.product.create({
      data: {
        ...p,
        imagenes,
        imagen: imagenes[0] ?? null,
        orden: index,
      },
    });
  }
  console.log(`Seed OK: ${samples.length} productos de muestra.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
