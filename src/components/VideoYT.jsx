import { useState } from 'react';
import { maYouTube, anhBia, linkNhung } from '../youTube.js';
import { nd, ndDau } from '../noiDung/nd.js';
import '../giaoDien/video.css';

/**
 * Khung video YouTube 16:9 (KH-ND-2, quyết định 04.12 18:35): ảnh bìa + nút ▶; khách BẤM mới gắn iframe youtube-nocookie (trước đó không tải trình phát).
 * Link sai dạng → không vẽ gì. `phat` = khách đã bấm ở chỗ khác (dòng trong bảng video hướng dẫn) → vào thẳng trình phát. `khoa` = khoá nội dung của link.
 */
export default function VideoYT({ link, ten, khoa, phat = false }) {
  const ma = maYouTube(link);
  const [bam, datBam] = useState(phat);
  if (!ma) return null;
  return (
    <div className="yt-khung" {...ndDau(khoa)}>
      {bam
        ? <iframe src={linkNhung(ma)} title={ten} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : (
          <button type="button" aria-label={nd('video.xem', { ten })} onClick={() => datBam(true)}>
            <img src={anhBia(ma)} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
            <i aria-hidden="true">▶</i>
          </button>
        )}
    </div>
  );
}
