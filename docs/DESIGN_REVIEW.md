# Design review — Origami Lab · Dreamy Paper (2026-12-02)

> **Trạng thái:** A1–A5, B1–B9 **đã áp dụng** vào prototype (2026-12-02). B10–B12 còn là đề xuất.
> Điều chỉnh khi làm: B5 — chưa làm phần "chỉ hiện nhãn tab active" (cần A/B). B6 — chip giá đặt trên mép dưới ô ảnh
> (không vào hàng meta vì thẻ 156dp không đủ chỗ cho độ khó + giá + số bước). B7 — chip "Watch this step" nằm trong
> góc canvas và canvas chừa chỗ cho chip để không bao giờ che sơ đồ.
> B4 — lớp giấy của hero tách thành layer nền (góc gấp/vân/nếp) để ảnh tràn lên trên; catalog 3D chỉ có 1 category nên
> ô 2×2 hiển thị 4 mẫu đầu thay vì 1 thẻ category; "Explore" là chuỗi MỚI (cần dịch). B8 — ô ads trong lưới dùng đúng
> khung thẻ mẫu. B9 — biển chương mỗi 10 level theo quy ước chương có sẵn trong GameCommon.

Phương pháp: chạy skill **ui-ux-pro-max** (bản cục bộ `Game-Java/.cursor/skills/ui-ux-pro-max`):
`--design-system` cho "origami craft hobby tutorial mobile app playful pastel…", tra cứu domain `ux` (touch, onboarding,
empty/loading, animation, accessibility, focus, z-index), `typography`, `style`, stack `jetpack-compose`; sau đó audit tự
động 18 route ở 393×852 (vùng chạm < 44, thiếu nhãn, chữ < 12px, animation vô hạn) và review trực quan từng màn.

**Lưu ý về gợi ý tự động của skill:** skill chọn *Claymorphism + Baloo 2 / Comic Neue + indigo/cam* — đó là hướng app
trẻ em/landing page. DESIGN.md yêu cầu "không quá trẻ con", nên **không** đổi palette/font. Chỉ lấy những gì hợp:
cặp *Fredoka + Nunito* (skill xếp "Playful Creative") khớp với lựa chọn hiện tại; ý "soft press / độ dày" của
claymorphism dùng được ở mức nhẹ cho nút (đề xuất B2).

---

## A. Lỗi theo checklist của skill (nên sửa ngay — nhỏ, rủi ro thấp)

| # | Vấn đề | Ở đâu | Đề xuất | Mức |
|---|---|---|---|---|
| A1 | Nút "+" trên coin pill chỉ **36×36** (< 44 theo skill, < 48dp theo DESIGN.md) | Home, Discover, Game, Creations, Level | Giữ đĩa 36 nhưng vùng chạm 48 (hit-slop), hoặc tăng đĩa lên 40 + pill cao 48 | Cao |
| A2 | Badge chữ hoa **11px** (< 12) | "Mini Fold", "Level 1", nhóm Profile, "Your coins", "Well folded", "Up next", số trên step thumb | Badge 12/16, letter-spacing 0.06em; hoặc bỏ chữ hoa, dùng Meta 12 600 màu `textSecondary` | Trung bình |
| A3 | Animation **lặp vô hạn** cho trang trí (skill: chỉ dùng cho loading) | Vòng pulse ở node level hiện tại; mũi tên gợi ý Level 1 | Pulse 3 lần rồi dừng; mũi tên dừng sau 2 nhịp và hiện lại khi người dùng đứng yên 5 s | Trung bình |
| A4 | Thứ tự chồng lớp dùng giá trị rời rạc (5, 6, 8, 20, 21, 30, 40, 50) | toàn app | Gom thành thang token: `content 0 · sticky 10 · nav 20 · adSlot 25 · scrim 30 · dialog 40 · coach 50 · fullscreenAd 60` | Thấp |
| A5 | Ô tìm kiếm chỉ có placeholder, không có nhãn | Discover | Giữ placeholder (pattern phổ biến cho search) nhưng thêm `aria-label`/`contentDescription` "Search models" | Thấp |

Đạt: không dùng emoji làm icon, một bộ icon (Lucide), có focus ring, không truyền đạt bằng màu đơn thuần (độ khó có
vạch + chữ), `prefers-reduced-motion` được tôn trọng, không cuộn ngang ở 320–430.

