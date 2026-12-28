// Câu lệnh vẽ ảnh áo dịp lễ (KH-DIP-4, chủ quán 27.12.2026): MỘT khuôn chung, đổi tên dịp là dùng được. Hàm thuần: trang /admin điền dịp, cảnh, màu rồi chép.
// Ba dòng đầu (dịp, cảnh, màu) tiếng Việt để chủ quán sửa; phần yêu cầu tiếng Anh vì máy vẽ theo sát hơn (đã thử cả hai trên Flow 27.12).
// Con số chừa chỗ đo trên App (KH-DIP-3): logo + lời chúc ở 5–41% chiều cao ảnh dọc; 8–48% bề ngang, 24–61% chiều cao ảnh ngang.
const DIP = ({ dip }) => `DỊP: ${dip}`;
const CHUNG = ({ canh, mau, toi }) => `CẢNH: ${canh || 'tự chọn cảnh tiêu biểu nhất của dịp này trong đời sống người Việt hôm nay'}
MÀU CHÍNH: ${mau || 'tự chọn 3 màu dịu hợp với dịp, điểm vàng kim'}

You are illustrating the occasion above for the app of a modern Vietnamese herbal tea house.

STYLE
- Layered paper-cut relief art: soft depth between layers, thin gold foil edges, subtle handmade paper texture. Refined, contemporary, premium, like a boutique brand campaign. Not a photo, not glossy 3D, not clip-art, not old-fashioned.
- Bright, warm, joyful, hopeful. Soft daylight. Harmonious fresh palette, never garish.
- One clear main group, few objects, generous empty space. One cup of steaming hot tea somewhere natural.
- Fruit is always whole, never cut open.
- If there are people: Vietnamese, natural modern or ao dai clothing in varied soft colours, genuine happy smiles, correct hands. Do not resemble any real person.
- Background ${toi ? 'dark and rich in one colour, because the text on it is gold' : 'light and calm in one colour, because the text on it is dark'}.`;
const CAM = `NEVER
- No text, letters, numbers, prices, logo or QR code. No frame, no border line, full bleed to every edge.
- No Chinese costume, no Chinese lanterns, no Chinese architecture. No ice, no iced drinks.
- If a Vietnamese flag appears: plain red with exactly one yellow star in the centre.`;

const TACH = 'Flat solid pure blue background #0050FF everywhere, no shadow, no gradient, no white sticker outline. Do not use this blue inside the drawings.';
const CUNG = 'Use the attached picture as the exact reference: same characters, same style, same paper texture, same colours. ';

/** Yêu cầu riêng của từng ảnh. `kem`: vẽ kèm ảnh màn mở đã ưng cho cùng bộ; `tach`: nền xanh để App tự tách. */
export const YEU_CAU = {
  anhMo: { tiLe: '9:16', ve: 'VERTICAL picture, 9:16, 1080 x 1920 px. All people and objects stay in the LOWER HALF. The upper half is completely EMPTY: only the plain background with an extremely faint embossed pattern (logo and greeting go there). Keep faces and key objects away from the left and right edges.' },
  anhNgang: { tiLe: '3:2', kem: true, ve: 'WIDE picture, 3:2, 1500 x 1000 px. Extend the reference scene. Move the whole main group into the RIGHT HALF, faces near the middle of the height. The left half is completely EMPTY, the same plain background, no seam.' },
  anhLon: { tiLe: '16:9', kem: true, ve: 'WIDE picture, 1200 x 650 px. A closer view of the main group of the reference, placed in the RIGHT HALF. The left half stays empty, same plain background.' },
  anhGoc: { tiLe: '1:1', kem: true, tach: true, ve: 'ONE corner decoration only: a cluster of flowers, leaves or objects of the occasion hanging down from the TOP RIGHT corner; dense along the top and right, empty at the bottom left.' },
  anhThe: { tiLe: '1:1', kem: true, tach: true, ve: 'ONE small drawing only: a cup of steaming hot tea with one detail of the occasion. Deep, saturated colours, because it sits on a gold card.' },
  anhNha: { tiLe: '1:1', kem: true, tach: true, ve: 'ONE icon only: the single most recognisable object of the occasion, centred, very simple bold shape, readable at the size of a fingertip.' },
  anhKhac: { tiLe: '1:1', kem: true, tach: true, ve: 'ONE tiny object only, to drift gently on the screen: a single flower, petal, leaf or star that fits the occasion, centred, very simple shape.' },
};
/** Tờ hình nhỏ: 4 hình trên một ảnh, App tự cắt ra 4 ô (src/tachHinh.js) — thứ tự: trên trái, trên phải, dưới trái, dưới phải. */
export const TO_HINH = { tiLe: '1:1', kem: true, o: ['anhGoc', 'anhThe', 'anhNha', 'anhKhac'], ve: `SQUARE sheet, 1:1, 1500 x 1500 px, with exactly FOUR separate small decorations in a 2 by 2 layout. Each one is centred inside its own quarter with wide empty space around it; they never touch each other or the edges.
- Top left quarter: a corner cluster of flowers, leaves or objects of the occasion, shaped to hang from a top right corner (dense along its top and right side, empty at its bottom left).
- Top right quarter: a cup of steaming hot tea with one detail of the occasion, deep saturated colours.
- Bottom left quarter: the single most recognisable object of the occasion, very simple bold shape.
- Bottom right quarter: one single flower, petal, leaf or star that fits the occasion, very simple shape.
${TACH}` };

/** Câu lệnh cho MỘT ảnh: khoá ảnh ('anhMo'…) hoặc 'to' (tờ hình nhỏ). `y` = { dip, canh, mau, toi }. */
export function lenhMotAnh(k, y) {
  const x = k === 'to' ? TO_HINH : YEU_CAU[k];
  return `${DIP(y)}\n${x.kem ? '' : `${CHUNG(y)}\n`}\nDRAW NOW\n${x.kem ? CUNG : ''}${x.ve}${x.tach ? ' ' + TACH : ''}\n\n${CAM}`; // ảnh có ảnh mẫu kèm theo thì không nhắc lại phong cách
}
/** Câu lệnh chung cho CẢ BỘ, dán vào khung chat vẽ được ảnh (Gemini, ChatGPT…): ba ảnh là đủ bộ, vẽ lần lượt, chờ "tiếp". */
export function lenhCaBo(y) {
  return `${DIP(y)}\n${CHUNG(y)}\n\n${CAM}\n\nTHE SET: 3 pictures, same style, same characters, same colours\nPicture 1. ${YEU_CAU.anhMo.ve}\nPicture 2. ${YEU_CAU.anhNgang.ve.replace('the reference scene', 'picture 1')}\nPicture 3. ${TO_HINH.ve}\n\nHOW TO WORK\nMake only ONE picture per reply. Make picture 1, then stop. When I write "tiếp", make the next one. If I ask for a change, redo that same picture. Pictures 2 and 3 always follow the approved picture 1. Reply to me in Vietnamese.`;
}
