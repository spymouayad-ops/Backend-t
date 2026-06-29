export type ProductColor = {
  name: string;
  hex: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  weight: number; // بالكيلوغرام - يستخدم لحساب سعر التوصيل
  categoryId: string;
  colors: ProductColor[];
  imageKey: string; // الرسمة التوضيحية الافتراضية (تُستخدم إذا لم تُرفع صور حقيقية)
  images: string[]; // صور حقيقية (Data URI) يرفعها الأدمن، واحدة أو أكثر
  videoUrl: string; // رابط فيديو خارجي أو فيديو مرفوع (Data URI)
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type OrderStatus = "pending" | "confirmed" | "deleted";

export type Order = {
  id: string;
  productId: string;
  productName: string;
  productImageKey: string;
  color: string;
  quantity: number;
  unitPrice: number;
  unitWeight: number;
  firstName: string;
  lastName: string;
  phone: string;
  wilayaCode: string;
  wilayaName: string;
  baladiya: string;
  deliveryPrice: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
};

export type DeliveryRate = {
  wilayaCode: string;
  pricePerKg: number;
};

export type Settings = {
  siteName: string;
  tagline: string;
  heroVideoUrl: string;
  phone: string;
  address: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  whatsapp: string;
  adminUser: string;
  adminPasswordHash: string;
};

export type StoreData = {
  categories: Category[];
  products: Product[];
  orders: Order[];
  deliveryRates: DeliveryRate[];
  customBaladiyat: Record<string, string[]>; // ولاية -> بلديات إضافية أضافها الأدمن
  settings: Settings;
};
