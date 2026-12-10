# mossy English · giao diện web

Bộ HTML/CSS tĩnh của bốn trang, chuyển từ bản thiết kế trên canvas. Mở thẳng file `index.html` bằng trình duyệt là xem được, không cần cài gì thêm.

## Các trang

| File | Trang |
|---|---|
| `index.html` | Tổng quan |
| `vocab.html` | Từ vựng |
| `dictation.html` | Dictation |
| `login.html` | Đăng nhập |

## Màu theo chức năng

Mọi màu trong các trang đều lấy từ biến CSS trong `assets/css/tokens.css`. Mỗi biến là một vai trò chứ không phải một màu cụ thể, ví dụ `--chinh` là tiêu đề và nút chính, `--chua-gap` chỉ dùng cho lỗi cần chữa gấp. Nhờ vậy muốn đổi màu cả web thì chỉ sửa một file này.

Bản hồng để dự phòng nằm ở `assets/css/tokens-hong.css`, dùng đúng các tên biến đó. Muốn chuyển sang bản hồng thì đổi `tokens.css` thành `tokens-hong.css` trong thẻ `<head>` của từng trang.

## Ảnh

Ảnh komorebi, ảnh rêu, mặt nước và nền mờ trong `assets/img/` đều do Claude tạo bằng code, lưu dạng WebP cho nhẹ. Sau này có ảnh chụp thật thì thay file cùng tên là xong.

## Việc Sơn cần làm khi nối vào web thật

- Các trang đang dùng số liệu mẫu (điểm, chuỗi ngày học, danh sách bài). Chỗ nào là dữ liệu thì cần thay bằng dữ liệu thật từ backend.
- Nút bấm và form mới có giao diện, chưa gắn xử lý (đăng nhập, kiểm tra đáp án, phát video).
- Phông chữ tải từ Google Fonts: Lexend, Ole, Source Serif 4, Be Vietnam Pro, VT323.
- Phần lớn style đang viết thẳng trong thẻ (inline). Nếu web dùng React hay framework khác thì nên tách dần thành component, nhưng vẫn giữ các biến màu trong `tokens.css`.
