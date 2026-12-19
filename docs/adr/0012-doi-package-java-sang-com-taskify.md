# ADR-0012: Đổi package Java sang `com.taskify`

- **Trạng thái:** Đã chấp nhận (thay một phần ADR-0006)
- **Ngày:** 19/12/2026

## Bối cảnh

ADR-0006 giữ package `com.doanltmmt.Backend` vì đổi tên phải sửa toàn bộ mã. Tên này còn từ mã môn học, có chữ hoa
trái quy ước Java và không nói gì về sản phẩm. Đợt nâng Spring Boot 4.2 đã phải sửa import ở nhiều file, nên đây là
lúc đổi tên ít tốn công nhất.

## Quyết định

- Package gốc: `com.taskify` (vd. `com.taskify.service`, `com.taskify.security`); `groupId` Maven `com.taskify`.
- `spring.application.name=taskify-backend`.
- **Vẫn giữ** tên database `doan_ltmmt` và user MySQL `ktpm` như ADR-0006: đổi chúng phải di chuyển dữ liệu và volume.

## Hệ quả

- Không ảnh hưởng dữ liệu hay API; chỉ đổi tên lớp đầy đủ trong log (vd. `c.t.service.MailDispatcher`).
- Ngưỡng JaCoCo cho gói service áp dụng cho `com.taskify.service`.
