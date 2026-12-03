# Chẩn đoán Google Ads FDE: có click, không có lead (2026-12-03)

Phạm vi: chiến dịch Search "Lumi FDE - VN - Search" trỏ về `/vi/fde`
(nhóm quảng cáo VI và EN), dữ liệu đến hết 1/12/2026 theo giờ Thái Bình
Dương, là giờ báo cáo của Google Ads. Repo này public, nên tài liệu không
ghi ID tài khoản, ID chiến dịch hay số tiền đã chi. Số liệu gốc nằm trong
tài khoản Google Ads.

## Kết luận ngắn

Quảng cáo vẫn chạy, trang đích chạy và đo chuyển đổi được gắn đúng.
Không có lead vì **người click không phải người mua**: chiến lược giá thầu
"Tối đa hoá lượt nhấp" cộng với từ khoá đối sánh rộng kéo về người tìm công
cụ AI miễn phí, học sinh và người tìm phần mềm chấm công. Họ gặp một form
đặt lịch 7 câu bắt buộc, trong đó ô mô tả việc yêu cầu ít nhất 40 ký tự.
Mẫu dữ liệu còn quá nhỏ để kết luận về tỷ lệ chuyển đổi: 13 click trong
khoảng một ngày.

## Những gì đã kiểm tra và không lỗi

| Hạng mục | Kết quả | Bằng chứng |
| --- | --- | --- |
| Trạng thái chiến dịch | Đủ điều kiện (Đang học), bắt đầu 1/12/2026; phần chẩn đoán báo Tài khoản, Quảng cáo, Mục tiêu đều đạt | Mục Campaign diagnostics trong Google Ads |
| Quảng cáo | 2 quảng cáo RSA đủ điều kiện. Bản VI có 239 hiển thị, 13 click, CTR 5,44%. Bản EN có 5 hiển thị. Ad strength: VI "Kém", EN "Trung bình" | Trang Ads |
| URL cuối | `https://runlumi.app/vi/fde` và `https://runlumi.app/fde` | Thuộc tính link của quảng cáo. Đường dẫn hiển thị `trien-khai-ai/doanh-nghiep` chỉ dùng để hiển thị, URL đó trả 404 nhưng không ảnh hưởng gì |
| Thẻ Google Ads | `AW-16923080770` được cấu hình trên trang (`dataLayer` có `config`) | Kiểm tra trực tiếp trang đang chạy |
| Sự kiện chuyển đổi | Đặt lịch thành công thì gửi `generate_lead` và `conversion` đến `FDE_ADS_BOOKED`. Bundle đang chạy khớp với `src/lib/fde/analytics.ts` | `fde-client` trên production, `src/scripts/fde-client.ts` |
| Hành động chuyển đổi | "Lumi FDE - booked call", Đặt lịch hẹn, Chính, nguồn Website, "Manual event". Tạo ngày 1/12, đang "Đang chờ lượt chuyển đổi" | Goals → Conversions |
| Giờ trống | `GET /api/fde/availability` trả về các khung giờ 4/12, 7/12, 8/12… | Gọi API trực tiếp |

Chưa kiểm tra: chưa chạy một lượt đặt lịch thật từ đầu đến cuối trên
production, vì làm vậy sẽ tạo lead giả trong CRM. Nên tự đặt một cuộc bằng
hộp thư của mình (xem "Checks" trong [README.md](README.md)), rồi xem
Google Ads có ghi nhận lượt chuyển đổi trong 24–48 giờ không.

## Nguyên nhân, xếp theo mức ảnh hưởng

1. **Giá thầu "Tối đa hoá lượt nhấp".** Google đi tìm click rẻ chứ không tìm
   người sẽ đặt lịch. Hành động chuyển đổi mới tạo ngày 1/12, chưa có dữ
   liệu nào, nên dù có đổi chiến lược thì Google cũng chưa có tín hiệu để
   tối ưu theo lead.
