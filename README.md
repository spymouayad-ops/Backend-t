# Furniture Store — Backend (API)

Express + TypeScript API منشور على Vercel، يخدم كل بيانات المتجر (منتجات، فئات،
طلبات، إعدادات، أسعار التوصيل) عبر Upstash Redis كقاعدة بيانات مشتركة.

## التشغيل محليًا
```
npm install
cp .env.example .env   # عبّئ القيم
npm run dev            # على http://localhost:4000
```

## النشر على Vercel
1. ارفع مجلد `backend` كمستودع GitHub مستقل (أو كمجلد فرعي مع تحديد Root Directory).
2. على vercel.com: New Project → اختر المستودع → في "Root Directory" اختر `backend`
   إن كان داخل مستودع يحتوي أيضًا `frontend`.
3. أضف متغيرات البيئة (Settings → Environment Variables):
   - `SESSION_SECRET`
   - `FRONTEND_ORIGIN` — رابط موقعك على Netlify (مثال: `https://furniture-store.netlify.app`)
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
4. Deploy. ستحصل على رابط مثل: `https://furniture-store-backend.vercel.app`
5. ضع هذا الرابط في الفرونت إند كمتغير `NEXT_PUBLIC_API_URL`.

## ملاحظة عن تسجيل دخول الأدمن عبر النطاقات
بما أن الفرونت إند (Netlify) والباك إند (Vercel) على نطاقين مختلفين، الكوكي الخاصة
بجلسة الأدمن تُرسَل بخاصية `SameSite=None; Secure`، وهذا يتطلب أن يكون كل من
الباك إند والفرونت إند يعملان عبر HTTPS (وهو الحال تلقائيًا في الإنتاج على كل من
Vercel و Netlify). تأكد أيضًا أن `FRONTEND_ORIGIN` مطابق تمامًا لرابط موقعك (بدون
شَرطة `/` في النهاية) ليعمل CORS بشكل صحيح.
