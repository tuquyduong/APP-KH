// Video YouTube (KH-VIDEO-1 gộp vào KH-ND-2; quyết định chủ quán 04.12 18:35): link chủ quán dán ở /admin → mã 11 ký tự → ảnh bìa + link nhúng
// youtube-nocookie (YouTube chỉ ghi nhận khi khách bấm phát), playsinline, rel=0. KH-ND-2b: phát trong lớp phủ toàn màn như demo (openVideo / openGuide). Hàm thuần.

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

/** Link nhúng — CHỈ dựng sau khi khách bấm (autoplay=1&mute=1: phát ngay sau cú bấm đó, như demo). `lap` = video món (demo openVideo: loop + playlist); video hướng dẫn không lặp. */
export const linkNhung = (ma, lap = false) => `https://www.youtube-nocookie.com/embed/${ma}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1${lap ? `&loop=1&playlist=${ma}` : ''}`;
