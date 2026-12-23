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
- `src/du-lieu/thong-so.json`: thông số chính từng xe theo vinfastauto.com (ít đổi nên để trong mã, không để trên Sheet).
- `src/lib/`: đọc dữ liệu (`du-lieu.ts`), hàm tính giá và trả góp dùng chung (`tinh.ts`), dữ liệu cho Google (`seo.ts`).
- `src/pages/`: các trang. `[duong].astro` tạo trang riêng cho từng xe.
- `src/scripts/`: phần chạy trên trình duyệt (màu xe, xoay 360, trả góp, lăn bánh, biểu mẫu, menu, hộp báo giá).
- `public/assets/khach/`: ảnh khách nhận xe (đã che biển số, mặt trẻ em); `showroom.webp`: mặt tiền showroom.
- `public/assets/`: logo, ảnh xe (`xe/<bộ ảnh>/<màu>.webp` 1200 px và `<màu>-600.webp` cho điện thoại), ảnh xoay 360, ảnh chia sẻ (`og/`).
- `.github/workflows/dang-web.yml`: tự dựng và đăng web khi đẩy code lên main và mỗi giờ (lấy giá mới từ Sheet).

## Phiên bản
- v3.0 (23/12/2026): đổi giao diện sang kiểu trang đại lý, tông xanh dương, theo yêu cầu chị Liên. Đầu trang có tên đại lý, địa chỉ, hotline; menu 8 mục, mục Xe VinFast xổ ảnh từng xe; trang chủ có băng chuyển, 3 ô Trả góp / Lăn bánh / Lái thử, lưới xe kèm giá và trả trước, vì sao chọn, ảnh khách nhận xe, tin tức, biểu mẫu. Thêm trang gioi-thieu, bang-gia, tinh-phi-lan-banh, tra-gop, dang-ky-lai-thu. Hộp Báo giá nhanh tự mở một lần mỗi phiên sau 30 giây (src/scripts/chung.ts). Mặc định nền sáng; nút Sáng/Tối chuyển xuống chân trang.
- Apps Script 2.1.1 (11/12/2026): menu Website > "Cập nhật web ngay" gọi GitHub dựng lại web ngay (lịch mỗi giờ của GitHub chạy thất thường); mã GitHub lưu trong Thuộc tính tập lệnh (GITHUB_TOKEN), chỉ có quyền Actions của repo này. Gắn tên miền vinfastsamcobinhtan.com.
- v2.3 (11/12/2026): đầu trang đứng yên khi cuộn (nền mờ, viền khi đã cuộn); chuyển trang mượt bằng View Transitions của trình duyệt (đầu trang và nút liên hệ đứng yên, nội dung mờ dần); menu tải trước trang; xe không còn nháy khi mở trang. Biểu tượng liên hệ, mạng xã hội dùng logo gốc (Simple Icons, CC0). GitHub Actions tách bước dựng và đăng.
- v2.2 (10/12/2026): nối Apps Script thật (biểu mẫu gửi về Sheet, giá lấy từ Sheet mỗi giờ); cả web dùng một phông Public Sans; favicon bo góc.
- v2.1 (10/12/2026): trang chủ có xe nổi bật (đổi ở _CauHinh); giá lăn bánh đủ khoản theo dự toán VinFast, chọn 34 tỉnh thành; thông số chính từng phiên bản (src/du-lieu/thong-so.json, theo vinfastauto.com); so sánh tiền xăng với xe điện sạc miễn phí; phông chữ lưu trên web, ảnh xe bản 600 px cho điện thoại. Apps Script 2.1.0: thêm cột XE "Phí đăng kiểm" và các khóa phí, giá xăng dầu trong _CauHinh.
- v2.0 (10/12/2026): làm mới toàn bộ bằng Astro, giữ ngôn ngữ thiết kế của bản cũ. Mỗi trang có sẵn nội dung cho Google; biểu mẫu báo giá, trả góp, lái thử đặt ngay trong trang xe; ghi nguồn khách (utm, fbclid); chỗ gắn Meta Pixel.
