package com.taskify.repository;

import com.taskify.entity.DiscussionThread;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DiscussionThreadRepository extends JpaRepository<DiscussionThread, Long> {
    List<DiscussionThread> findByTopic_IdOrderByCreatedAtDesc(Long topicId);
}