---

## B. Đề xuất để app **đẹp hơn** (xếp theo tác động)

### B1. Thêm "chất giấy" — hiện bản sắc *Paper* còn yếu  ★ tác động lớn nhất
Toàn app đang là các hình chữ nhật bo tròn phẳng màu pastel; ngoài tên gọi, không có gì gợi giấy gấp. Đề xuất một
**motif giấy lặp lại**, nhẹ và tái tạo được trong Compose:
- **Góc gấp (dog-ear)** 18–22dp ở góc trên-phải của Hero, thẻ category và Polaroid — tam giác màu đậm hơn nền 6 % + vệt
  bóng 1dp. (App cũ có `FoldEar`; mang lại theo phong cách Dreamy.)
- **Vân giấy mờ** 3–4 % (noise/washi đơn sắc) trên các bề mặt pastel lớn (hero, tile, header) — matte paper như DESIGN §7.
- **Đường nếp** (crease) mảnh 1dp nét đứt trong các vùng trống lớn (đầu Home, map Mini Fold) thay cho blob ngẫu nhiên.
- Node level trên map dùng **hình thoi** (giấy vuông xoay 45°) — ăn khớp với bàn gấp của game.

### B2. Nút bấm "có độ dày giấy" (tactile)
CTA phẳng hiện nhìn giống Material. Thêm **cạnh đáy 3dp** đậm hơn (primary `#5A3BB5` dưới `#6847C7`), khi nhấn nút
lún xuống 2dp và cạnh mỏng lại — cảm giác giấy dày, vui tay, vẫn tinh tế (gần "soft press" của claymorphism mà không
nặng). Áp cho Primary + đĩa Game trên nav. Compose: `drawBehind` + `offset` theo `isPressed`.

### B3. Màu: bớt "toàn tím", thêm một màu ấm cho phần thưởng
`primaryStrong` đang dùng cho CTA, link, tab active, progress, badge, highlight… nên app ngả một màu tím. Đề xuất:
- Tím đậm **chỉ** cho CTA chính + trạng thái active; link phụ dùng `textPrimary` gạch chân nhẹ hoặc `primaryStrong`
  nhưng không kèm nền.
- **Coin / phần thưởng / Mini Fold** dùng cặp vàng bơ `#FFE9BC` + nâu `#79520B` (đã có trong token) một cách nhất quán:
  coin pill, Daily bonus, Reward calendar, Level complete, Coin store → tạo "vùng ấm" dễ nhận biết là phần thưởng.
- Progress bar Mini Fold đổi sang xanh mint đậm (`success`) để tách với tiến độ gấp (tím).

### B4. Home: rút gọn và tạo nhịp
Home hiện có 8 khối nặng ngang nhau, cuộn dài ~4 màn. Đề xuất:
- Gộp **"Fold for real" + "Categories"** thành một khối **Explore**: segmented Origami / Kirigami / 3D ở trên, lưới 2×2
  category của catalog đang chọn bên dưới (đúng bố cục tham chiếu DESIGN §5), chip "More" cho phần còn lại.
- Rail "Beginner picks" dùng thẻ lớn hơn (180dp) — đây là nội dung chính cho người mới; rail "clips" thẻ nhỏ hơn (140dp)
  → tạo nhịp lớn/nhỏ thay vì hai rail giống hệt.
- Mini Fold + Daily bonus gộp thành **một thẻ "Play & earn"** 2 cột (vùng ấm B3).
- Ảnh hero **tràn ra khỏi mép trên** thẻ 16–20dp (pop-out) để hero có chiều sâu và là điểm nhìn rõ nhất.

### B5. Đáy màn hình đang quá chật
Nav nổi (72 + lề 10) + tab thu gọn + native ad (~78) ≈ **160px ≈ 19 % chiều cao** 852.
- Khi có slot quảng cáo đáy: nav **dính đáy** (không nổi), cao 64, bo trên 24 → tiết kiệm ~20px và bớt một lớp bóng.
- Đưa nút thu gọn vào góc trong của ô quảng cáo (cạnh AdChoices) thay vì tab lơ lửng.
- Nhãn nav: chỉ hiện nhãn cho tab active (icon-only cho tab khác) nếu muốn thoáng hơn — cần A/B vì ảnh hưởng điều hướng.

