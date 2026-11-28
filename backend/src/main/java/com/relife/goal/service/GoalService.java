package com.relife.goal.service;

import com.relife.common.ResourceNotFoundException;
import com.relife.goal.dto.GoalDto;
import com.relife.goal.dto.GoalRequest;
import com.relife.goal.dto.MilestoneDto;
import com.relife.goal.dto.MilestoneRequest;
import com.relife.goal.entity.Goal;
import com.relife.goal.entity.Milestone;
import com.relife.goal.repository.GoalRepository;
import com.relife.goal.repository.MilestoneRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class GoalService {

    private final GoalRepository goalRepository;
    private final MilestoneRepository milestoneRepository;

    public GoalService(GoalRepository goalRepository, MilestoneRepository milestoneRepository) {
        this.goalRepository = goalRepository;
        this.milestoneRepository = milestoneRepository;
    }

    @Transactional
    public GoalDto createGoal(Long userId, GoalRequest request) {
        Goal goal = new Goal(
                userId,
                request.getTitle().trim(),
                request.getDescription(),
                request.getTargetDate()
        );
        Goal saved = goalRepository.save(goal);
        return GoalDto.fromEntity(saved, List.of());
    }

    @Transactional(readOnly = true)
    public List<GoalDto> getGoals(Long userId) {
        return goalRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::loadGoalWithMilestones)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public GoalDto getGoalById(Long userId, Long goalId) {
        Goal goal = getGoalEntity(userId, goalId);
        return loadGoalWithMilestones(goal);
    }

    @Transactional
    public GoalDto updateGoal(Long userId, Long goalId, GoalRequest request) {
        Goal goal = getGoalEntity(userId, goalId);
        goal.setTitle(request.getTitle().trim());
        goal.setDescription(request.getDescription());
        goal.setTargetDate(request.getTargetDate());

        Goal updated = goalRepository.save(goal);
        return loadGoalWithMilestones(updated);
    }

    @Transactional
    public void deleteGoal(Long userId, Long goalId) {
        Goal goal = getGoalEntity(userId, goalId);
        milestoneRepository.deleteByGoalId(goal.getId());
        goalRepository.delete(goal);
    }

    @Transactional
    public MilestoneDto addMilestone(Long userId, Long goalId, MilestoneRequest request) {
        Goal goal = getGoalEntity(userId, goalId);
        Milestone milestone = new Milestone(goal.getId(), request.getTitle().trim());
        if (Boolean.TRUE.equals(request.getCompleted())) {
            milestone.setCompleted(true);
        }
        Milestone saved = milestoneRepository.save(milestone);
        return MilestoneDto.fromEntity(saved);
    }

    @Transactional
    public MilestoneDto updateMilestone(Long userId, Long goalId, Long milestoneId, MilestoneRequest request) {
        getGoalEntity(userId, goalId); // Validate ownership
        Milestone milestone = getMilestoneEntity(goalId, milestoneId);
        milestone.setTitle(request.getTitle().trim());
        if (request.getCompleted() != null) {
            milestone.setCompleted(request.getCompleted());
        }
        Milestone updated = milestoneRepository.save(milestone);
        return MilestoneDto.fromEntity(updated);
    }

    @Transactional
    public MilestoneDto toggleMilestone(Long userId, Long goalId, Long milestoneId) {
        getGoalEntity(userId, goalId); // Validate ownership
        Milestone milestone = getMilestoneEntity(goalId, milestoneId);
        milestone.setCompleted(!milestone.isCompleted());
        Milestone updated = milestoneRepository.save(milestone);
        return MilestoneDto.fromEntity(updated);
    }

    @Transactional
    public void deleteMilestone(Long userId, Long goalId, Long milestoneId) {
        getGoalEntity(userId, goalId); // Validate ownership
        Milestone milestone = getMilestoneEntity(goalId, milestoneId);
        milestoneRepository.delete(milestone);
    }

    public Goal getGoalEntity(Long userId, Long goalId) {
        return goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Goal not found with id: " + goalId));
    }

    private Milestone getMilestoneEntity(Long goalId, Long milestoneId) {
        return milestoneRepository.findByIdAndGoalId(milestoneId, goalId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id: " + milestoneId));
    }

    private GoalDto loadGoalWithMilestones(Goal goal) {
        List<MilestoneDto> milestoneDtos = milestoneRepository.findByGoalIdOrderByCreatedAtAsc(goal.getId())
                .stream()
                .map(MilestoneDto::fromEntity)
                .collect(Collectors.toList());
        return GoalDto.fromEntity(goal, milestoneDtos);
    }
}