2. **Từ khoá rộng, danh sách loại trừ chưa đủ.** (Đính chính 3/12: bản đầu
   ghi "chưa có danh sách loại trừ" là sai, vì khi đó chưa kiểm tra. Lúc kiểm
   tra lại, chiến dịch có 36 từ loại trừ ở cấp chiến dịch, ví dụ `học`, `tập`,
   `việc làm`, `tuyển dụng`, `chatgpt`, `"ai viết văn"`, `"bảng chấm công trên
   điện thoại"`, cùng shared list "negative kw" được áp lúc 5:55 PM ngày 1/12
   giờ Thái Bình Dương. Vẫn chưa rõ từng từ được thêm trước hay sau các cụm
   tìm kiếm dưới đây.) Cụm tìm kiếm thực tế (trích
   từ báo cáo Searches) phần lớn không phải nhu cầu thuê đội kỹ sư AI:
   - Người tìm đồ miễn phí hoặc học sinh: *ai miễn phí, hỏi ai miễn phí, ai làm
     bài tập, ai ôn thi, ai học bài, ai viết văn, cách tạo video ai miễn phí,
     trò chuyện với ai*.
   - Người tìm phần mềm có sẵn: *app chấm công trên điện thoại miễn phí, bảng
     chấm công, phần mềm chấm công online, misa, base vn, phần mềm hrm, phần mềm
     quản lý dự án*.
   - Người tìm việc: *tuyển tự động hóa, thực tập tự động hóa hà nội, kỹ sư ai*.
   - Phù hợp hơn: *ai agent cho doanh nghiệp, ứng dụng ai trong doanh nghiệp,
     setup ai agent, build ai agent, công cụ nào có thể dùng để tự động hóa quy
     trình công việc*.
   Từ khoá tốn nhiều nhất, "phần mềm trí tuệ nhân tạo", chiếm hơn một nửa chi
   phí. Nó đang tạm dừng và vốn là ý định tìm phần mềm, không phải tìm người
   triển khai.
3. **Form nặng so với traffic lạnh.** Trước PR này người dùng phải chọn ngày
   giờ, điền công ty, email, SĐT Việt Nam, mô tả việc **tối thiểu 40 ký tự**,
   chọn số người dùng AI, chọn ngân sách và tick đồng ý. Server không ghi lại
   các lượt gửi bị từ chối vì validate, nên hiện không đo được bao nhiêu người
   đã bắt đầu điền rồi bỏ dở.
4. **Display Network đang bật** (phát hiện 3/12, chưa có số liệu riêng). Lúc
   6:16 PM ngày 1/12 giờ Thái Bình Dương, Auto-apply đã tự áp đề xuất "Display
   expansion". Cài đặt Networks hiện là Search, Search partners và Display
   Network. Quảng cáo Search hiển thị trên Display thường mang về click rẻ và
   kém chất lượng. Mục này cần xem kỹ trước tiên (báo cáo theo network: Segment →
   Network).
5. **Mẫu nhỏ và thời điểm gắn thẻ.** 13 click là quá ít. Với dịch vụ B2B giá
   trị cao, tỷ lệ 2–5% nghĩa là cần khoảng 20–50 click đúng đối tượng mới
   có lead đầu tiên. Commit gắn thẻ chuyển đổi (`063de20`) lúc 21:21 ngày 1/12
   giờ Việt Nam, nên các lượt đặt lịch trước giờ đó, nếu có, sẽ không được
   ghi nhận.

## Giải pháp

### Trong PR này (code)

- Hạ mức tối thiểu của ô "việc tốn công nhất" từ 40 xuống **15 ký tự**:
  `TASK_LENGTH.min` trong `src/lib/fde/booking.ts`, `minlength` trong
  `BookingForm.astro`, thông báo lỗi EN/VI trong `src/data/fde-form.ts`, hợp đồng
  trong [README.md](README.md). Một câu như "Báo giá thủ công" đã đủ để biết
  nên hỏi gì trong cuộc gọi. Placeholder và gợi ý vẫn khuyến khích viết đầy
  đủ, việc kiểm tra kỹ diễn ra trong cuộc gọi, đúng nguyên tắc "Keep booking friction low;
  qualify … in the call" trong mục "Conversion choices" của [README.md](README.md). Vẫn
  giữ chặn link, danh sách từ spam và giới hạn tần suất.
- Thêm test biên: 16 ký tự hợp lệ, 14 ký tự báo `short`.

