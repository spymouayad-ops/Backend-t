import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  listOrders,
  createOrder,
  updateOrderStatus,
  listDeliveryRates,
  setDeliveryRate,
  getRateForWilaya,
  addBaladiya,
  removeBaladiya,
  listCustomBaladiyat,
  getSettings,
  updateSettings,
  getStats,
} from "../lib/db";
import { getWilayaByCode } from "../lib/wilayas";
import {
  createSession,
  destroySession,
  getSession,
  verifyPassword,
  hashPassword,
} from "../lib/auth";

const app = express();

<<<<<<< HEAD
app.use(
  cors({
    origin: 'https://bariko0.netlify.app',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
=======
// ---------- CORS (الفرونت إند على نطاق مختلف - Netlify) ----------
const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("غير مسموح بهذا المصدر (CORS)"));
      }
    },
    credentials: true,
>>>>>>> 233190a464721c4783dacd2e4bb272ccd94da2ce
  })
);
app.use(express.json({ limit: "15mb" })); // لاستيعاب صور/فيديو Base64
app.use(cookieParser());

function asyncHandler(
  fn: (req: Request, res: Response) => Promise<unknown>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = await getSession(req);
  if (!session) {
    res.status(401).json({ error: "غير مصرح، يرجى تسجيل الدخول" });
    return;
  }
  next();
}

app.get("/", (_req, res) => res.json({ ok: true, service: "furniture-store-backend" }));

// ---------- Auth ----------
app.post(
  "/api/auth/login",
  asyncHandler(async (req, res) => {
    const settings = await getSettings();
    const { username, password } = req.body || {};
    if (
      username !== settings.adminUser ||
      !verifyPassword(password || "", settings.adminPasswordHash)
    ) {
      res.status(401).json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" });
      return;
    }
    await createSession(res, username);
    res.json({ ok: true });
  })
);

app.post("/api/auth/logout", (req, res) => {
  destroySession(res);
  res.json({ ok: true });
});

app.get(
  "/api/auth/me",
  asyncHandler(async (req, res) => {
    const session = await getSession(req);
    res.json({ authenticated: !!session, username: session?.username });
  })
);

// ---------- Categories ----------
app.get(
  "/api/categories",
  asyncHandler(async (_req, res) => res.json(await listCategories()))
);
app.post(
  "/api/categories",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name } = req.body;
    const slug =
      req.body.slug ||
      String(name).trim().replace(/\s+/g, "-").toLowerCase();
    res.status(201).json(await createCategory(name, slug));
  })
);
app.put(
  "/api/categories/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const updated = await updateCategory(req.params.id, {
      name: req.body.name,
      slug: req.body.slug,
    });
    if (!updated) {
      res.status(404).json({ error: "غير موجود" });
      return;
    }
    res.json(updated);
  })
);
app.delete(
  "/api/categories/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    await deleteCategory(req.params.id);
    res.json({ ok: true });
  })
);

// ---------- Products ----------
app.get(
  "/api/products",
  asyncHandler(async (_req, res) => res.json(await listProducts()))
);
app.get(
  "/api/products/:id",
  asyncHandler(async (req, res) => {
    const product = await getProduct(req.params.id);
    if (!product) {
      res.status(404).json({ error: "غير موجود" });
      return;
    }
    res.json(product);
  })
);
app.post(
  "/api/products",
  requireAuth,
  asyncHandler(async (req, res) => {
    const b = req.body;
    const product = await createProduct({
      name: b.name,
      description: b.description,
      price: Number(b.price),
      weight: Number(b.weight),
      categoryId: b.categoryId,
      colors: b.colors || [],
      imageKey: b.imageKey || "chair",
      images: b.images || [],
      videoUrl: b.videoUrl || "",
    });
    res.status(201).json(product);
  })
);
app.put(
  "/api/products/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const b = req.body;
    const updated = await updateProduct(req.params.id, {
      name: b.name,
      description: b.description,
      price: b.price !== undefined ? Number(b.price) : undefined,
      weight: b.weight !== undefined ? Number(b.weight) : undefined,
      categoryId: b.categoryId,
      colors: b.colors,
      imageKey: b.imageKey,
      images: b.images,
      videoUrl: b.videoUrl,
    });
    if (!updated) {
      res.status(404).json({ error: "غير موجود" });
      return;
    }
    res.json(updated);
  })
);
app.delete(
  "/api/products/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    await deleteProduct(req.params.id);
    res.json({ ok: true });
  })
);