### B6. Thẻ mẫu: giảm nhiễu ở góc trên
Hầu hết mẫu đang khoá ⇒ mỗi thẻ có **badge khoá + giá** và **tim** tranh nhau ở mép trên.
- Chuyển giá xuống hàng meta: chip nhỏ vàng bơ (B3) gồm icon khoá + "200" cạnh độ khó; mép trên chỉ còn tim (ghost, không nền).
- Ảnh trong ô nghệ thuật lớn hơn (88 % thay vì 80 %) và đặt lệch xuống đáy như "đứng trên giấy" + bóng tiếp xúc mờ.

### B7. Viewer: bỏ lặp thông tin, nhường chỗ cho hình
"Step 4 of 8" xuất hiện **3 lần** (phụ đề top bar, thanh tiến độ, số lớn "4 of 8").
- Giữ số lớn + thanh tiến độ; bỏ phụ đề top bar (top bar chỉ còn tên mẫu).
- Canvas cao thêm ~40dp; nút "Watch this step" chuyển thành chip nhỏ góc dưới-phải canvas.
- Rail thumbnail: thumb đã qua tô `primaryContainer` + dấu check nhỏ; thumb chưa tới hơi mờ 60 % → đọc tiến độ ngay.

### B8. Discover: header gọn khi cuộn
Search + tab catalog + chip + dòng đếm chiếm ~190px trước nội dung.
- Khi cuộn xuống: search thu thành icon trên title bar, tab + chip dính (sticky) cao 96px.
- Ô quảng cáo trong lưới: dùng cùng khung thẻ (ô nghệ thuật màu `disabledContainer`, đúng tỉ lệ) để lưới không bị "lủng".

### B9. Mini Fold map: không gian có chủ đề
Map hiện là blob ngẫu nhiên + đường chấm. Đề xuất "đồi giấy" 2–3 lớp pastel xếp chồng (mint → xanh → lavender) có
parallax nhẹ, đường đi là **dải giấy** (băng 10dp màu trắng, viền 1dp) thay cho nét chấm; mỗi 10 level có một
"chương" (biển nhỏ). Node hình thoi (B1).

### B10. Ảnh ấm lệch tông (Onboarding, Welcome back, avatar, empty states)
Ảnh `ob_hero_*`, `avatar_crane`, `empty_*` mang tông cam-kem của bộ nhận diện cũ, lệch với lavender.
- Ngắn hạn: phủ **duotone lavender** nhẹ (multiply `#E7DDFB` ~20 %) để hoà tông.
- Dài hạn: đặt vẽ lại bộ minh hoạ theo palette Dreamy (giấy pastel, ánh sáng studio mềm) — DESIGN §7.

### B11. Typography: tăng tương phản cấp bậc
- Section title 20 **Medium** đang yếu hơn card title 16 **Bold** → đổi section title sang Fredoka **600**.
- Con số (coins, level, thống kê profile, số bước) dùng **Fredoka tabular** cho thống nhất và vui mắt.
- Greeting có thể theo thời điểm ("Good evening! Ready to fold?") — chỉ là copy, cần dịch 13 ngôn ngữ.

### B12. Chuyển động có chủ đích (skill: 1–2 animation chính mỗi màn)
- Giữ: unfold khi vào Home, flip góc giấy, confetti hoàn thành.
- Thêm **chuyển cảnh kiểu gấp giấy** cho Congrats (thẻ polaroid "mở gấp" từ nếp giữa) — khoảnh khắc thưởng quan trọng nhất.
- Bỏ/giảm: các lặp vô hạn (A3), shimmer chỉ khi tải > 300 ms.

---

## C. Thứ tự làm đề xuất
1. **A1–A5** (sửa nhanh, không đổi diện mạo).
2. **B1 + B2 + B3** — đổi cảm nhận toàn app nhiều nhất với ít thay đổi bố cục.
3. **B7, B6, B5** — làm sạch màn quan trọng nhất (Viewer) và các thành phần lặp nhiều.
4. **B4, B8, B9** — thay đổi bố cục, cần duyệt từng màn.
5. **B10** — phụ thuộc tài nguyên minh hoạ mới.

Các mục B4, B5 (nav), B11 (greeting) thay đổi bố cục/nội dung so với app hiện tại ⇒ cần chủ sản phẩm quyết.
