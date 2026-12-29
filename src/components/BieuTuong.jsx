// Bộ biểu tượng của demo: các <symbol> SVG nằm trong index.html (chép từ demo, chỉ giữ cái app dùng).
//   Ico = nét đơn (i-…), Med = huy hiệu tròn (m-…), En = men / tranh tròn (p-…). Không vẽ biểu tượng mới.
const bien = (lop, ten) => `#${lop}-${ten}`;

// Biểu tượng nét đơn của demo chưa có trong bộ <symbol> của index.html (chép nguyên <symbol> của demo), dùng qua IcoVe.
const ICO_NHUNG = {
  // 3 biểu tượng nhu cầu vẽ thêm (KH-NHU-CAU-2): cùng nét / lớp tq-* như need-* của demo
  'need-leaf': (
    <>
      <path className="tq-d" d="M5 19c0-8 4.8-13.4 14-14 .4 9.2-5 14.6-13 14z" /><path className="tq-s" d="M5 19c0-8 4.8-13.4 14-14 .4 9.2-5 14.6-13 14z" /><path className="tq-g" d="M5.4 18.6c3.4-4 6.6-7 10-9.6" />
    </>
  ),
  'need-heart': (
    <>
      <path className="tq-d" d="M12 19.4C6.4 15.6 4.4 12.6 4.4 9.8A3.8 3.8 0 0112 8.2a3.8 3.8 0 017.6 1.6c0 2.8-2 5.8-7.6 9.6z" /><path className="tq-s" d="M12 19.4C6.4 15.6 4.4 12.6 4.4 9.8A3.8 3.8 0 0112 8.2a3.8 3.8 0 017.6 1.6c0 2.8-2 5.8-7.6 9.6z" /><path className="tq-g" d="M17.6 3.8v3M16.1 5.3h3" />
    </>
  ),
  'need-tea': (
    <>
      <path className="tq-d" d="M5 10.4h11v3.2a5.5 5.5 0 01-5.5 5.5A5.5 5.5 0 015 13.6z" /><path className="tq-s" d="M5 10.4h11v3.2a5.5 5.5 0 01-5.5 5.5A5.5 5.5 0 015 13.6z" /><path className="tq-s" d="M16 11.4h1.2a2.2 2.2 0 010 4.4H15.4" /><path className="tq-g" d="M8.2 4.6c-.8 1 .8 1.8 0 2.8M11.8 4.6c-.8 1 .8 1.8 0 2.8" />
    </>
  ),
  wallet: (
    <>
      <path className="tq-d" d="M4 8.6A2.6 2.6 0 016.6 6H18a2 2 0 012 2v9.2a2.6 2.6 0 01-2.6 2.6H6.6A2.6 2.6 0 014 17.2z" /><path className="tq-s" d="M4 8.6A2.6 2.6 0 016.6 6H18a2 2 0 012 2v9.2a2.6 2.6 0 01-2.6 2.6H6.6A2.6 2.6 0 014 17.2z" /><path className="tq-s" d="M4 9.4h13.4" /><rect className="tq-s" x="14.4" y="12.6" width="5.6" height="3.6" rx="1.3" /><circle className="tq-f" cx="16.5" cy="14.4" r="0.7" />
    </>
  ),
  bolt: (
    <>
      <path className="tq-d" d="M13.2 3.4 5.4 13.2h5.6l-1 7.4 8.6-10.4h-5.6z" /><path className="tq-s" d="M13.2 3.4 5.4 13.2h5.6l-1 7.4 8.6-10.4h-5.6z" />
    </>
  ),
  clock: (
    <>
      <circle className="tq-d" cx="12" cy="12" r="8.6" /><circle className="tq-s" cx="12" cy="12" r="8.6" /><path className="tq-s" d="M12 7.6V12l3 2" />
    </>
  ),
  crown: (
    <>
      <path className="tq-d" d="M4 17.6 5.4 8.4l4.6 4.2L12 6l2 6.6 4.6-4.2L20 17.6z" /><path className="tq-s" d="M4 17.6 5.4 8.4l4.6 4.2L12 6l2 6.6 4.6-4.2L20 17.6z" /><path className="tq-g" d="M4.6 20.2h14.8" />
    </>
  ),
  sparkle: (
    <>
      <path className="tq-d" d="M11 3.6l1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7z" /><path className="tq-s" d="M11 3.6l1.7 5 5 1.7-5 1.7-1.7 5-1.7-5-5-1.7 5-1.7z" /><path className="tq-g" d="M18.4 15.4v3.6M16.6 17.2h3.6" />
    </>
  ),
  invite: (
    <>
      <circle className="tq-d" cx="9.6" cy="8.6" r="3.4" /><circle className="tq-s" cx="9.6" cy="8.6" r="3.4" /><path className="tq-s" d="M3.4 19.8c.5-3.4 3-5.3 6.2-5.3s5.7 1.9 6.2 5.3" /><path className="tq-g" d="M18.6 7.6v5M16.1 10.1h5" />
    </>
  ),
  help: (
    <>
      <circle className="tq-d" cx="12" cy="12" r="8.6" /><circle className="tq-s" cx="12" cy="12" r="8.6" /><path className="tq-s" d="M9.6 9.6a2.5 2.5 0 114 1.9c-.9.7-1.6 1.1-1.6 2.3" /><circle className="tq-f" cx="12" cy="16.8" r="0.95" />
    </>
  ),
  // ⓘ (KH-KHONG-THUOC, chủ quán 11.12): demo không có i-info → ghép từ phần có sẵn của demo: vòng tròn của i-help, vạch + chấm của i-warning (lật lên trên)
  info: (
    <>
      <circle className="tq-d" cx="12" cy="12" r="8.6" /><circle className="tq-s" cx="12" cy="12" r="8.6" /><path className="tq-s" d="M12 10.6v5.4" /><circle className="tq-f" cx="12" cy="7.6" r="0.95" />
    </>
  ),
};

