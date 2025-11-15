import { PrismaClient, Role, MovementType, DiscountType, ServiceStatus } from "@prisma/client";
import { fakerES as faker } from "@faker-js/faker";
import bcryptjs from "bcryptjs";

const prisma = new PrismaClient();

// Helpers
const random = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const money = (min: number, max: number) =>
  Number(faker.number.float({ min, max, fractionDigits: 2 }).toFixed(2));

const sample = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const hoy = new Date();

// -------------------------------------------------------------
// 1. USUARIOS (30)
// -------------------------------------------------------------
async function seedUsers() {
  const roles: Role[] = ["user", "technique", "seller", "admin"];
  const hashedPassword = await bcryptjs.hash("123456", 10);

  const users = [];

  for (let i = 0; i < 30; i++) {
    users.push({
      name: faker.person.fullName(),
      email: faker.internet.email(),
      password: hashedPassword,
      role: sample(roles),
      image: "",
    });
  }

  await prisma.user.createMany({ data: users });
  console.log("✔ 30 usuarios creados");
}

// -------------------------------------------------------------
// 2. CATEGORÍAS (20)
// -------------------------------------------------------------
async function seedCategories() {
  const categories = [
    "Laptops",
    "Procesadores",
    "Memorias RAM",
    "Tarjetas Gráficas",
    "Almacenamiento SSD",
    "Discos HDD",
    "Monitores",
    "Teclados",
    "Mouse",
    "Impresoras",
    "Fuentes de Poder",
    "Placas Madre",
    "Gabinetes",
    "Refrigeración",
    "Cables & Adaptadores",
    "Redes",
    "Audio",
    "Accesorios Varios",
    "Sillas Gamer",
    "UPS & Reguladores",
  ];

  await prisma.categoryProduct.createMany({
    data: categories.map((name) => ({ name })),
  });

  console.log("✔ 20 categorías creadas");
}

// -------------------------------------------------------------
// 3. PRODUCTOS (200)
// -------------------------------------------------------------
async function seedProducts() {
  const categories = await prisma.categoryProduct.findMany();
  const products = [];

  for (let i = 0; i < 200; i++) {
    const category = sample(categories);

    const name = faker.commerce.productName();
    const description = faker.commerce.productDescription();

    products.push({
      name,
      description,
      barcode: faker.string.alphanumeric(10).toUpperCase(),
      categoryProductId: category.id,
    });
  }

  await prisma.product.createMany({ data: products });
  console.log("✔ 200 productos creados");
}

// -------------------------------------------------------------
// 4. HISTORIAL DE PRECIOS (300)
// -------------------------------------------------------------
async function seedPriceHistory() {
  const users = await prisma.user.findMany();
  const products = await prisma.product.findMany();

  const records = [];

  for (let i = 0; i < 300; i++) {
    const purchasePrice = money(50, 3000);
    const salePrice = purchasePrice + money(20, 800);

    records.push({
      purchasePrice,
      salePrice,
      productId: sample(products).id,
      userId: sample(users).id,
    });
  }

  await prisma.priceHistory.createMany({ data: records });
  console.log("✔ 300 historiales de precio creados");
}

// -------------------------------------------------------------
// 5. MOVIMIENTOS DE STOCK (500) - Corregido
// -------------------------------------------------------------
async function seedStockMovements() {
  const products = await prisma.product.findMany();
  const users = await prisma.user.findMany();

  const movements: MovementType[] = ["IN", "OUT", "ADJUSTMENT"];
  const records = [];

  for (let i = 0; i < 500; i++) {
    const type = sample(movements);
    const product = sample(products); // seleccionar producto al azar
    let qty = random(1, type === "IN" ? 30 : 10);

    // Calcular stock actual del producto
    const currentStock = await prisma.stockMovement
      .findMany({ where: { productId: product.id, state: true } })
      .then((moves) =>
        moves.reduce((acc, move) => {
          if (move.movementType === "IN" || move.movementType === "ADJUSTMENT")
            return acc + move.quantity;
          if (move.movementType === "OUT") return acc - move.quantity;
          return acc;
        }, 0)
      );

    if (type === "OUT") {
      // Evitar que el stock quede negativo
      if (currentStock <= 0) continue; // no hay stock, saltar este OUT
      if (qty > currentStock) qty = currentStock; // ajustar cantidad
    }

    if (type === "ADJUSTMENT") {
      // Ajuste aleatorio entre -5 y +20, pero no menos de 0
      qty = Math.max(0, currentStock + random(-5, 20));
    }

    records.push({
      movementType: type,
      quantity: qty,
      remainingQuantity: type === "IN" ? qty : type === "ADJUSTMENT" ? qty : null,
      purchasePrice: money(50, 3000),
      unitPrice: money(80, 4000),
      reference: faker.commerce.productAdjective(),
      productId: product.id,
      userId: sample(users).id,
      state: true, // asumir activo
    });
  }

  await prisma.stockMovement.createMany({ data: records });
  console.log("✔ 500 movimientos de stock creados (corregido)");
}


