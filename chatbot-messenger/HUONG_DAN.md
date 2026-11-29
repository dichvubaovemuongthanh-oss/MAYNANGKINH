# Hướng dẫn cài chatbot Messenger cho Fanpage Máy Nâng Kính Hà Thành

Bot tự trả lời khách nhắn tin vào Fanpage: giá bán, giá thuê, tiền cọc, phí ship, thông số 4 dòng máy, gửi catalogue PDF, và xin số điện thoại khách để nhân viên gọi lại. Bot chỉ nói theo nội dung trong file `lib/kien-thuc.js`, cái gì chưa có thì xin số điện thoại chứ không bịa.

Cách hoạt động: Khách nhắn Fanpage → Facebook chuyển tin tới một trang web nhỏ (chạy miễn phí trên Vercel) → trang đó hỏi Claude → gửi câu trả lời lại cho khách.

Anh cần chuẩn bị: tài khoản Facebook có quyền **quản trị Fanpage**, tài khoản GitHub (đã có), một thẻ Visa/Mastercard để nạp tiền API Claude. Làm lần đầu mất khoảng 30–45 phút.

---

## Bước 1. Lấy khóa API của Claude

1. Vào https://console.anthropic.com và đăng ký/đăng nhập.
2. Vào **Billing** → nạp tiền (tối thiểu 5 USD).
3. Vào **API Keys** → **Create Key** → đặt tên `chatbot-fanpage` → bấm tạo.
4. Chép dãy bắt đầu bằng `sk-ant-...` và cất vào chỗ an toàn (chỉ hiện một lần). **Không gửi khóa này cho ai, không dán lên Facebook.**

## Bước 2. Tạo ứng dụng Meta để nối với Fanpage

1. Vào https://developers.facebook.com → đăng nhập bằng Facebook quản trị Fanpage → **My Apps** → **Create App**.
2. Chọn mục đích (use case) liên quan đến **Messenger** (ví dụ "Engage with customers on Messenger from Meta"), loại **Business**, đặt tên `Chatbot Ha Thanh`.
3. Trong app vừa tạo, mở **Messenger** → **Messenger API Settings** (Cài đặt API Messenger).
4. Ở mục **Generate access tokens**, bấm **Connect** / **Add Page**, chọn Fanpage Máy Nâng Kính, cho phép đủ quyền. Bấm **Generate** để lấy **Page Access Token** (dãy bắt đầu bằng `EAA...`). Chép lại.
5. Vào **App settings → Basic**, bấm **Show** ở ô **App Secret**, chép lại.

Giao diện Meta hay đổi tên nút, nếu không thấy đúng chữ như trên anh chụp màn hình gửi em, em chỉ tiếp.

## Bước 3. Đưa bot lên Vercel (miễn phí)

1. Vào https://vercel.com → **Sign up** → **Continue with GitHub**.
2. Bấm **Add New… → Project** → chọn kho `maynangkinh` → **Import**.
3. Ở ô **Root Directory** bấm **Edit** → chọn thư mục `chatbot-messenger`.
4. Mở **Environment Variables** và thêm từng dòng:

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | khóa `sk-ant-...` ở Bước 1 |
| `PAGE_ACCESS_TOKEN` | token `EAA...` ở Bước 2 |
| `FB_APP_SECRET` | App Secret ở Bước 2 |
| `VERIFY_TOKEN` | một chữ anh tự đặt, ví dụ `hathanh-mnk-2026` |

5. Bấm **Deploy**, đợi khoảng 1 phút. Vercel cho anh một địa chỉ dạng `https://chatbot-messenger-xxxx.vercel.app`. Chép lại.

## Bước 4. Nối Facebook với bot (Webhook)

1. Quay lại trang Meta → **Messenger API Settings** → mục **Configure webhooks**.
2. **Callback URL**: `https://chatbot-messenger-xxxx.vercel.app/api/webhook` (thay bằng địa chỉ của anh, nhớ có `/api/webhook` ở cuối).
3. **Verify token**: gõ đúng chữ anh đặt ở `VERIFY_TOKEN`.
4. Bấm **Verify and save**. Nếu báo lỗi, kiểm tra lại địa chỉ và chữ verify token.
5. Ở dòng Fanpage trong mục access token, bấm **Add subscriptions** và tick **messages** và **messaging_postbacks** → **Save**.

## Bước 5. Thử

Dùng chính Facebook cá nhân của anh (tài khoản quản trị app) nhắn vào Fanpage: "Giá thuê máy DVL500 bao nhiêu?". Bot sẽ trả lời trong vài giây, cuối tin có ký hiệu 🤖.

Lúc này app đang ở chế độ thử, **chỉ người có vai trò trong app (anh và người anh thêm vào App roles) mới được bot trả lời.**

## Bước 6. Mở cho tất cả khách

Để bot trả lời mọi khách, Meta yêu cầu:

1. **Xác minh doanh nghiệp** (Business Verification) trong Meta Business Suite bằng giấy phép kinh doanh của công ty.
2. Trong app → **App Review** → xin quyền **pages_messaging** (Advanced Access). Meta yêu cầu quay một video ngắn cho thấy bot trả lời tin nhắn, và điền mô tả. Em có thể soạn sẵn phần mô tả cho anh.
3. Khi được duyệt (thường vài ngày), chuyển app sang **Live**.

---

## Khi anh hoặc nhân viên muốn tự chat với khách

Cứ trả lời bình thường trong hộp thư Fanpage (Meta Business Suite). Bot nhận ra tin không có ký hiệu 🤖 là của người thật và **tự im lặng với khách đó trong 6 tiếng**. Muốn đổi số giờ, thêm biến `PAUSE_HOURS` trong Vercel (ví dụ `12`).

Lưu ý: anh và nhân viên **đừng dùng ký hiệu 🤖** khi tự chat, kẻo bot tưởng là tin của nó.

## Sửa giá, thông số, chính sách

Mở file `chatbot-messenger/lib/kien-thuc.js` trên GitHub → bấm biểu tượng bút chì → sửa chữ → **Commit changes**. Vercel tự cập nhật bot sau khoảng 1 phút. Hoặc anh nhắn em sửa giúp.

## Tạm tắt bot

Vào Meta → Messenger API Settings → bỏ tick **messages** ở Fanpage. Muốn bật lại thì tick lại.

## Chi phí

- Vercel, Meta: miễn phí ở mức dùng của một Fanpage.
- Claude API: trả theo lượng tin. Mặc định bot dùng model `claude-opus-5-5` (trả lời tốt nhất), khoảng **500 đ mỗi tin khách** (ước tính, tùy độ dài cuộc chat). 1.000 tin/tháng ≈ 500.000 đ.
- Muốn rẻ hơn khoảng 40 lần (≈ 10–20 đ/tin), thêm biến `CLAUDE_MODEL` = `claude-haiku-5-5` trong Vercel rồi **Redeploy**. Câu trả lời sẽ đơn giản hơn một chút.
- Nên đặt giới hạn chi tiêu hằng tháng trong console.anthropic.com → **Limits** để không bao giờ bị trừ quá tay.

## Chat thử trên máy tính (không cần Facebook)

Nếu máy có cài Node.js: mở Terminal trong thư mục `chatbot-messenger`, chạy

```
npm install
ANTHROPIC_API_KEY=sk-ant-... npm run chat-thu
```

rồi gõ câu hỏi như khách để xem bot trả lời ra sao.
