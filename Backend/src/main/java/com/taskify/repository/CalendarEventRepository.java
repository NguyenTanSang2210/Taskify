package com.taskify.repository;

import com.taskify.entity.CalendarEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CalendarEventRepository extends JpaRepository<CalendarEvent, Long> {
    List<CalendarEvent> findByTopic_IdOrderByStartTimeAsc(Long topicId);

    /** P5-C2: sự kiện của nhiều đề tài (lịch iCal). */
    @org.springframework.data.jpa.repository.EntityGraph(type = org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.LOAD, attributePaths = "topic")
    List<CalendarEvent> findByTopic_IdIn(java.util.Collection<Long> topicIds);
}
