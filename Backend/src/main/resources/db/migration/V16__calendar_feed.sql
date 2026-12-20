-- P5-C2: đường dẫn lịch riêng (iCal) để Google Calendar, Outlook, lịch điện thoại tự đồng bộ. Chỉ lưu mã băm SHA-256
-- của mã bí mật trong đường dẫn; tạo lại thì đường dẫn cũ hết hiệu lực.
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'users' AND column_name = 'calendar_token_hash') = 0,
  'ALTER TABLE `users` ADD COLUMN `calendar_token_hash` varchar(64) NULL, ADD UNIQUE KEY `uk_users_calendar_token` (`calendar_token_hash`)', 'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
