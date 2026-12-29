# Kính Sớ 2.9.0

**Mic thường** dùng tính năng của trình duyệt và có thể cần mạng. **Zipformer 30M** là lựa chọn ưu tiên khi đã tải. Chọn **Zipformer 150M** để thử tên khó. Có thể thử riêng **Gipformer 68M** hoặc **Telegram TinyASR** tiếng Việt. Chạm tên mic và tải gói qua Wi-Fi, mỗi gói chỉ tải khi bạn chọn. Ba gói đầu dùng chung thư viện khoảng 17 MB. Khi máy đã có 30M, 150M cần thêm 158 MB, Gipformer 74 MB. TinyASR dùng riêng khoảng 40 MB, không cần tài khoản Telegram. Không gói nào trong bốn gói này gửi âm thanh đi. Gói 78M cũ được dọn khi ứng dụng cập nhật, không ảnh hưởng gói Zipformer đã cài. Để thử cùng bản ghi, cài ít nhất hai gói, chọn mic chạy trước, bật **So sánh cùng bản ghi** và đọc tối đa 30 giây. Từ ba gói trở lên, dùng **Chọn mic** để chỉ chạy những gói cần thử. Xem chữ gốc, soát tên và năm sinh, bấm **Dùng bản này** để thêm kết quả. Đóng để giữ nguyên nội dung. Gỡ từng gói trong **Dữ liệu → Cài đặt và ngoại tuyến**.

Giấy phép mô hình · [Zipformer 30M](https://huggingface.co/hynt/Zipformer-30M-RNNT-6000h) ([ONNX](https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09)) và [Zipformer 150M](https://huggingface.co/hynt/ZipFormer-150M-CR-CTC-RNNT-6000h) của hynt dùng [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/). [Gipformer 1.5](https://huggingface.co/g-group-ai-lab/gipformer1.5-68M-rnnt) của G-Group AI Lab dùng [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Ba gói trên chỉ dùng phi thương mại và chạy với sherpa-onnx 2.0.4. [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) dùng Apache 2.0 và [bộ chạy riêng](https://github.com/dkaraush/tinyasr/tree/c2e03f26442ab2e4b9e14c3919a85eede2f86d84). Các tệp mô hình được tải nguyên bản. Gợi ý AI chỉ nhận đoạn chữ bạn xác nhận. Trình duyệt có thể xóa gói khi thiếu dung lượng.

Cập nhật không xóa sổ hay bản nháp. Chọn **Tải bản sao lưu** rồi kiểm tra tệp trong thư mục tải xuống. Khi cần khôi phục, chọn **Dữ liệu → Nhập hộ từ tệp** và đánh dấu **Khôi phục bản nháp** khi ô nhập đang trống. Bản sao cá nhân không chứa sổ nhóm.

Trong **Dữ liệu → Cài đặt và ngoại tuyến**, kiểm tra trạng thái ứng dụng, cài lên thiết bị và tải gói in trước khi mất mạng. Hãy mở ứng dụng đã cài khi còn mạng để chuẩn bị các gói. Sao lưu riêng dữ liệu cá nhân và nhóm.

Nhập từ ảnh chạy trên thiết bị. Với chữ viết tay, chọn riêng một dòng hoặc tối đa 10 dòng tách rõ và soát từng kết quả với ảnh. Nhập giọng nói phụ thuộc trình duyệt, hỗ trợ lệnh “xuống dòng”, “hộ tiếp theo” và “dấu phẩy”.

Khi nhập nhanh, có thể đọc “vợ tôi tên là…”, “sinh năm hai nghìn sáu” hoặc “nhà ở số năm ngõ mười hai”. Nếu chỉ đọc “sinh năm 06”, chọn năm đầy đủ khi được hỏi. Chọn **Tự sửa đoạn này** nếu gợi ý chưa đúng. Phần phân tích văn bản chạy trên thiết bị.

Bấm **Gợi ý AI** dưới ô Nội dung để xem phần chữ sẽ gửi tới Cloudflare Workers AI. Bôi đen một đoạn nếu chỉ muốn gửi đoạn đó. Bấm **Gửi cho AI**, đối chiếu với bản gốc, sửa trực tiếp rồi chọn **Dùng và tách** hoặc **Giữ bản gốc**. Hồ sơ chỉ được lưu khi bạn bấm **Lưu hộ**. Nút **Tách thông tin** xử lý văn bản trên thiết bị, kể cả khi hết lượt AI. AI chỉ dùng trên website, cần mạng.

Chọn ngày dương để đổi sang âm lịch Việt Nam. Hãy kiểm tra tháng nhuận vì sổ Excel gốc không có trường riêng cho tháng nhuận.

Chọn hộ trong Sổ gia đình, đánh dấu mẫu rồi chọn Lập lô. Mỗi phần gồm tối đa 20 trang cùng khổ giấy. Đánh dấu Đã in hoặc Đã nhận sau khi xác nhận thực tế.

Từ điển cá nhân, hồ sơ và mẫu yêu thích có thể sao lưu trong tệp JSON. Lịch sử tạo PDF và mở hộp thoại in chỉ lưu trên trình duyệt hiện tại.

Mỗi hộ có thể ghi tối đa 30 dòng Tiến mã và 10 dòng Tụng kinh. Mục Hán Nôm cho phép xác nhận tên dùng khi xem, in hoặc tải PDF. Sổ Excel dùng từ điển riêng. Chọn 300 dpi cho chữ nhỏ hoặc 225 dpi để tiết kiệm bộ nhớ.

[Mở ứng dụng trên máy tính hoặc điện thoại](https://vaxb1910.github.io/kinh-so-web/)

Bạn có thể nhập hộ gia đình, tra 34.132 mục từ điển và chọn từ 750 mẫu thuộc ba bộ Quốc Ngữ, Nho và Song Ngữ.

Chọn **Dùng ví dụ** rồi **Tách thông tin** để thử. Hãy soát lại họ tên, địa chỉ, chữ Hán Nôm và ngày cúng trước khi lưu. Lưu hộ, chọn mẫu và bấm **Xem sớ và in**. Tải PDF hoặc in trực tiếp trên trình duyệt, mỗi hộ một trang. Bạn cũng có thể tải riêng sổ Excel để chỉnh sửa.

Chế độ cá nhân lưu tại trình duyệt. Trong mục Nhóm, phiếu được gửi lên Cloudflare khi bạn chọn chia sẻ. Giữ kín mã truy cập và sao lưu riêng từng sổ. Tệp sao lưu có thông tin riêng tư. Không đưa hồ sơ thật, sổ đã điền hoặc tệp sao lưu lên GitHub. Tính năng giọng nói tùy thuộc trình duyệt và có thể gửi âm thanh tới nhà cung cấp dịch vụ. Bạn có thể gõ nếu cần giữ kín nội dung.

Kho này chỉ chứa bản web phát hành, mẫu trắng và từ điển. Xem [thông tin giấy phép thư viện và phông chữ](LICENSES.txt).
