package com.relife.note.repository;

import com.relife.note.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByUserIdOrderByPinnedDescUpdatedAtDesc(Long userId);

    Optional<Note> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT n FROM Note n WHERE n.userId = :userId AND " +
            "(LOWER(n.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(n.body) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(n.tags) LIKE LOWER(CONCAT('%', :query, '%'))) " +
            "ORDER BY n.pinned DESC, n.updatedAt DESC")
    List<Note> searchNotes(@Param("userId") Long userId, @Param("query") String query);

    @Query("SELECT n FROM Note n WHERE n.userId = :userId AND LOWER(n.tags) LIKE LOWER(CONCAT('%', :tag, '%')) ORDER BY n.pinned DESC, n.updatedAt DESC")
    List<Note> findByTag(@Param("userId") Long userId, @Param("tag") String tag);
}