export function Ico({ ten, s = 18, lop = '' }) {
  if (ICO_NHUNG[ten]) return <IcoVe ten={ten} s={s} lop={lop} />; // biểu tượng vẽ thẳng (chưa có trong bộ <symbol> của index.html)
  return <svg className={`ico ${lop}`} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><use href={bien('i', ten)} /></svg>;
}

/** Biểu tượng nét đơn vẽ thẳng (không qua sprite): chỉ những cái trong ICO_NHUNG. */
export function IcoVe({ ten, s = 18, lop = '' }) {
  return <svg className={`ico ${lop}`} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">{ICO_NHUNG[ten]}</svg>;
}

// Huy hiệu tròn của demo chưa có trong bộ <symbol> của index.html (chép nguyên <symbol> của demo; gradient bgPc / gG / gGr / gPlum / mClip có sẵn ở index.html).
// Vành + nền sóng dùng chung của các huy hiệu vẽ thêm (KH-NHAC-3, chủ quán duyệt mẫu 28.12.2026) — cùng khuôn huy hiệu m-… của demo.
const VanhTron = ({ nen }) => <><circle cx="32" cy="32" r="30" fill={`url(#${nen})`} /><g clipPath="url(#mClip)"><path d="M0 45 C9 38 16 43 25 40 S45 34 64 43 V64 H0Z" fill="#fff" opacity=".34" /><path d="M0 52 C12 46 23 52 35 48 S54 44 64 50 V64 H0Z" fill="#fff" opacity=".5" /><ellipse cx="32" cy="52.6" rx="15" ry="2.4" fill="#7A2647" opacity=".13" /></g></>;
const VienTron = () => <><circle cx="32" cy="32" r="30" fill="none" stroke="url(#gGr)" strokeWidth="1.7" /><circle cx="32" cy="32" r="27.7" fill="none" stroke="url(#gGr)" strokeWidth=".55" opacity=".75" /><path d="M4.3 28v8M59.7 28v8" stroke="url(#gGr)" strokeWidth="1.1" strokeLinecap="round" /></>;
const MED_NHUNG = {
  // Tài khoản: mỗi mục một hình riêng — chuông của bạn, mật khẩu, lưu ra tệp, nhập từ tệp, mời bạn
  mic: <><VanhTron nen="bgPc" /><g clipPath="url(#mClip)"><rect x="26" y="15" width="12" height="21" rx="6" fill="url(#gPlum)" /><path d="M29.4 20.5v6" stroke="#fff" strokeWidth="1.6" opacity=".55" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M21.5 30a10.5 10.5 0 0021 0M32 40.5V47M26.5 47.5h11" stroke="#A47A2C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M17 21.5a9 9 0 000 9M47 21.5a9 9 0 010 9" stroke="#A47A2C" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g><VienTron /></>,
  khoa: <><VanhTron nen="bgPk" /><g clipPath="url(#mClip)"><path d="M25 30v-5.5a7 7 0 0114 0V30" stroke="#A47A2C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /><rect x="20" y="29" width="24" height="19" rx="5" fill="url(#gPlum)" /><circle cx="32" cy="37" r="2.6" fill="#F3D9A6" /><path d="M32 38.5v4.2" stroke="#F3D9A6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g><VienTron /></>,
  ra: <><VanhTron nen="bgLv" /><g clipPath="url(#mClip)"><path d="M17.5 37v7a4 4 0 004 4h21a4 4 0 004-4v-7h-7.5l-2 3.6h-10l-2-3.6z" fill="url(#gPlum)" /><path d="M32 34.5V17.5M25.5 23.5l6.5-6.5 6.5 6.5" stroke="#A47A2C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g><VienTron /></>,
  vao: <><VanhTron nen="bgMn" /><g clipPath="url(#mClip)"><path d="M17.5 37v7a4 4 0 004 4h21a4 4 0 004-4v-7h-7.5l-2 3.6h-10l-2-3.6z" fill="url(#gPlum)" /><path d="M32 16.5v17M25.5 27.5L32 34l6.5-6.5" stroke="#A47A2C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g><VienTron /></>,
  ban: <><VanhTron nen="bgMn" /><g clipPath="url(#mClip)"><circle cx="40" cy="26" r="5.4" fill="#C9A25A" /><path d="M31 45c0-7 3.6-11.5 9-11.5S49 38 49 45z" fill="#C9A25A" /><circle cx="26" cy="25" r="6.4" fill="url(#gPlum)" /><path d="M14.5 47c0-8 4.8-13 11.5-13s11.5 5 11.5 13z" fill="url(#gPlum)" /></g><VienTron /></>,
  bell: ( // demo m-bell — dòng "Thông báo" ở Tài khoản (KH-TB-WEB)
    <>
      <circle cx="32" cy="32" r="30" fill="url(#bgPc)" /><g clipPath="url(#mClip)"><path d="M0 45 C9 38 16 43 25 40 S45 34 64 43 V64 H0Z" fill="#fff" opacity=".34" /><path d="M0 52 C12 46 23 52 35 48 S54 44 64 50 V64 H0Z" fill="#fff" opacity=".5" />
      <ellipse cx="32" cy="52.6" rx="15" ry="2.4" fill="#7A2647" opacity=".13" /><path d="M32 18v4" stroke="url(#gG)" strokeWidth="2" strokeLinecap="round" /><circle cx="32" cy="17.6" r="2.2" fill="none" stroke="url(#gG)" strokeWidth="1.4" />
      <path d="M22.5 41c1.4-1.2 2.2-4.4 2.2-9.2 0-5.6 3-9.6 7.3-9.6s7.3 4 7.3 9.6c0 4.8.8 8 2.2 9.2z" fill="url(#gG)" /><rect x="20.8" y="40.6" width="22.4" height="3.4" rx="1.7" fill="#C9A25A" /><circle cx="32" cy="46.6" r="2.7" fill="url(#gPlum)" />
      <path d="M28 26c-1.6 2-2.2 5-2.2 8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".7" fill="none" /><path d="M46 25c1.8 2 2.2 4 2 6M17 25c-1.8 2-2.2 4-2 6" stroke="url(#gGr)" strokeWidth="1.1" strokeLinecap="round" fill="none" /></g>
      <circle cx="32" cy="32" r="30" fill="none" stroke="url(#gGr)" strokeWidth="1.7" /><circle cx="32" cy="32" r="27.7" fill="none" stroke="url(#gGr)" strokeWidth=".55" opacity=".75" /><path d="M4.3 28v8M59.7 28v8" stroke="url(#gGr)" strokeWidth="1.1" strokeLinecap="round" />
    </>
  ),
};

/** Huy hiệu tròn vẽ thẳng (không qua sprite): chỉ những cái trong MED_NHUNG. */
export function MedVe({ ten, s = 24, lop = '' }) {
  return <svg className={`med ${lop}`} width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">{MED_NHUNG[ten]}</svg>;
}

export function Med({ ten, s = 24, lop = '' }) {
  if (MED_NHUNG[ten]) return <MedVe ten={ten} s={s} lop={lop} />;
  return <svg className={`med ${lop}`} width={s} height={s} viewBox="0 0 64 64" aria-hidden="true"><use href={bien('m', ten)} /></svg>;
}

const DEN_LONG = 'M32 19C42 19 45 25 45 31C45 37 42 43 32 43C22 43 19 37 19 31C19 25 22 19 32 19Z';
const VIEN_LONG = { stroke: '#8F6A24', strokeWidth: '.45', strokeLinejoin: 'round' };

/** Đèn lồng của Giờ vàng (demo p-lantern) vẽ thẳng — bộ <symbol> ở index.html (ngoài phạm vi KH-UI-3a) chưa có; dùng chung gradient e-* đã có ở đó. */
export function DenLong({ s = 44, lop = '' }) {
  const dem = { fill: '#4A3210', opacity: '.42', transform: 'translate(.6 .9)' };
  const hop = (d) => <g><path d={d} {...dem} /><path d={d} fill="url(#e-ink)" {...VIEN_LONG} /></g>;
  return (
    <svg className={`en ${lop}`} width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="61" rx="17" ry="2.3" fill="#3A2210" opacity=".16" /><circle cx="32" cy="31" r="29" fill="url(#e-peach)" /><circle cx="32" cy="31" r="29" fill="url(#e-shade)" />
      <ellipse cx="22" cy="13" rx="13" ry="6.5" fill="url(#e-gloss)" transform="rotate(-26 22 13)" /><path d="M7.5 24A25 25 0 0 1 27 6.2" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity=".5" />
      {hop(DEN_LONG)}
      <path d="M32 19V43M26 20Q22 31 26 42M38 20Q42 31 38 42" fill="none" stroke="#7A5518" strokeWidth="1" strokeLinecap="round" opacity="0.85" />
      {hop('M27.5 16.5H36.5V19.5H27.5Z')}{hop('M27.5 43H36.5V46H27.5Z')}
      <g><path d="M32 46V52M29.5 52h5" fill="none" stroke="#4A3210" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...dem} /><path d="M32 46V52M29.5 52h5" fill="none" stroke="url(#e-ink)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></g>
      <path d="M51 13.5l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#F7DE98" opacity=".95" /><circle cx="12.5" cy="46" r="1.2" fill="#F7DE98" opacity=".8" />
      <circle cx="32" cy="31" r="29.3" fill="none" stroke="url(#e-rim)" strokeWidth="2.4" /><circle cx="32" cy="31" r="26.7" fill="none" stroke="url(#e-rim)" strokeWidth=".6" opacity=".7" />
    </svg>
  );
}

export function En({ ten, s = 44, lop = '' }) {
  return <svg className={`en ${lop}`} width={s} height={s} viewBox="0 0 64 64" aria-hidden="true"><use href={bien('p', ten)} /></svg>;
}
