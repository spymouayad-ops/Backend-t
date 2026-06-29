import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { kvGet, kvSet } from "./kv";
import {
  StoreData,
  Product,
  Category,
  Order,
  DeliveryRate,
  Settings,
} from "./types";
import { WILAYAS } from "./wilayas";

function seed(): StoreData {
  const categories: Category[] = [
    { id: "cat-beds", name: "أسرّة", slug: "asria" },
    { id: "cat-tables", name: "طاولات", slug: "tawilat" },
    { id: "cat-cabinets", name: "خزائن", slug: "khazain" },
    { id: "cat-sofas", name: "كنبات", slug: "kanabat" },
    { id: "cat-chairs", name: "كراسي", slug: "karassi" },
  ];

  const products: Product[] = [
    {
      id: randomUUID(),
      name: "سرير ولنوت كلاسيك",
      description:
        "سرير خشب الجوز الطبيعي بتصميم منحوت يدويًا، يجمع بين الدفء والمتانة، مناسب لغرف النوم العصرية والكلاسيكية.",
      price: 45000,
      weight: 55,
      categoryId: "cat-beds",
      colors: [
        { name: "بني جوزي", hex: "#5b3a29" },
        { name: "بني فاتح", hex: "#a9744f" },
      ],
      imageKey: "bed",
      images: [],
      videoUrl: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: randomUUID(),
      name: "طاولة طعام أوراس",
      description:
        "طاولة طعام بسطح خشبي مصقول وقاعدة حديدية أنيقة، تتسع لست أشخاص، تصميم يلائم الصالونات الواسعة.",
      price: 32000,
      weight: 38,
      categoryId: "cat-tables",
      colors: [
        { name: "بني غامق", hex: "#3d2b1f" },
        { name: "رمادي دخاني", hex: "#5b5b5b" },
      ],
      imageKey: "table",
      images: [],
      videoUrl: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: randomUUID(),
      name: "خزانة قسنطينة 4 أبواب",
      description:
        "خزانة ملابس فسيحة بأربعة أبواب ومرايا جانبية، تصميم عصري بمساحة تخزين كبيرة ورفوف داخلية متينة.",
      price: 58000,
      weight: 95,
      categoryId: "cat-cabinets",
      colors: [
        { name: "أبيض لؤلؤي", hex: "#efe9df" },
        { name: "بني جوزي", hex: "#5b3a29" },
      ],
      imageKey: "cabinet",
      images: [],
      videoUrl: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: randomUUID(),
      name: "كنبة زاوية تيبازة",
      description:
        "كنبة زاوية مريحة بقماش مخملي فاخر وحشوة إسفنجية عالية الكثافة، تصميم دافئ يناسب صالونات الاستقبال.",
      price: 72000,
      weight: 60,
      categoryId: "cat-sofas",
      colors: [
        { name: "أخضر زيتي", hex: "#5e6b4a" },
        { name: "بيج رملي", hex: "#cdb795" },
      ],
      imageKey: "sofa",
      images: [],
      videoUrl: "",
      createdAt: new Date().toISOString(),
    },
    {
      id: randomUUID(),
      name: "كرسي طعام منحني",
      description:
        "كرسي خشبي بتصميم منحني مريح ومسند ظهر مدروس، يضيف لمسة أنيقة لطاولة الطعام.",
      price: 8500,
      weight: 6,
      categoryId: "cat-chairs",
      colors: [
        { name: "بني فاتح", hex: "#a9744f" },
        { name: "أسود مطفي", hex: "#2b2725" },
      ],
      imageKey: "chair",
      images: [],
      videoUrl: "",
      createdAt: new Date().toISOString(),
    },
  ];

  const deliveryRates: DeliveryRate[] = WILAYAS.map((w) => ({
    wilayaCode: w.code,
    pricePerKg: w.code === "16" ? 25 : 45,
  }));

  const settings: Settings = {
    siteName: "بيت الأثاث",
    tagline: "أثاث منزلي بهوية جزائرية، دفء يدوم في كل تفصيلة",
    heroVideoUrl: "",
    phone: "0555 12 34 56",
    address: "الجزائر العاصمة، الجزائر",
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    tiktok: "https://tiktok.com",
    whatsapp: "https://wa.me/213555123456",
    adminUser: "admin",
    adminPasswordHash: bcrypt.hashSync("admin123", 10),
  };

  return {
    categories,
    products,
    orders: [],
    deliveryRates,
    customBaladiyat: {},
    settings,
  };
}

async function ensureDb(): Promise<StoreData> {
  const existing = await kvGet<StoreData>();
  if (existing) return existing;
  const data = seed();
  await kvSet(data);
  return data;
}

