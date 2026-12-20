package com.taskify.repository;

import com.taskify.entity.PushSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PushSubscriptionRepository extends JpaRepository<PushSubscription, Long> {

    List<PushSubscription> findByUser_Id(Long userId);

    Optional<PushSubscription> findByEndpointHash(String endpointHash);

    long countByUser_Id(Long userId);

    @Transactional
    @Modifying
    @Query("delete from PushSubscription p where p.id = :id")
    int deleteNow(Long id);

    @Transactional
    @Modifying
    @Query("update PushSubscription p set p.lastSuccessAt = :at where p.id = :id")
    int markSuccess(Long id, LocalDateTime at);
}
