-- P5-B4: hội đồng bảo vệ và phản biện.
-- Quản trị khoa lập hội đồng (thành viên: chủ tịch, thư ký, ủy viên), xếp đề tài vào hội đồng kèm giảng viên phản biện
-- và giờ bảo vệ. Mỗi thành viên hội đồng chấm từng sinh viên (COUNCIL), giảng viên phản biện chấm riêng (REVIEWER).
CREATE TABLE IF NOT EXISTS `defense_committees` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `workspace_id` bigint NOT NULL,
  `name` varchar(150) NOT NULL,
  `location` varchar(150) DEFAULT NULL,
  `defense_at` datetime(6) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_defense_committee_workspace` (`workspace_id`),
  CONSTRAINT `fk_defense_committee_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `defense_committee_members` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `committee_id` bigint NOT NULL,
  `lecturer_id` bigint NOT NULL,
  `role` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_defense_member` (`committee_id`, `lecturer_id`),
  KEY `idx_defense_member_lecturer` (`lecturer_id`),
  CONSTRAINT `fk_defense_member_committee` FOREIGN KEY (`committee_id`) REFERENCES `defense_committees` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_defense_member_lecturer` FOREIGN KEY (`lecturer_id`) REFERENCES `lecturers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Mỗi đề tài thuộc tối đa một hội đồng.
CREATE TABLE IF NOT EXISTS `defense_topics` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `committee_id` bigint NOT NULL,
  `topic_id` bigint NOT NULL,
  `reviewer_id` bigint DEFAULT NULL,
  `slot_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_defense_topic` (`topic_id`),
  KEY `idx_defense_topic_committee` (`committee_id`),
  KEY `idx_defense_topic_reviewer` (`reviewer_id`),
  CONSTRAINT `fk_defense_topic_committee` FOREIGN KEY (`committee_id`) REFERENCES `defense_committees` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_defense_topic_topic` FOREIGN KEY (`topic_id`) REFERENCES `topics` (`id`),
  CONSTRAINT `fk_defense_topic_reviewer` FOREIGN KEY (`reviewer_id`) REFERENCES `lecturers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `defense_scores` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `defense_topic_id` bigint NOT NULL,
  `student_id` bigint NOT NULL,
  `grader_id` bigint NOT NULL,
  `kind` varchar(20) NOT NULL,
  `score` double NOT NULL,
  `comment` text,
  `graded_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_defense_score` (`defense_topic_id`, `student_id`, `grader_id`, `kind`),
  KEY `idx_defense_score_student` (`student_id`),
  CONSTRAINT `fk_defense_score_topic` FOREIGN KEY (`defense_topic_id`) REFERENCES `defense_topics` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_defense_score_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  CONSTRAINT `fk_defense_score_grader` FOREIGN KEY (`grader_id`) REFERENCES `lecturers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
