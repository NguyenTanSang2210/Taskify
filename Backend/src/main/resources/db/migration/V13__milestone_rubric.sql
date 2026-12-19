-- P5-B3: tiêu chí chấm của mốc (sinh viên xem trước khi nộp) và điểm từng tiêu chí khi chấm.
-- Lưu dạng JSON: rubric = [{title, description, maxScore}], criteria_scores = bản chụp [{title, maxScore, score}] lúc chấm
-- (giảng viên sửa tiêu chí sau đó không làm sai điểm đã chấm).
SET @ddl = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'milestones' AND column_name = 'rubric') = 0,
  'ALTER TABLE `milestones` ADD COLUMN `rubric` text NULL', 'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @ddl = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'milestone_grades' AND column_name = 'criteria_scores') = 0,
  'ALTER TABLE `milestone_grades` ADD COLUMN `criteria_scores` text NULL', 'DO 0');
PREPARE stmt FROM @ddl;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
