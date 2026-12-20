# Architecture Decision Records

Mỗi file ghi một quyết định: bối cảnh, lựa chọn và hệ quả. Quyết định đã chấp nhận không sửa nội dung; nếu đổi ý thì viết ADR mới và đánh dấu ADR cũ là *Bị thay thế bởi …*.

| ADR | Quyết định | Mã | Trạng thái |
|---|---|---|---|
| [ADR-0001](0001-nhieu-sinh-vien-moi-de-tai.md) | Một đề tài nhận nhiều sinh viên độc lập theo capacity | D-01 | Đã chấp nhận |
| [ADR-0002](0002-tat-dang-ky-cong-khai.md) | Tắt đăng ký tài khoản công khai | D-02 | Đã chấp nhận |
| [ADR-0003](0003-access-token-ngan-han-refresh-cookie.md) | Access token 15 phút trong bộ nhớ + refresh token cookie HttpOnly | D-03 | Đã chấp nhận |
| [ADR-0004](0004-viet-lai-lich-su-git.md) | Xóa file cá nhân khỏi lịch sử git | D-04 | Đã chấp nhận |
| [ADR-0005](0005-hoan-tinh-nang-hoc-phi.md) | Tạm hoãn tính năng Học phí | D-05 | Đã chấp nhận |
| [ADR-0006](0006-ten-du-an-taskify.md) | Tên chính thức là Taskify | D-06 | Đã chấp nhận |
| [ADR-0007](0007-xoa-project-permission.md) | Xóa tính năng ProjectPermission | D-07 | Đã chấp nhận |
| [ADR-0008](0008-khoa-diem-va-cham-lai.md) | Khóa điểm khi đợt kết thúc, mở khóa qua yêu cầu chấm lại | D-08 | Đã chấp nhận |
| [ADR-0009](0009-flyway-quan-ly-schema.md) | Flyway quản lý schema thay cho ddl-auto | P3-01 | Đã chấp nhận |
| [ADR-0010](0010-dinh-dang-loi-api-chung.md) | Một định dạng lỗi cho toàn bộ API | P3-03 | Đã chấp nhận |
| [ADR-0011](0011-chay-nhieu-instance.md) | Chạy nhiều instance: RabbitMQ cho realtime, kênh riêng theo id, ShedLock, bộ đếm dùng chung | P4-10 | Đã chấp nhận |
| [ADR-0012](0012-doi-package-java-sang-com-taskify.md) | Đổi package Java sang `com.taskify` (giữ tên DB) | — | Đã chấp nhận |
