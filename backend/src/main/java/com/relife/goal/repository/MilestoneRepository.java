package com.relife.goal.repository;

import com.relife.goal.entity.Milestone;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MilestoneRepository extends JpaRepository<Milestone, Long> {
    List<Milestone> findByGoalIdOrderByCreatedAtAsc(Long goalId);
    Optional<Milestone> findByIdAndGoalId(Long id, Long goalId);
    void deleteByGoalId(Long goalId);
}

