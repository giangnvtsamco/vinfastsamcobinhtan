# Website VinFast SAMCO

https://vinfastsamcobinhtan.com · Astro (trang tĩnh) trên GitHub Pages → Apps Script (API) → Google Sheet.

## Chạy thử trên máy
```
npm install
npm run dev      # xem ở http://localhost:4321
npm run build    # dựng ra thư mục dist/
```

## Cấu trúc
- `src/cauhinh.ts`: link Apps Script, mã Meta Pixel, link các kênh. Không để khóa bí mật ở đây (repo công khai).
- `src/du-lieu/mac-dinh.json`: dữ liệu dự phòng khi không gọi được Sheet (xe, phiên bản, màu, gói vay, chính sách).
- `src/lib/`: đọc dữ liệu (`du-lieu.ts`), hàm tính giá và trả góp dùng chung (`tinh.ts`), dữ liệu cho Google (`seo.ts`).
- `src/pages/`: các trang. `[duong].astro` tạo trang riêng cho từng xe.
- `src/scripts/`: phần chạy trên trình duyệt (màu xe, xoay 360, trả góp, biểu mẫu).
- `public/assets/`: logo, ảnh xe (`xe/<bộ ảnh>/<màu>.webp`), ảnh xoay 360, ảnh chia sẻ (`og/`).
- `.github/workflows/dang-web.yml`: tự dựng và đăng web khi đẩy code lên main và mỗi giờ (lấy giá mới từ Sheet).

## Phiên bản
- v2.0 (10/12/2026): làm mới toàn bộ bằng Astro, giữ ngôn ngữ thiết kế của bản cũ. Mỗi trang có sẵn nội dung cho Google; biểu mẫu báo giá, trả góp, lái thử đặt ngay trong trang xe; ghi nguồn khách (utm, fbclid); chỗ gắn Meta Pixel.
