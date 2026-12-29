// Dùng chung cho các bài thử Chế độ sửa trong Chromium (KH-ADMIN-3c): nhấn giữ vào chữ / ảnh như người thật, mở mục trong ☰. Không phải bài thử (không tên thu_*).
'use strict';
const GIU = 620; // ms — App mở sau 480

/** Một điểm trên màn mà ngón tay chạm trúng mục `khoa` (mục trong cùng tại đó, hoặc lớp không nhận chạm nằm trên khối nhận thay); không có → null. */
async function diem(t, khoa) {
  await t.locator(`[data-nd="${khoa}"]`).first().scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
  return t.evaluate((khoa) => {
    const NGOAI = '.cms-lop, .cms-bar, #sheetCms, .toast';
    let du = null;
    for (const el of document.querySelectorAll(`[data-nd="${CSS.escape(khoa)}"]`)) {
      if (el.closest(NGOAI)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) for (const fx of [0.5, 0.25, 0.75, 0.1, 0.9, 0.03, 0.97]) {
        const x = r.left + r.width * fx, y = r.top + r.height * fy, h = document.elementFromPoint(x, y);
        if (!h || h.closest(NGOAI)) continue;
        const trong = h.closest('[data-nd]');
        if (trong === el) return { x, y };
        if (!du && !el.contains(h) && h.contains(el) && (!trong || !el.contains(trong))) du = { x, y }; // lớp nền, nút mờ, ô khoá: khối chứa nhận chạm thay
      }
    }
    return du;
  }, khoa);
}
/** Nhấn giữ tại mục `khoa`. Trả false khi không có chỗ nào để giữ. */
async function giu(t, khoa, ms = GIU) {
  const d = await diem(t, khoa);
  if (!d) return false;
  await t.mouse.move(d.x, d.y); await t.mouse.down(); await t.waitForTimeout(ms); await t.mouse.up();
  return true;
}
/** ☰ → mục (`veTrangQT` · `chuMan` · `diToi` · `thoatSua`). */
async function muc(t, ten) {
  await t.locator('.cms-bar button.mn').click();
  await t.locator(`#sheetCms [data-menu="${ten}"]`).click();
}
module.exports = { diem, giu, muc, GIU };