export async function readDb(): Promise<StoreData> {
  return ensureDb();
}

export async function writeDb(data: StoreData): Promise<void> {
  await kvSet(data);
}

// ---------- Categories ----------
export async function listCategories() {
  return (await readDb()).categories;
}
export async function createCategory(name: string, slug: string): Promise<Category> {
  const db = await readDb();
  const cat: Category = { id: randomUUID(), name, slug };
  db.categories.push(cat);
  await writeDb(db);
  return cat;
}
export async function updateCategory(id: string, patch: Partial<Category>) {
  const db = await readDb();
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.categories[idx] = { ...db.categories[idx], ...patch };
  await writeDb(db);
  return db.categories[idx];
}
export async function deleteCategory(id: string) {
  const db = await readDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  await writeDb(db);
}

// ---------- Products ----------
export async function listProducts() {
  return (await readDb()).products;
}
export async function getProduct(id: string) {
  return (await readDb()).products.find((p) => p.id === id) || null;
}
export async function createProduct(input: Omit<Product, "id" | "createdAt">) {
  const db = await readDb();
  const product: Product = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  db.products.push(product);
  await writeDb(db);
  return product;
}
export async function updateProduct(id: string, patch: Partial<Product>) {
  const db = await readDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.products[idx] = { ...db.products[idx], ...patch };
  await writeDb(db);
  return db.products[idx];
}
export async function deleteProduct(id: string) {
  const db = await readDb();
  db.products = db.products.filter((p) => p.id !== id);
  await writeDb(db);
}

// ---------- Orders ----------
export async function listOrders() {
  const db = await readDb();
  return [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
export async function createOrder(input: Omit<Order, "id" | "createdAt" | "status">) {
  const db = await readDb();
  const order: Order = {
    ...input,
    id: randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  db.orders.push(order);
  await writeDb(db);
  return order;
}
export async function updateOrderStatus(id: string, status: Order["status"]) {
  const db = await readDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  db.orders[idx].status = status;
  await writeDb(db);
  return db.orders[idx];
}

// ---------- Delivery rates ----------
export async function listDeliveryRates() {
  return (await readDb()).deliveryRates;
}
export async function setDeliveryRate(wilayaCode: string, pricePerKg: number) {
  const db = await readDb();
  const idx = db.deliveryRates.findIndex((r) => r.wilayaCode === wilayaCode);
  if (idx === -1) {
    db.deliveryRates.push({ wilayaCode, pricePerKg });
  } else {
    db.deliveryRates[idx].pricePerKg = pricePerKg;
  }
  await writeDb(db);
  return db.deliveryRates;
}
export async function getRateForWilaya(wilayaCode: string) {
  const db = await readDb();
  return db.deliveryRates.find((r) => r.wilayaCode === wilayaCode)?.pricePerKg ?? 50;
}

// ---------- custom baladiyat ----------
export async function addBaladiya(wilayaCode: string, name: string) {
  const db = await readDb();
  if (!db.customBaladiyat[wilayaCode]) db.customBaladiyat[wilayaCode] = [];
  if (!db.customBaladiyat[wilayaCode].includes(name)) {
    db.customBaladiyat[wilayaCode].push(name);
  }
  await writeDb(db);
  return db.customBaladiyat;
}
export async function removeBaladiya(wilayaCode: string, name: string) {
  const db = await readDb();
  if (db.customBaladiyat[wilayaCode]) {
    db.customBaladiyat[wilayaCode] = db.customBaladiyat[wilayaCode].filter(
      (b) => b !== name
    );
  }
  await writeDb(db);
  return db.customBaladiyat;
}
export async function listCustomBaladiyat() {
  return (await readDb()).customBaladiyat;
}

// ---------- Settings ----------
export async function getSettings() {
  return (await readDb()).settings;
}
export async function updateSettings(patch: Partial<Settings>) {
  const db = await readDb();
  db.settings = { ...db.settings, ...patch };
  await writeDb(db);
  return db.settings;
}

// ---------- Stats ----------
export async function getStats() {
  const db = await readDb();
  const confirmed = db.orders.filter((o) => o.status === "confirmed").length;
  const deleted = db.orders.filter((o) => o.status === "deleted").length;
  const pending = db.orders.filter((o) => o.status === "pending").length;
  const revenue = db.orders
    .filter((o) => o.status === "confirmed")
    .reduce((sum, o) => sum + o.total, 0);
  return {
    productsCount: db.products.length,
    categoriesCount: db.categories.length,
    confirmedOrders: confirmed,
    deletedOrders: deleted,
    pendingOrders: pending,
    totalOrders: db.orders.length,
    revenue,
  };
}
