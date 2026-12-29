package com.example.planner.plan;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StudyTaskRepository extends JpaRepository<StudyTask, Long> {

    List<StudyTask> findByExamIdOrderByStudyDateAscIdAsc(Long examId);

    void deleteByExamId(Long examId);

    void deleteByExamIdAndStudyDateGreaterThanEqual(Long examId, LocalDate date);
}
