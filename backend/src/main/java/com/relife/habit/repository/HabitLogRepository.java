package com.relife.habit.repository;

import com.relife.habit.entity.HabitLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HabitLogRepository extends JpaRepository<HabitLog, Long> {

    Optional<HabitLog> findByHabitIdAndLogDate(Long habitId, LocalDate logDate);

    List<HabitLog> findByHabitIdOrderByLogDateDesc(Long habitId);

    @Query("SELECT hl FROM HabitLog hl WHERE hl.habitId = :habitId AND hl.logDate BETWEEN :startDate AND :endDate ORDER BY hl.logDate ASC")
    List<HabitLog> findLogsInRange(@Param("habitId") Long habitId,
                                  @Param("startDate") LocalDate startDate,
                                  @Param("endDate") LocalDate endDate);

    void deleteByHabitId(Long habitId);
}

