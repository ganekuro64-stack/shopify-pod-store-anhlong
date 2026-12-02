# LOOM & INK — Shopify OS 2.0 POD Apparel Theme & Publisher Kit

Shopify Online Store 2.0 Theme cho store **Print-on-Demand (POD)** bán áo Graphic Tees, Heavyweight Hoodies, Sweatshirts và 3D Embroidery — đặt chuẩn cấu trúc Shopify ngay tại thư mục gốc để hỗ trợ **Connect from GitHub** trực tiếp trên Shopify Admin.

## Cấu trúc thư mục

```text
shopify-pod-store-anhlong/
├─ assets/                  # theme.css, theme.js
├─ config/                  # settings_schema.json, settings_data.json
├─ layout/                  # theme.liquid, password.liquid
├─ locales/                 # en.default.json
├─ sections/                # 17 Shopify OS 2.0 sections
├─ snippets/                # product-card, size-guide-modal, brand-logo, icon
├─ templates/               # index, product, collection, cart, search, page, 404, list-collections
├─ preview/                 # Bản HTML Preview chạy local kèm ảnh mockup POD mẫu
├─ catalog/                 # Thư mục sản phẩm dùng cho shopify-publish.mjs
├─ scripts/package-theme.ps1
├─ shopify-publish.mjs      # Script kết nối API & đăng sản phẩm (Node 18+)
└─ .shopifyignore           # Giữ Shopify GitHub sync chỉ đồng bộ 7 thư mục theme chuẩn
```

## 1. Kết nối trực tiếp Shopify Admin (Connect from GitHub)

1. Vào **Shopify Admin → Online Store → Themes → Add theme → Connect from GitHub**.
2. Chọn repo `ganekuro64-stack/shopify-pod-store-anhlong` và branch **`main`**.
3. Bấm **Customize** để chọn ảnh Hero, gán Collection, chỉnh ngưỡng Free Shipping, mã giảm giá và màu sắc.

## 2. Xem trước giao diện local (HTML Preview)

Mở trực tiếp `preview/index.html` và `preview/product.html` trên trình duyệt.

## 3. Đóng gói lại file ZIP (nếu muốn Upload zip thủ công)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/package-theme.ps1
```
