// Biểu tượng tròn (SVG) dùng cho các nút liên hệ và mạng xã hội.
const tron = (mau: string, ruot: string) => `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="${mau}"/>${ruot}</svg>`;

export const IC = {
  goi: tron('#1fc404', '<path d="M16.5 11.5l4 .8 2.2 7-3 2.6c1.6 3.3 3.9 5.7 7.2 7.3l2.7-3 6.9 2.3.8 4c-.5 2.1-2.5 3.7-4.7 3.5C21.9 36.4 12 26.5 13 16.2c.2-2.2 1.4-4 3.5-4.7z" fill="#fff"/>'),
  zalo: tron('#0068ff', '<text x="24" y="29" font-family="Arial,sans-serif" font-weight="700" font-size="14" fill="#fff" text-anchor="middle">Zalo</text>'),
  mess: tron('#0a7cff', '<path d="M24 11c-7.3 0-13 5.3-13 12.5 0 3.8 1.6 7 4.2 9.2V37l3.9-2.1c1.5.4 3.1.6 4.9.6 7.3 0 13-5.3 13-12.5S31.3 11 24 11z" fill="#fff"/><path d="M15.5 27.3l4.7-7.4 4.5 3.4 5.3-3.4-4.7 7.4-4.5-3.4z" fill="#0a7cff"/>'),
  map: tron('#e03c17', '<path d="M24 9a12 12 0 0 0-12 12c0 8 12 19 12 19s12-11 12-19A12 12 0 0 0 24 9z" fill="#fff"/><circle cx="24" cy="21" r="5" fill="#e03c17"/>'),
  fb: tron('#1877f2', '<path d="M26.5 38V25.5h4.2l.6-4.9h-4.8v-3.1c0-1.4.4-2.4 2.4-2.4h2.6v-4.3c-.4-.1-2-.2-3.8-.2-3.7 0-6.3 2.3-6.3 6.5v3.5h-4.2v4.9h4.2V38z" fill="#fff"/>'),
  ig: tron('#d62976', '<rect x="13" y="13" width="22" height="22" rx="6.5" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="24" cy="24" r="5.2" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="30.3" cy="17.7" r="1.6" fill="#fff"/>'),
  th: tron('#111', '<text x="24" y="31.5" font-family="Arial,sans-serif" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">@</text>'),
  tt: tron('#111', '<path d="M30.5 12h-4.4v16.7c0 2.1-1.7 3.7-3.7 3.7s-3.7-1.7-3.7-3.7 1.6-3.7 3.6-3.7c.4 0 .8.1 1.2.2v-4.5c-.4-.1-.8-.1-1.2-.1-4.5 0-8.1 3.6-8.1 8.1s3.6 8.1 8.1 8.1 8.1-3.6 8.1-8.1v-8.5c1.7 1.2 3.7 1.9 5.9 1.9v-4.4c-3.2 0-5.8-2.5-5.8-5.7z" fill="#fff"/>'),
  yt: tron('#ff0000', '<path d="M20.5 18.2v11.6l9.8-5.8z" fill="#fff"/>'),
};

// Biểu tượng trơn (không nền tròn) cho thanh Gọi/Zalo/Nhắn tin dưới cùng trên điện thoại.
export const GL = {
  goi: '<svg viewBox="11 10 28 28" aria-hidden="true"><path d="M16.5 11.5l4 .8 2.2 7-3 2.6c1.6 3.3 3.9 5.7 7.2 7.3l2.7-3 6.9 2.3.8 4c-.5 2.1-2.5 3.7-4.7 3.5C21.9 36.4 12 26.5 13 16.2c.2-2.2 1.4-4 3.5-4.7z" fill="#fff"/></svg>',
  zalo: '<svg viewBox="0 0 30 25" aria-hidden="true"><path d="M7 1h16a6 6 0 0 1 6 6v7a6 6 0 0 1-6 6H11.5L5 24.2V19.6A6 6 0 0 1 1 14V7a6 6 0 0 1 6-6z" fill="#fff"/><text x="15" y="14.2" font-family="Public Sans,Arial,sans-serif" font-weight="800" font-size="9.6" fill="#0068ff" text-anchor="middle">Zalo</text></svg>',
  mess: '<svg viewBox="10 10 28 28" aria-hidden="true"><path d="M24 11c-7.3 0-13 5.3-13 12.5 0 3.8 1.6 7 4.2 9.2V37l3.9-2.1c1.5.4 3.1.6 4.9.6 7.3 0 13-5.3 13-12.5S31.3 11 24 11z" fill="#fff"/><path d="M15.5 27.3l4.7-7.4 4.5 3.4 5.3-3.4-4.7 7.4-4.5-3.4z" fill="#0a7cff"/></svg>',
};
