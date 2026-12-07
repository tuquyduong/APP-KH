// Đọc to chữ bằng giọng của máy (Web Speech) — chép cách làm của demo sayDesc (thiet_ke/app_kh_demo.html dòng 4439–4445): giọng tiếng Việt nếu máy có, tốc độ 0,95,
// bấm lần nữa khi đang đọc = dừng. Máy không có speechSynthesis → coDocTo() false, App ẩn nút (thay câu báo "Máy này chưa hỗ trợ đọc" của demo — ít chữ, ít thao tác).
const may = () => (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null);

export const coDocTo = () => !!may();

export function docTo(chu) {
  const ss = may();
  if (!ss || !chu) return;
  if (ss.speaking) { ss.cancel(); return; }
  const u = new window.SpeechSynthesisUtterance(chu);
  const vi = (ss.getVoices() || []).find((v) => /^vi/i.test(v.lang));
  if (vi) u.voice = vi;
  u.lang = 'vi-VN';
  u.rate = 0.95;
  ss.speak(u);
}
