# Kính Sớ 2.7.0

**Mic thường** dùng tính năng của trình duyệt và có thể cần mạng. **Zipformer 30M** (51 MB) và **PhoWhisper** [Small](https://huggingface.co/pdnhan/PhoWhisper-small-mobile) (320 MB), [Medium](https://huggingface.co/pdnhan/PhoWhisper-medium-mobile) (864 MB), [Large](https://huggingface.co/pdnhan/PhoWhisper-large-mobile) (1,67 GB) chạy trên máy, tối đa 30 giây mỗi lượt. Chọn PhoWhisper rồi bấm từng cỡ để tải qua Wi-Fi. Nếu mất mạng khi tải Medium hoặc Large, chọn **Tải tiếp** để giữ những phần đã lưu. Medium và Large có thể vượt giới hạn bộ nhớ của điện thoại. Lưu công việc trước khi thử. Khi đã cài từ hai gói, chọn một mic ngoại tuyến rồi bật **So sánh cùng bản ghi**. Đọc một lần rồi dừng. Máy chạy lần lượt các gói đã cài, hiển thị thời gian mở và nhận giọng riêng. Có thể bỏ qua một lượt. Bấm **Dùng bản này** để thêm một kết quả và dừng các lượt còn lại. Đóng để giữ nguyên nội dung. [Zipformer của hynt](https://huggingface.co/hynt/Zipformer-30M-RNNT-6000h) dùng [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/), chỉ dùng phi thương mại. Các tệp [ONNX](https://huggingface.co/csukuangfj2/sherpa-onnx-zipformer-vi-30M-int8-2026-02-09) tải nguyên bản, chạy bằng sherpa-onnx 2.0.4. Sau khi cài, mở lại trang để ưu tiên PhoWhisper và dùng nhiều luồng trên trình duyệt hỗ trợ. Kính Sớ không gửi âm thanh đến Cloudflare. Gợi ý AI chỉ nhận đoạn chữ bạn xác nhận, tham khảo họ và tên Việt Nam rồi nhắc kiểm tra nếu tên, quan hệ hoặc năm sinh có dấu hiệu thay đổi. Xem hoặc gỡ gói trong Dữ liệu → Cài đặt và ngoại tuyến. Các gói [PhoWhisper của VinAI](https://github.com/VinAIResearch/PhoWhisper) dùng ONNX INT8, Transformers.js 3.8.1 và ONNX Runtime Web. Trình duyệt có thể xóa gói khi thiếu dung lượng.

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
