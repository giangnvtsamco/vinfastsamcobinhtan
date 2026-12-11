// Cấu hình chung của website. Không để mật khẩu, token hay khóa bí mật ở đây: repo công khai.

// Link /exec của Apps Script (nhận đăng ký, cấp dữ liệu từ Sheet lúc dựng web). Để trống thì web dùng src/du-lieu/mac-dinh.json.
export const API_URL = 'https://script.google.com/macros/s/AKfycbwEjvyIGZpGQRw7ZyWF8eTSmEbof_sTXyRTz760z_R-RgvSMAxjAcr8ibfEt3WAuRs/exec';

// Mã Meta Pixel (Trình quản lý sự kiện). Để trống là không gắn Pixel.
export const PIXEL_ID = '1815515049558958';

export const TEN = 'VinFast SAMCO';
export const MIEN = 'https://vinfastsamcobinhtan.com';

// Các kênh của đại lý. Đổi link ở đây là mọi nút đổi theo.
export const KENH = {
  fb: 'https://www.facebook.com/profile.php?id=61584839976958',
  mess: 'https://m.me/888801157651903',
  ig: 'https://www.instagram.com/vinfastsamco',
  th: 'https://www.threads.com/@vinfastsamco',
  tt: 'https://www.tiktok.com/@vinfastsamco',
  yt: 'https://www.youtube.com/@vinfastsamcovietnam',
};