// -------------------------------------------------------------
// 6. VENTAS (200)
// -------------------------------------------------------------
async function seedSales() {
  const users = await prisma.user.findMany();
  const discountTypes: DiscountType[] = ["percent", "amount"];

  const sales = [];

  for (let i = 0; i < 200; i++) {
    const subtotal = money(50, 5000);
    const discountValue = money(0, subtotal * 0.15);

    sales.push({
      customerName: faker.person.fullName(),
      discountType: sample(discountTypes),
      discountValue,
      subtotal,
      total: subtotal - discountValue,
      userId: sample(users).id,
    });
  }

  await prisma.sale.createMany({ data: sales });
  console.log("✔ 200 ventas creadas");
}

// -------------------------------------------------------------
// 7. DETALLES DE VENTA (600)
// -------------------------------------------------------------
async function seedSaleDetails() {
  const sales = await prisma.sale.findMany();
  const products = await prisma.product.findMany();

  const details = [];

  for (let i = 0; i < 600; i++) {
    const qty = random(1, 5);
    const unitPrice = money(50, 4000);

    details.push({
      quantity: qty,
      unitPrice,
      subtotal: unitPrice * qty,
      saleId: sample(sales).id,
      productId: sample(products).id,
    });
  }

  await prisma.saleDetail.createMany({ data: details });
  console.log("✔ 600 detalles de venta creados");
}

// -------------------------------------------------------------
// 8. SERVICIOS TÉCNICOS (150)
// -------------------------------------------------------------
async function seedTechServices() {
  const users = await prisma.user.findMany();
  const statuses: ServiceStatus[] = ["pending", "in_progress", "completed"];

  const records = [];

  for (let i = 0; i < 150; i++) {
    records.push({
      customerName: faker.person.fullName(),
      description: faker.lorem.sentence(),
      status: sample(statuses),
      serviceCost: money(20, 500),
      userId: sample(users).id,
    });
  }

  await prisma.techService.createMany({ data: records });
  console.log("✔ 150 servicios técnicos creados");
}

// -------------------------------------------------------------
// 9. AUDITORÍA (300)
// -------------------------------------------------------------
async function seedAuditLogs() {
  const users = await prisma.user.findMany();

  const logs = [];

  for (let i = 0; i < 300; i++) {
    logs.push({
      action: "UPDATE",
      tableName: "Product",
      recordId: faker.string.uuid(),
      oldValues: { old: faker.commerce.productAdjective() },
      newValues: { new: faker.commerce.productAdjective() },
      description: faker.lorem.sentence(),
      userId: sample(users).id,
    });
  }

  await prisma.auditLog.createMany({ data: logs });
  console.log("✔ 300 registros de auditoría creados");
}

// -------------------------------------------------------------
// EJECUCIÓN
// -------------------------------------------------------------
async function main() {
  console.log("⏳ Generando datos realistas para Bolivia...");

  await seedUsers();
  await seedCategories();
  await seedProducts();
  await seedPriceHistory();
  await seedStockMovements();
  await seedSales();
  await seedSaleDetails();
  await seedTechServices();
  await seedAuditLogs();

  console.log("🎉 SEED COMPLETADO EXITOSAMENTE (Bolivia)");
}

main().finally(async () => {
  await prisma.$disconnect();
});

// import { PrismaClient } from '@prisma/client' 
// import bcryptjs from "bcryptjs";

// const prisma = new PrismaClient();

// async function createUser(): Promise<void> {
//   try {
//     // Hashear la contraseña
//     const hashedPassword = await bcryptjs.hash('123456', 10);

//     // Crear el usuario
//     const newUser = await prisma.user.create({
//       data: {
//         name: 'rodrigo',
//         email: 'dk@gmail.com',
//         password: hashedPassword,
//         role: 'admin', // o 'user'
//         image: '', // URL de la foto
//       },
//     });

//     console.log('✅ Usuario creado:', newUser);
//   } catch (error) {
//     console.error('❌ Error creando usuario:', error);
//   }
// }

// // Script de ejecución
// async function main(): Promise<void> {
//   await createUser();
//   await prisma.$disconnect();
// }

// main();
