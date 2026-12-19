-- P5-B5: đăng ký theo nguyện vọng. Đợt chọn DIRECT (sinh viên đăng ký, giảng viên duyệt — như cũ) hoặc PREFERENCE
-- (sinh viên / nhóm trưởng xếp tối đa 3 đề tài theo thứ tự, khoa chạy xếp đề tài tự động).
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'workspaces' AND column_name = 'registration_mode') = 0,
  'ALTER TABLE `workspaces` ADD COLUMN `registration_mode` varchar(20) NOT NULL DEFAULT ''DIRECT''', 'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS `topic_preferences` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `workspace_id` bigint NOT NULL,
  `student_id` bigint NOT NULL,
  `team_id` bigint DEFAULT NULL,
  `topic_id` bigint NOT NULL,
  `rank_no` int NOT NULL,
  `submitted_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_preference_rank` (`workspace_id`, `student_id`, `rank_no`),
  UNIQUE KEY `uk_preference_topic` (`workspace_id`, `student_id`, `topic_id`),
  KEY `idx_preference_topic` (`topic_id`),
  CONSTRAINT `fk_preference_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`),
  CONSTRAINT `fk_preference_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  CONSTRAINT `fk_preference_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_preference_topic` FOREIGN KEY (`topic_id`) REFERENCES `topics` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
