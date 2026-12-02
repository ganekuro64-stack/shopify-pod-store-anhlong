# LOOM & INK — Shopify OS 2.0 POD Apparel Store & Publisher Kit

Dự án Shopify độc lập cho store **Print-on-Demand (POD)** bán áo Graphic Tees, Heavyweight Hoodies, Sweatshirts và 3D Embroidery — thiết kế lấy cảm hứng chuyển đổi từ `petloverscustom.com`, tối ưu GitHub và upload trực tiếp lên Shopify Admin.

## Cấu trúc dự án

```text
shopify-store-new/
├─ .env                     # Credential riêng của store này (KHÔNG commit — đã có trong .gitignore)
├─ .env.example             # Mẫu cấu hình .env
├─ .gitignore
├─ shopify-publish.mjs      # Script test auth & đăng sản phẩm lên Shopify (Node 18+)
├─ shopify-pod-theme.zip    # Gói Theme Shopify OS 2.0 đóng gói sẵn để upload lên Shopify Admin
├─ theme/                   # Mã nguồn Theme Shopify OS 2.0 (chỉnh sửa & quản lý bằng Git)
│  ├─ assets/               # theme.css, theme.js
│  ├─ config/               # settings_schema.json, settings_data.json
│  ├─ layout/               # theme.liquid
│  ├─ locales/              # en.default.json
│  ├─ sections/             # 17 sections (Homepage, PDP, Collection, Cart Drawer, Footer...)
│  ├─ snippets/             # product-card, size-guide-modal, brand-logo, icon
│  └─ templates/            # index, product, collection, cart, search, page, 404, list-collections
├─ preview/                 # Bản xem trước HTML tương tác chạy local (dùng chung CSS/JS với theme/)
│  ├─ index.html            # Trang chủ đầy đủ
│  ├─ product.html          # Trang chi tiết sản phẩm POD (swatch, size guide, delivery estimator...)
│  └─ assets/               # Ảnh mockup áo POD mẫu để test giao diện
└─ catalog/                 # Dữ liệu sản phẩm dùng cho shopify-publish.mjs
```

## 1. Xem trước giao diện local (HTML Preview)

Mở trực tiếp [preview/index.html](preview/index.html) hoặc chạy server local:

```powershell
npx serve .
# Truy cập http://localhost:3000/preview/index.html
# và http://localhost:3000/preview/product.html
```

## 2. Upload Theme lên Shopify (`s1yaiz-1w.myshopify.com`)

1. Vào **Shopify Admin → Online Store → Themes → Add theme → Upload zip file**.
2. Chọn file `shopify-pod-theme.zip`.
3. Bấm **Customize** để chọn ảnh Hero, gán Collection cho Best Sellers / 3D Embroidered / Graphic Tees, chỉnh ngưỡng Free Shipping, mã giảm giá và màu sắc.

Sau khi chỉnh sửa code trong thư mục `theme/`, đóng gói lại `.zip` bằng:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/package-theme.ps1
```

## 3. Kết nối API & Đăng sản phẩm

```powershell
node shopify-publish.mjs --test-auth
node shopify-publish.mjs --all --dry-run
node shopify-publish.mjs --all
```