- **Bỏ bước chọn giờ trên form** (owner quyết định ngày 3/12: "phần lịch sẽ
  do đội quản lý CRM làm, không phải logic form"). Form còn 6 câu và ô đồng
  ý. Khi gửi, server tạo lead trong CRM với bước tiếp theo là "Gọi hoặc nhắn
  Zalo cho khách để hẹn buổi trao đổi FDE 30 phút", lead hạn trong ngày và
  được báo vào Lark. Không giữ slot, không gửi email. Luồng slot cũ (duyệt,
  lời mời, nhắc hẹn, hủy) giữ nguyên cho các lịch đã đặt trước đó. Giới hạn
  chống spam chuyển sang bảng mới `fde_call_requests` (migration 0064, chỉ
  thêm). Chi tiết ở [README.md](README.md), mục "What happens when someone
  requests a call".
- **Đo funnel của form bằng GA4**, không gửi dữ liệu cá nhân, chỉ tên trường,
  số đếm và mã lỗi: `fde_form_view`, `fde_form_start`, `fde_form_field`,
  `fde_form_submit`, `fde_form_error`, `fde_form_abandon`. Cần đăng ký custom
  dimensions trong GA4 (danh sách trong README, mục "Ads measurement") thì mới
  xem được tham số trong báo cáo.

### Trong tài khoản Google Ads (làm tay, không có trong code)

0. **Tắt Display Network và Auto-apply** cho chiến dịch Search này, sau khi
   thống nhất với người đang quản lý chiến dịch, vì đã có người khác chỉnh
   chiến dịch ngày 1/12.
1. **Bổ sung từ khoá loại trừ còn thiếu** (đối sánh cụm từ) ở cấp chiến dịch:
   đối chiếu với 36 từ và shared list đang có, rồi thêm những từ chưa có trong
   các nhóm `miễn phí`, `free`, `bài tập`, `ôn thi`, `viết văn`, `video`,
   `trò chuyện`, `chấm công`, `misa`, `base`, `hrm`, `thực tập`, `tải`, `app`.
   Mỗi tuần xem lại báo cáo cụm tìm kiếm và bổ sung.
2. **Chuyển từ khoá sang đối sánh cụm từ hoặc chính xác**, xoay quanh ý định
   thuê người triển khai: "triển khai ai cho doanh nghiệp", "thuê kỹ sư ai",
   "ứng dụng ai trong doanh nghiệp", "tự động hoá quy trình doanh nghiệp",
   "ai agent cho doanh nghiệp". Không chạy lại "phần mềm trí tuệ nhân tạo"
   ở đối sánh rộng.
3. **Giữ "Tối đa hoá lượt nhấp" nhưng đặt giới hạn CPC** cho đến khi có
   khoảng 15–30 lượt đặt lịch được ghi nhận, sau đó chuyển sang "Tối đa hoá lượt
   chuyển đổi". Không đổi chiến lược giữa chừng trong 4 ngày học còn lại nếu
   không thật cần, vì mỗi lần đổi lớn lại bắt đầu học từ đầu.
4. **Cải thiện quảng cáo VI** (Ad strength "Kém"): thêm tiêu đề có từ khoá đối
   sánh, thêm sitelink lên ít nhất 6 (Google gợi ý), và nói rõ "cho doanh
   nghiệp" ngay ở tiêu đề để lọc người tìm đồ miễn phí trước khi họ click.
5. **Dọn mục tiêu chuyển đổi**: mục "Sign-up" đang báo *Misconfigured*, còn các
   mục Downloads/Engagement của Locuno đang là Primary trong mục tiêu mặc định
   của tài khoản. Cài đặt chiến dịch đã ghi "optimized to drive Book
   appointments" (kiểm tra 3/12), nên chỉ cần dọn các mục tiêu lỗi ở cấp tài
   khoản.

## Cách đo sau khi áp dụng

- Sau 7 ngày: tỷ lệ cụm tìm kiếm phù hợp (tự gắn nhãn trong báo cáo Searches),
  số lượt đặt lịch trong CRM (Dự án: Lumi FDE) so với lượt chuyển đổi trên
  Google Ads. Hai số này phải khớp.
- Nếu vẫn 0 lead sau khoảng 50 click đúng đối tượng: xem `fde_form_abandon`
  để biết trường nào làm khách dừng (thường là ngân sách hoặc mô tả việc), rồi
  cân nhắc bỏ bớt trường đó.
- Dùng funnel GA4 (view → start → từng trường → submit → lỗi hoặc
  `generate_lead`, và `fde_form_abandon` kèm `last_field`) để biết khách bỏ ở
  bước nào. Người chặn Analytics sẽ không được đếm.
