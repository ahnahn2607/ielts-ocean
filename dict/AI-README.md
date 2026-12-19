# Mossy Dictation AI

Máy xử lý nằm trong GitHub Actions, dùng Faster Whisper (base.en, CPU int8). Không cần API key, không đổi gói Firebase Spark. Runner tiêu chuẩn của repo công khai không tính phí phút chạy theo chính sách GitHub hiện tại.

## Quy trình

1. Người quản lý thêm nguồn đã có quyền tái sử dụng transcript vào hàng đợi `dict/ai-queue.json`, hoặc chạy workflow **Mossy Dictation AI** qua GitHub Actions.
2. Worker lấy file audio/video gốc được phép dùng, nhận dạng tiếng Anh và ghi VTT có mốc thời gian.
3. Workflow lưu VTT và metadata nguồn, cập nhật `dict/index.json`. Web tự hiển thị bài chấm tự động.
4. File VTT có sẵn không bị ghi đè. Các video đã thành công không chạy lại. Lỗi được ghi vào `dict/ai-status.json` và không thử lại liên tục nếu nguồn không đổi. Có thể chọn retry để xử lý lại sau khi sửa lỗi.

## Định dạng hàng đợi

```json
[
  {
    "video_id": "abcdefghijk",
    "media_url": "https://example.com/original-recording.mp3",
    "rights": "owned",
    "credit": "Tên tác giả, nguồn và căn cứ cho phép đăng transcript công khai"
  }
]
```

Đây chỉ là ví dụ cấu trúc, không phải nguồn thật. Mỗi mục phải có mã video YouTube thật và file âm thanh của chính đoạn video đó, cùng mốc bắt đầu và thời lượng. `rights` nhận một trong bốn giá trị `owned`, `cc-by`, `public-domain`, `written-permission`. URL phải là HTTPS trực tiếp, công khai, không chứa token, thông tin đăng nhập hay tham số truy vấn. Không đưa file riêng tư, dữ liệu học sinh hoặc nguồn chưa có quyền vào repo công khai. Không tải âm thanh từ endpoint YouTube.

Mỗi lượt xử lý tối đa 2 video, mỗi file tối đa 160 MiB hoặc 120 phút. Hàng đợi chạy khi có thay đổi, định kỳ mỗi 6 tiếng và có thể chạy tay. AI nhận dạng sai tên riêng, từ lóng hoặc giọng khó; khi chưa được giáo viên soát, giao diện ghi rõ là phụ đề AI.

## Kiểm tra

```sh
python -m unittest discover -s tools -p test_transcribe_queue.py
python tools/transcribe_queue.py --validate-only
```

Trong Actions có lựa chọn `smoke_test` để thử mô hình Whisper thật trên audio tổng hợp riêng, không đưa audio hoặc transcript kiểm thử vào thư viện.
