-- P5-B1: nhóm sinh viên làm chung một đề tài.
-- Đợt chọn chế độ đăng ký: INDIVIDUAL (mặc định, như cũ) hoặc TEAM (nhóm trưởng đăng ký cho cả nhóm).
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'workspaces' AND column_name = 'team_mode') = 0,
  'ALTER TABLE `workspaces` ADD COLUMN `team_mode` varchar(20) NOT NULL DEFAULT ''INDIVIDUAL'', ADD COLUMN `max_team_size` int NOT NULL DEFAULT 3', 'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS `teams` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `workspace_id` bigint NOT NULL,
  `name` varchar(120) NOT NULL,
  `leader_id` bigint NOT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_team_workspace` (`workspace_id`),
  CONSTRAINT `fk_team_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`),
  CONSTRAINT `fk_team_leader` FOREIGN KEY (`leader_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Mỗi sinh viên thuộc tối đa một nhóm trong một đợt (khóa duy nhất theo đợt).
CREATE TABLE IF NOT EXISTS `team_members` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `team_id` bigint NOT NULL,
  `workspace_id` bigint NOT NULL,
  `student_id` bigint NOT NULL,
  `joined_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_team_member_workspace_student` (`workspace_id`, `student_id`),
  KEY `idx_team_member_team` (`team_id`),
  KEY `idx_team_member_student` (`student_id`),
  CONSTRAINT `fk_team_member_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_team_member_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`),
  CONSTRAINT `fk_team_member_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `team_invitations` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `team_id` bigint NOT NULL,
  `student_id` bigint NOT NULL,
  `status` varchar(20) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `responded_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_team_invitation_team` (`team_id`),
  KEY `idx_team_invitation_student` (`student_id`, `status`),
  CONSTRAINT `fk_team_invitation_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_team_invitation_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Đăng ký theo nhóm: mỗi thành viên vẫn có một dòng đăng ký (điểm cá nhân), cùng team_id.
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'topic_registration' AND column_name = 'team_id') = 0,
  'ALTER TABLE `topic_registration` ADD COLUMN `team_id` bigint NULL, ADD KEY `idx_registration_team` (`team_id`), ADD CONSTRAINT `fk_registration_team` FOREIGN KEY (`team_id`) REFERENCES `teams` (`id`) ON DELETE SET NULL', 'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
