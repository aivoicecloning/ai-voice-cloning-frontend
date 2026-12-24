# Cách clone giọng nói bằng AI (nhân bản giọng nói): hướng dẫn từng bước

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · **Tiếng Việt** · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Hướng dẫn thực hành nhân bản giọng nói bằng AI: cách thu mẫu, chuẩn bị văn bản, kiểm tra kết quả, chọn công cụ và tuân thủ quy định. Áp dụng cho mọi công cụ nhân bản giọng nói.

Hướng dẫn này do nhóm phát triển [AI Voice Cloning](https://aivoicecloning.dev/vi), một dịch vụ nhân bản giọng nói mã nguồn mở, biên soạn. Những phần chỉ áp dụng cho dịch vụ của chúng tôi đều được ghi rõ.

**Nội dung:** [Câu trả lời ngắn](#câu-trả-lời-ngắn) · [Nhân bản giọng nói bằng AI hoạt động như thế nào?](#nhân-bản-giọng-nói-bằng-ai-hoạt-động-như-thế-nào) · [Bước 1. Xin phép](#bước-1-xin-phép) · [Bước 2. Thu mẫu giọng](#bước-2-thu-mẫu-giọng) · [Bước 3. Chuẩn bị văn bản](#bước-3-chuẩn-bị-văn-bản) · [Bước 4. Tạo và kiểm tra](#bước-4-tạo-và-kiểm-tra) · [Bước 5. Nói bằng ngôn ngữ khác](#bước-5-nói-bằng-ngôn-ngữ-khác) · [Vấn đề thường gặp và cách khắc phục](#vấn-đề-thường-gặp-và-cách-khắc-phục) · [Cách chọn công cụ nhân bản giọng nói](#cách-chọn-công-cụ-nhân-bản-giọng-nói) · [Hỏi và đáp](#hỏi-và-đáp)

## Câu trả lời ngắn

Để nhân bản giọng nói, hãy thu âm một người nói trong 10 đến 30 giây ở phòng yên tĩnh, tải bản thu lên công cụ nhân bản giọng nói, nhập văn bản rồi tạo giọng đọc. Chỉ nhân bản giọng của chính bạn hoặc của người đã đồng ý.

## Nhân bản giọng nói bằng AI hoạt động như thế nào?

Mô hình giọng nói nhận một mẫu giọng và một văn bản, rồi đọc văn bản đó bằng giọng tương tự. Có hai cách:

| | Nhân bản từ mẫu ngắn | Huấn luyện mô hình bằng giọng của một người |
|---|---|---|
| Tên gọi khác | Zero-shot, nhân bản tức thì | Tinh chỉnh, nhân bản chuyên nghiệp |
| Bản thu cần có | Vài giây | Thường từ hàng chục phút đến nhiều giờ |
| Khi nào xong | Ngay lập tức | Sau khi huấn luyện |
| Phù hợp với | Phần lớn công việc, bản nháp, nhiều giọng | Một giọng được dùng thường xuyên, cần giữ cả những nét tinh tế nhất |

Hướng dẫn này nói về cách thứ nhất.

## Bước 1. Xin phép

- Bạn không cần xin phép khi nhân bản giọng của chính mình. Nếu dùng giọng người khác, hãy xin họ đồng ý rõ ràng, tốt nhất là bằng văn bản.
- Thống nhất nơi sử dụng giọng nói, thời hạn sử dụng và cách xử lý nếu người đó đổi ý.
- Không bao giờ dùng bản sao để lừa người khác, mạo danh hoặc vượt qua xác thực bằng giọng nói.
- Hãy cho người nghe biết đây là giọng nói tổng hợp khi pháp luật hoặc nền tảng yêu cầu. Quy định mỗi nước một khác.

## Bước 2. Thu mẫu giọng

Mẫu giọng quan trọng hơn mọi thông số cài đặt: ngoài giọng nói, mô hình còn tái tạo cả tiếng ồn, tiếng vang và cảm xúc của người nói.

- [ ] Một người nói, không nhạc, không giọng khác
- [ ] Phòng yên tĩnh có ghế bọc nệm hoặc rèm vải, không phải bếp hay văn phòng trống
- [ ] Luôn giữ nguyên khoảng cách với micrô
- [ ] 10 đến 30 giây nói liên tục
- [ ] Nói theo cách bạn muốn giọng nhân bản thể hiện: muốn giọng nghe điềm tĩnh thì hãy nói điềm tĩnh khi thu mẫu
- [ ] Không bị vỡ tiếng: nếu nghe tiếng rè khi nói to, hãy lùi xa micrô
- [ ] Câu trọn vẹn, không bị cắt đầu hay cuối

Văn bản để đọc to, gồm một đoạn kể, một phần liệt kê và một câu hỏi:

> Sáng nay tôi đi bộ ra khu chợ ven sông. Người bán đã bày sẵn táo, bánh mì và hoa. Bạn có biết cảm giác khi một thành phố vừa mới thức dậy không? Tôi mua một ly cà phê, ngồi xuống ghế đá và chỉ lắng nghe.

Nếu đã có bản thu, hãy cắt lấy một đoạn không lẫn tạp âm bằng [ffmpeg](https://ffmpeg.org). Lệnh này bỏ qua 5 giây đầu, lấy 20 giây tiếp theo và lưu thành tệp WAV mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Nếu công cụ yêu cầu bản chép lời, hãy chép lại chính xác từng từ trong mẫu. Với nhiều mô hình, cách này giúp giọng nhân bản giống giọng gốc hơn.

## Bước 3. Chuẩn bị văn bản

- Khi cần đọc theo một cách cụ thể, hãy viết số, ngày tháng và từ viết tắt theo cách đọc: “hai mươi lăm phần trăm”, không phải “25%”.
- Dùng dấu câu để ngắt nghỉ. Tách những câu quá dài.
- Nếu công cụ đọc sai một tên lạ, hãy viết tên đó theo cách phát âm.
- Chia văn bản dài thành đoạn: khi có lỗi chỉ phải làm lại một đoạn, không phải cả bản thu.

## Bước 4. Tạo và kiểm tra

1. Bắt đầu với hai hoặc ba câu, đừng dùng cả văn bản.
2. Nghe bằng tai nghe: giọng có giống người đó không, có đủ từ không, nhấn giọng có đúng không?
3. Nếu giọng chưa giống, hãy đổi mẫu. Nếu công cụ đọc sai, hãy sửa văn bản.
4. Tạo phần còn lại và nghe hết trước khi đăng. Mô hình đôi khi bỏ sót hoặc lặp từ.

## Bước 5. Nói bằng ngôn ngữ khác

Nhiều mô hình nói được cả những ngôn ngữ không có trong mẫu. Trước tiên, bạn cần tự dịch văn bản sang ngôn ngữ đích hoặc để công cụ dịch giúp.

- Cách phát âm vẫn có thể ít nhiều chịu ảnh hưởng của ngôn ngữ gốc.
- Dịch máy có sai sót. Hãy nhờ người bản ngữ kiểm tra nội dung quan trọng.
- Chất lượng mỗi ngôn ngữ một khác, vì vậy hãy thử trước khi lên kế hoạch cho dự án.

## Vấn đề thường gặp và cách khắc phục

| Vấn đề | Nguyên nhân có thể | Cách xử lý |
|---|---|---|
| Giọng không giống | Mẫu ngắn, có tạp âm hoặc khác giọng thường ngày | Thu âm 20 đến 30 giây trong phòng yên tĩnh, nói như bình thường |
| Bản thu có tiếng xì hoặc tiếng vang | Trong mẫu đã có những âm này | Thu trong phòng yên tĩnh hơn, có ghế bọc nệm hoặc rèm vải |
| Đọc đều đều | Mẫu đều đều | Thu một mẫu sinh động hơn |
| Từ bị bỏ sót hoặc lặp lại | Câu hoặc đoạn quá dài | Rút ngắn rồi tạo lại phần đó |
| Đọc sai số | Chữ số và chữ viết tắt | Viết thành chữ |
| Giọng thay đổi giữa các phần | Mẫu hoặc mô hình khác nhau | Dùng một mẫu và một công cụ cho cả dự án |

## Cách chọn công cụ nhân bản giọng nói

Hãy đặt những câu hỏi này cho từng công cụ bạn so sánh:

1. **Ngôn ngữ.** Công cụ có hỗ trợ ngôn ngữ của bạn không? Bạn có thể nghe thử không?
2. **Mẫu.** Cần dài bao nhiêu, có phải huấn luyện không?
3. **Quyền riêng tư.** Ai nhận mẫu? Mẫu có được dùng để huấn luyện mô hình không? Bạn có xóa được mẫu không?
4. **Quyền sử dụng.** Có được dùng kết quả cho mục đích thương mại không?
5. **Giá.** Bạn trả phí thuê bao hay trả theo mức sử dụng? Số dư có hết hạn không?
6. **Sự đồng ý.** Công cụ có yêu cầu sự đồng ý của người nói không? Nếu không, đó là dấu hiệu đáng ngại.
7. **Triển khai.** Nếu bản thu phải được giữ trên máy chủ của bạn, bạn có thể tự chạy công cụ trên đó không?

### Dịch vụ của chúng tôi trả lời thế nào

[AI Voice Cloning](https://aivoicecloning.dev/vi) hỗ trợ 30 ngôn ngữ, dùng mẫu giọng dài từ 5 đến 30 giây và không dùng mẫu để huấn luyện mô hình. Bạn có thể xóa giọng bất cứ lúc nào. Mẫu chỉ được gửi đến dịch vụ xử lý giọng nói của đối tác nếu người dùng cho phép. [Điều khoản](https://aivoicecloning.dev/vi/terms) cho phép sử dụng thương mại. Phí được tính theo ký tự, qua gói đăng ký hoặc trả một lần. Tài khoản mới nhận 300 token miễn phí. Trang web và phần mềm phía máy chủ đều có mã nguồn mở. Bộ tổng hợp giọng nói không được cung cấp kèm theo.

## Hỏi và đáp

### Mẫu giọng nên dài bao nhiêu?

Để nhân bản từ mẫu ngắn, chỉ cần 10 đến 30 giây giọng nói rõ ràng, không lẫn tạp âm. Bản thu ngắn, rõ tiếng tốt hơn bản thu dài, nhiều tạp âm.

### Có thể nhân bản giọng nói miễn phí không?

Có. Bạn có thể chạy các mô hình giọng nói mở trên máy tính của mình, thường cần có card đồ họa tốt. Nhiều dịch vụ trực tuyến cũng có hạn mức miễn phí. Hãy xem giấy phép của mô hình trước khi dùng cho mục đích thương mại.

### Nhân bản giọng nói có hợp pháp không?

Tùy quốc gia và mục đích sử dụng. An toàn nhất là nhân bản giọng của chính bạn hoặc giọng mà bạn đã được phép dùng. Mạo danh và lừa đảo có thể dẫn đến rắc rối pháp lý. Hướng dẫn này không phải là tư vấn pháp lý.

### Nhân bản giọng nói khác gì chuyển văn bản thành giọng nói thông thường?

Công cụ chuyển văn bản thành giọng nói thông thường dùng các giọng có sẵn. Với công nghệ nhân bản giọng nói, bạn có thể cho công cụ đọc văn bản bằng giọng của một người cụ thể.

### Giọng nhân bản dùng vào việc gì?

- [Sách nói](https://aivoicecloning.dev/vi/use-cases/audiobooks)
- [Chăm sóc khách hàng](https://aivoicecloning.dev/vi/use-cases/customer-support)
- [Video và trò chơi](https://aivoicecloning.dev/vi/use-cases/video-and-games)
- [Trợ lý cá nhân](https://aivoicecloning.dev/vi/use-cases/assistants)
- [Blog và podcast](https://aivoicecloning.dev/vi/use-cases/content-creators)
- [Quảng cáo](https://aivoicecloning.dev/vi/use-cases/advertising)

## Sửa lỗi

Bạn thấy lỗi hoặc biết cách tốt hơn? Hãy gửi báo lỗi hoặc đề xuất trong mục Issues.