// ---------- Orders ----------
app.get(
  "/api/orders",
  requireAuth,
  asyncHandler(async (_req, res) => res.json(await listOrders()))
);
app.post(
  "/api/orders",
  asyncHandler(async (req, res) => {
    const body = req.body;
    const product = await getProduct(body.productId);
    if (!product) {
      res.status(404).json({ error: "المنتج غير موجود" });
      return;
    }
    const wilaya = getWilayaByCode(body.wilayaCode);
    if (!wilaya) {
      res.status(400).json({ error: "ولاية غير صحيحة" });
      return;
    }
    const quantity = Math.max(1, Number(body.quantity) || 1);
    const totalWeight = product.weight * quantity;
    const pricePerKg = await getRateForWilaya(body.wilayaCode);
    const deliveryPrice = Math.round(totalWeight * pricePerKg);
    const total = product.price * quantity + deliveryPrice;

    const order = await createOrder({
      productId: product.id,
      productName: product.name,
      productImageKey: product.imageKey,
      color: body.color,
      quantity,
      unitPrice: product.price,
      unitWeight: product.weight,
      firstName: body.firstName,
      lastName: body.lastName,
      phone: body.phone,
      wilayaCode: wilaya.code,
      wilayaName: wilaya.name,
      baladiya: body.baladiya,
      deliveryPrice,
      total,
    });
    res.status(201).json(order);
  })
);
app.patch(
  "/api/orders/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const updated = await updateOrderStatus(req.params.id, req.body.status);
    if (!updated) {
      res.status(404).json({ error: "غير موجود" });
      return;
    }
    res.json(updated);
  })
);

// ---------- Delivery rates ----------
app.get(
  "/api/delivery-rates",
  asyncHandler(async (_req, res) => res.json(await listDeliveryRates()))
);
app.put(
  "/api/delivery-rates",
  requireAuth,
  asyncHandler(async (req, res) => {
    const rates = await setDeliveryRate(
      req.body.wilayaCode,
      Number(req.body.pricePerKg)
    );
    res.json(rates);
  })
);

// ---------- Baladiyat ----------
app.get(
  "/api/baladiyat",
  asyncHandler(async (_req, res) => res.json(await listCustomBaladiyat()))
);
app.post(
  "/api/baladiyat",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await addBaladiya(req.body.wilayaCode, req.body.name));
  })
);
app.delete(
  "/api/baladiyat",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json(await removeBaladiya(req.body.wilayaCode, req.body.name));
  })
);

// ---------- Settings ----------
app.get(
  "/api/settings",
  asyncHandler(async (_req, res) => {
    const settings = await getSettings();
    const { adminPasswordHash, ...safe } = settings;
    res.json(safe);
  })
);
app.put(
  "/api/settings",
  requireAuth,
  asyncHandler(async (req, res) => {
    const b = req.body;
    const patch: Record<string, unknown> = {
      siteName: b.siteName,
      tagline: b.tagline,
      heroVideoUrl: b.heroVideoUrl,
      phone: b.phone,
      address: b.address,
      facebook: b.facebook,
      instagram: b.instagram,
      tiktok: b.tiktok,
      whatsapp: b.whatsapp,
      adminUser: b.adminUser,
    };
    if (b.newPassword) {
      patch.adminPasswordHash = hashPassword(b.newPassword);
    }
    const settings = await updateSettings(patch);
    const { adminPasswordHash, ...safe } = settings;
    res.json(safe);
  })
);

// ---------- Stats ----------
app.get(
  "/api/stats",
  requireAuth,
  asyncHandler(async (_req, res) => res.json(await getStats()))
);

// ---------- معالج الأخطاء ----------
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "خطأ في الخادم" });
});

export default app;
