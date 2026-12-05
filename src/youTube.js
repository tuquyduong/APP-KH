// Video YouTube (KH-VIDEO-1 gộp vào KH-ND-2; quyết định chủ quán 04.12 18:35): link chủ quán dán ở /admin → mã 11 ký tự → ảnh bìa + link nhúng
// youtube-nocookie (YouTube chỉ ghi nhận khi khách bấm phát), playsinline (không bung toàn màn trên iPhone), rel=0. Hàm thuần.

// watch?v= (kể cả có tham số trước v), youtu.be/, shorts/, live/, embed/ — tên miền youtube.com (www. / m. / music.) hoặc youtu.be (www.), không phân biệt hoa thường;
// KHÔNG nhận tên miền khác.
const DANG = /^(?:https?:\/\/)?(?:(?:www\.|m\.|music\.)?youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|live\/|embed\/)|(?:www\.)?youtu\.be\/)([\w-]{11})(?![\w-])/i;

/** Mã video 11 ký tự từ link; sai dạng → "" (không vẽ). */
export function maYouTube(link) {
  const m = typeof link === 'string' ? DANG.exec(link.trim()) : null;
  return m ? m[1] : '';
}

/** Ảnh bìa của video. */
export const anhBia = (ma) => `https://i.ytimg.com/vi/${ma}/hqdefault.jpg`;

/** Link nhúng — CHỈ dựng sau khi khách bấm (autoplay=1 là "phát ngay sau cú bấm đó"). */
export const linkNhung = (ma) => `https://www.youtube-nocookie.com/embed/${ma}?playsinline=1&rel=0&modestbranding=1&autoplay=1`;
