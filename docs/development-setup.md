# Skillenv Development Setup

## 1. Add Your Google Pay Scanner Image
Drop your actual Google Pay QR scanner image at:
```text
apps/web/public/images/gpay-qr.png
```
And configure your UPI ID and merchant name in `service/api/.env`:
```env
GPAY_UPI_ID=yourname@okaxis
GPAY_MERCHANT_NAME=Skillenv
GPAY_QR_IMAGE_URL=/images/gpay-qr.png
```

## 2. Optional Environment Variables
**Backend (`service/api/.env`):**
```env
DB_URL=jdbc:postgresql://localhost:5432/skillenv_db
DB_USERNAME=postgres
DB_PASSWORD=YOUR_PASSWORD
DB_POOL_MAX=40
DB_POOL_MIN_IDLE=10
JWT_SECRET=change-this-to-a-long-random-secret-min-32-chars
GOOGLE_CLIENT_ID=
GOOGLE_ALLOW_DEV_FALLBACK=true
GITHUB_API_TOKEN=
GITHUB_MIN_PASS_SCORE=40
```

**Frontend (`apps/web/.env.local`):**
```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_GPAY_QR_URL=/images/gpay-qr.png
```

## 3. Promote an Admin User
Register a normal user account first, then run in PostgreSQL:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-admin-email@example.com';
```
Sign out and sign back in to access **`/admin`**.

## 4. Run Locally
```powershell
# Backend
cd service\api
.\mvnw.cmd spring-boot:run

# Frontend
cd apps\web
npm run dev
```

## 5. Production Scaling Checklist
- Replace `ConcurrentMapCacheManager` with **Redis** for multi-node API deployments.
- Put **PgBouncer** in front of PostgreSQL when running multiple backend replicas for 50k+ concurrent users.
- Set `GOOGLE_CLIENT_ID` and `GOOGLE_ALLOW_DEV_FALLBACK=false`.
- Replace temporary Google Pay QR manual verification with Razorpay / Cashfree / Stripe webhooks when ready.
- Set a strong `JWT_SECRET` and remove `resetTokenPreview` from forgot-password responses once SMTP email is connected.
