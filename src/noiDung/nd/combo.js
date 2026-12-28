// Danh mục nội dung — COMBO (KH-COMBO-1, hợp đồng v74; chủ quán duyệt 28.12): khối Combo ở Menu / Ưu đãi, màn chọn món (/combo/<tên>), dòng combo trong giỏ.
// Khuôn mục và luật: src/noiDung/nd.js (CLAUDE.md §11). Tên, giá, ảnh, món trong combo là của quầy → mục KHOÁ `cb.pos`. Tên nhóm `man` gắn ở src/noiDung/manNhom.js.

const chu = (khoa, ten, macDinh, them = {}, man = 'Combo') => ({ khoa, man, ten, loai: 'chu', macDinh, ...them });
const bat = (khoa, man, ten) => ({ khoa, man, ten, loai: 'battat', macDinh: true });

export const COMBO = [
  bat('hien.menu.combo', 'Combo', 'Hiện khối: Combo ở đầu Menu (ô, nhóm Combo) — chỉ hiện khi quầy có combo bán trên App'),
  bat('hien.ud.combo', 'Combo', 'Hiện khối: Combo ở trang Ưu đãi — chỉ hiện khi quầy có combo bán trên App'),
  chu('menu.cb.ten', 'Menu: tên ô và tiêu đề nhóm Combo', 'Combo'),
  chu('ud.cb.tieuDe', 'Ưu đãi: tiêu đề khối Combo', 'Combo'),
  chu('cb.so', 'Menu: số combo cạnh tiêu đề', '{so} combo', { bien: ['so'] }),
  chu('tieuDe.combo', 'Tên màn trên tab trình duyệt khi đang tải: Combo', 'Combo'),
  chu('cb.tieuDe', 'Màn chọn món: tên màn khi đang tải', 'Combo'),
  chu('cb.muaLe', 'Chữ trước tổng giá mua lẻ (gạch)', 'Mua lẻ'),
  chu('cb.motGia', 'Combo một giá cho mọi hạng (quán tắt giảm giá hạng)', 'Một giá cho mọi hạng'),
  chu('cb.het', 'Thẻ combo khi hết', 'Hôm nay đã hết'),
  chu('cb.chonMot', 'Màn chọn món: cạnh tên nhóm món đổi được', 'Chọn 1 trong {so}', { bien: ['so'] }),
  chu('cb.coDinh', 'Màn chọn món: cạnh tên nhóm chỉ có một món', 'Cố định'),
  chu('cb.sanCo', 'Màn chọn món: dưới tên món mặc định', 'Có sẵn trong combo'),
  chu('cb.monHet', 'Màn chọn món: dưới tên món đang hết', 'Hôm nay đã hết'),
  chu('cb.mienPhi', 'Màn chọn món: đổi món không thêm tiền', 'Miễn phí'),
  chu('cb.top', 'Màn chọn món: nút mở topping của một món', 'Thêm topping'),
  chu('cb.top.tuyChon', 'Màn chọn món: cạnh nút topping khi chưa chọn', 'Tuỳ chọn'),
  chu('cb.top.tong', 'Màn chọn món: cạnh nút topping khi đã chọn', '{so} phần · +{gia}', { bien: ['so', 'gia'] }),
  chu('cb.kem', 'Màn chọn món: tiêu đề khối mua kèm', 'Mua kèm'),
  chu('cb.kem.phu', 'Màn chọn món: cạnh tiêu đề mua kèm', 'Tính giá như mua lẻ'),
  chu('cb.ghiChuGoiY', 'Màn chọn món: gợi ý trong ô ghi chú', 'Ví dụ: ít ngọt, để đá riêng'),
  chu('cb.han', 'Màn chọn món: hạn của combo', 'Bán đến hết ngày {ngay}.', { bien: ['ngay'] }),
  chu('cb.voucherTien', 'Màn chọn món: combo nhận voucher giảm tiền', 'Dùng được voucher giảm tiền. Không dùng loại giảm theo %.'),
  chu('cb.khongVoucher', 'Màn chọn món: combo không nhận voucher', 'Combo này không dùng kèm mã giảm, voucher.'),
  chu('cb.khongDiem', 'Màn chọn món: combo không tích điểm', 'Món trong combo không tích điểm.'),
  chu('cb.nutHet', 'Màn chọn món: nút khi combo hết', 'Combo hôm nay đã hết'),
  chu('cb.nutLuu', 'Màn chọn món: nút khi sửa món từ giỏ', 'Lưu thay đổi'),
  chu('cb.daLuu', 'Thông báo sau khi sửa món trong giỏ', 'Đã lưu {ten}', { bien: ['ten'] }),
  chu('cb.gio.soMon', 'Giỏ: dưới tên combo', 'Combo {so} món', { bien: ['so'] }),
  chu('cb.gio.sua', 'Giỏ: nút sửa món trong combo', 'Sửa món'),
  chu('cb.gio.doiMon', 'Giỏ: quán vừa đổi món trong combo, hoặc món đã chọn vừa hết', 'Món đã chọn không còn, bạn bấm Sửa món để chọn lại'),
  chu('cb.gio.monHet', 'Giỏ: quầy báo một món trong combo vừa hết', '{ten} vừa hết hàng, bạn bấm Sửa món để chọn lại', { bien: ['ten'] }),
  chu('cb.gio.monHetCoDinh', 'Giỏ: quầy báo món cố định trong combo hết hoặc không đủ', '{ten} vừa hết hoặc không đủ, bạn thử giảm số lượng', { bien: ['ten'] }),
  chu('cb.tt.doiMon', 'Thanh toán: combo cần chọn lại món', '{ten}: món đã chọn không còn, bạn về Giỏ hàng bấm Sửa món', { bien: ['ten'] }),
  { khoa: 'cb.pos', man: 'Combo', ten: 'Tên, giá, ảnh combo; món trong combo; tiền đổi món', khoaBoi: 'pos', chiDuong: 'POS › Cài đặt › Chương trình › Combo' },
];
