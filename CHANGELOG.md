# Nhật ký phát hành

Ghi lại các thay đổi đáng chú ý của Taskify theo từng phiên bản. Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), đánh số phiên bản theo [Semantic Versioning](https://semver.org/lang/vi/).

## [Chưa phát hành]

### Sửa lỗi

- Bấm đúp hoặc hai người cùng thao tác (đăng ký đề tài, lập/vào nhóm, nộp nguyện vọng, chấm điểm mốc, chấm bảo vệ, xếp đề tài theo nguyện vọng) không còn báo "Dữ liệu không hợp lệ hoặc bị trùng"; lần sau nhận đúng lý do hoặc cập nhật điểm bình thường. CSDL chạy ở mức cô lập READ COMMITTED.
- Lỗi khi hiển thị một trang không còn làm trắng cả ứng dụng. Ngay sau khi máy chủ cập nhật bản mới, trang tự tải lại một lần thay vì đứng im.
- Mở liên kết (vd. trong email thông báo) khi chưa đăng nhập hoặc phiên hết hạn: đăng nhập xong quay lại đúng trang đó. Đường dẫn không tồn tại hiện trang "Không tìm thấy trang".
- Biểu tượng nhận đúng cỡ đã đặt trong giao diện (trước đây mọi biểu tượng luôn 24px).

### Thay đổi

- Phông chữ và biểu tượng nằm sẵn trong ứng dụng, không tải từ Google Fonts nữa; phông biểu tượng từ 1,1 MB còn 20 KB. CSP bỏ hai tên miền của Google. Thêm biểu tượng mới: `node scripts/sync-fonts.mjs`.
- Đăng nhập xong mọi vai trò về trang Tổng quan (trước đây giảng viên về trang duyệt đăng ký).
- Service worker chỉ giữ 150 tệp tĩnh gần nhất.
- Kiểm thử luồng nghiệp vụ đầy đủ `scripts/flow-test.mjs` (17 bước: nhóm, nguyện vọng, tiêu chí chấm, hội đồng, hồ sơ, iCal, bấm đúp) chạy trong CI.
- Cập nhật thư viện: ShedLock 7.13, axios 1.23, Vite 8.4.5, plugin-react 6.4, jsdom 31.

## [1.0.1] - 2026-12-21

### Bảo mật

- Sinh viên chỉ xem được đề tài của các đợt đang gắn với lớp mình, cộng đề tài mình đã đăng ký (kể cả sau khi đổi lớp). Trước đây danh sách và trang chi tiết đề tài hiện đề tài của mọi đợt. Đề tài ngoài phạm vi trả 404.

### Thay đổi

- Phát hành theo ý chủ dự án: merge vào `main` luôn triển khai lên máy chủ, nhưng chỉ tạo tag và GitHub Release khi số phiên bản được nâng bằng `scripts/bump-version.sh`.
- `scripts/restore.sh` xóa hẳn database trước khi nạp bản sao lưu, để bảng do bản mới tạo không sót lại.
- Cập nhật thư viện: axios 1.22, react-router-dom 7.18, eslint 10.17, Tailwind postcss 4.3.5 và các bản vá khác ở frontend; dotenv-java 3.3.0, Maven wrapper 3.10.3; actions/upload-artifact 7 trong CI.

## [1.0.0] - 2026-12-20

Bản hoàn chỉnh đầu tiên, đang chạy tại https://taskifyvn.id.vn. Gồm đợt nâng cấp nền tảng, giao diện mới "Sổ đồ án" và các chức năng còn thiếu cho trọn một đợt đồ án, cộng với toàn bộ phần sửa lỗi nghiệp vụ và củng cố kỹ thuật làm từ sau `v0.2.0-security`.

### Thêm mới

- **Nhóm sinh viên:** đợt có thể chọn làm cá nhân hoặc theo nhóm (2 đến 5 người). Sinh viên lập nhóm, mời bạn bằng mã; nhóm trưởng đăng ký và giảng viên duyệt cả nhóm. Điểm vẫn chấm riêng từng thành viên.
- **Đăng ký theo nguyện vọng:** sinh viên chọn 3 đề tài theo thứ tự, khoa bấm xếp tự động (xét lần lượt nguyện vọng 1 đến 3, ai nộp trước xét trước).
- **Tiêu chí chấm theo mốc:** giảng viên chia điểm 10 của mốc thành các tiêu chí, sinh viên xem trước, giảng viên chấm từng tiêu chí.
- **Hội đồng bảo vệ và phản biện:** khoa lập hội đồng và phân phản biện, giảng viên chấm bảo vệ, biên bản in được, sinh viên xem lịch bảo vệ. Điểm bảo vệ là trung bình điểm hướng dẫn, phản biện và hội đồng.
- **Hàng đợi việc của giảng viên:** gom đăng ký chờ duyệt, bài nộp chưa chấm và báo cáo chưa nhận xét của mọi đề tài, đánh dấu việc chờ từ 3 ngày.
- **Hồ sơ đồ án:** trang in hoặc lưu PDF gom đề tài, sinh viên, điểm từng mốc, báo cáo và kết quả bảo vệ.
- **Đồng bộ lịch iCal:** đường dẫn riêng cho từng người để thêm mốc, hạn và lịch bảo vệ vào Google Calendar, Outlook hoặc lịch điện thoại.
- **Cài như ứng dụng (PWA) và thông báo đẩy:** bật thông báo trên từng thiết bị ở Hồ sơ, mục Thông báo. Cần cặp khóa VAPID khi triển khai (`scripts/gen-vapid.mjs`).
- **Đăng nhập bằng tài khoản trường:** OpenID Connect với PKCE, tự ghép với tài khoản có sẵn theo email. Bật bằng các biến `SSO_*`.
- **Triển khai production có HTTPS:** `docker-compose.prod.yml` với Caddy tự lấy chứng chỉ Let's Encrypt, `scripts/prod-env.sh` điền `.env`, `scripts/backup.sh` và `scripts/restore.sh` để sao lưu và khôi phục.
- **Triển khai và phát hành tự động:** mỗi lần merge vào `main` và CI xanh, GitHub Actions sao lưu, cập nhật máy chủ, kiểm tra trang thật, rồi gắn tag phiên bản và tạo GitHub Release (`.github/workflows/deploy.yml`, `scripts/deploy.sh`, `scripts/release-notes.sh`).
- **Kiểm thử E2E bằng Playwright** chạy trong CI cùng smoke test toàn luồng, chụp ảnh các màn chính theo vai trò (sáng, tối, điện thoại) và báo trang nào tràn ngang.
- Script bash và `Makefile` cho Linux, macOS và WSL, song song với script PowerShell.
- Từ các giai đoạn trước: nộp bài và chấm điểm theo mốc, bảng số liệu theo vai trò, nhật ký hệ thống, nhập sinh viên và giảng viên từ Excel, cài đặt email thông báo và thư tổng hợp hằng ngày, lịch học thuật, kênh thảo luận nhóm, giám sát bằng Prometheus + Grafana, chạy nhiều backend với RabbitMQ.

### Thay đổi

- **Giao diện "Sổ đồ án":** bảng màu mới cho chế độ sáng và tối (mọi cặp chữ và nền đạt WCAG AA), phông Be Vietnam Pro thay Manrope và Inter, chữ thường tối thiểu 13px, bo góc 3 cấp, bộ thành phần dùng chung (nút, nhãn trạng thái, khung tải, hộp xác nhận).
- **Tổng quan mới:** mở bằng việc cần làm tiếp; sinh viên có lộ trình mốc, giảng viên có hàng đợi việc.
- **Bảng tiến độ Kanban** dùng được bằng bàn phím và cảm ứng, có bộ lọc và khung chi tiết từng thẻ.
- **Chấm điểm theo mốc** có khung chấm bên cạnh và nút "Lưu và sang bài tiếp".
- Chế độ giao diện Theo máy, Sáng, Tối có nút chuyển trên thanh trên.
- Menu có đủ lối vào theo vai trò; trang đầu là Tổng quan.
- Hộp xác nhận riêng thay `window.confirm`, ô tìm kiếm không gọi API mỗi lần gõ phím.
- Ô mật khẩu có nút hiện hoặc ẩn; nhập lại mật khẩu không khớp thì báo ngay và máy chủ cũng từ chối.
- **Backend:** Spring Boot 3.5.16 lên 4.2.1 (Spring 7, Security 7, Jackson 3, Hibernate 7); package Java đổi từ `com.doanltmmt.Backend` sang `com.taskify` (ADR-0012).
- **Frontend:** Vite 8 chính thức thay `rolldown-vite`, `@vitejs/plugin-react` 6, Node.js 24 LTS.
- **Docker:** backend chạy bằng user thường; cổng MySQL và backend chỉ mở trên máy chủ; nginx 1.30 có nén gzip.
- Mockup giao diện và sơ đồ nghiệp vụ gom vào `docs/design/` và `docs/business/`.
- Từ các giai đoạn trước: Flyway quản lý schema, access token 15 phút kèm refresh token xoay vòng trong cookie HttpOnly, phân trang API danh sách, định dạng lỗi API chung, ứng dụng chạy giờ Việt Nam (CSDL vẫn lưu UTC), khóa điểm khi đợt đóng và quy trình chấm lại có duyệt.

### Sửa lỗi

- Trang Quản trị khoa và Nhật ký hệ thống không còn kéo ngang được trên điện thoại.
- Chữ "i" không còn mất dấu chấm trong ô nhập; lời chào không còn gọi "viên" với tài khoản Quản trị viên.
- Bỏ nhãn học kỳ và năm viết cứng trên giao diện.

### Bảo mật

- Gỡ bản dump CSDL demo `backup.sql` khỏi repo.
- Sửa các cảnh báo CodeQL: lưu thông tin nhạy cảm trong `localStorage`, XSS qua DOM ở trang sơ đồ kiến trúc, ReDoS khi chuyển email sang văn bản thường.
- Vá lỗ hổng phụ thuộc npm (`npm audit` còn 0 lỗ hổng).
- Mật khẩu và token trong test sinh ngẫu nhiên mỗi lần chạy, không còn chuỗi cố định.

## [0.2.0-security] - 2026-10-22

Đóng Giai đoạn 1: vá bảo mật (đăng nhập 2 bước với OTP, chống dò mật khẩu, thu hồi token, kiểm tra quyền theo đối tượng, kiểm tra file tải lên, bảo vệ WebSocket, bỏ đăng ký công khai, header bảo mật và CSP).

## [0.1.0-baseline] - 2026-09-25

Đóng Giai đoạn 0: khôi phục môi trường chạy và đo hiện trạng ban đầu.

[1.0.1]: https://github.com/NguyenTanSang2210/Taskify/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/NguyenTanSang2210/Taskify/compare/v0.2.0-security...v1.0.0
[0.2.0-security]: https://github.com/NguyenTanSang2210/Taskify/compare/v0.1.0-baseline...v0.2.0-security
[0.1.0-baseline]: https://github.com/NguyenTanSang2210/Taskify/releases/tag/v0.1.0-baseline
