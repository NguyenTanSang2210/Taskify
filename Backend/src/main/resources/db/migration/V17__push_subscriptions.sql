-- P5-C1: thông báo đẩy (Web Push) — mỗi trình duyệt / điện thoại người dùng bật thông báo là một dòng. Khóa công khai
-- p256dh và auth do trình duyệt cấp để mã hóa nội dung; dịch vụ đẩy báo 404/410 thì xóa dòng.
CREATE TABLE IF NOT EXISTS `push_subscriptions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `endpoint` varchar(1024) NOT NULL,
  `endpoint_hash` varchar(64) NOT NULL,
  `p256dh` varchar(128) NOT NULL,
  `auth` varchar(64) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `last_success_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_push_endpoint` (`endpoint_hash`),
  KEY `idx_push_user` (`user_id`),
  CONSTRAINT `fk_push_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
