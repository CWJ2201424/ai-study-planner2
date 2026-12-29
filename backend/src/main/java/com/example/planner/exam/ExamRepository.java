package com.example.planner.exam;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

/** 메서드 이름만 적으면 Spring Data JPA 가 SQL 을 만들어 준다. */
public interface ExamRepository extends JpaRepository<Exam, Long> {

    List<Exam> findAllByOrderByExamDateAscIdAsc();

    /** 시험 한 줄을 잠그고 읽는다. 같은 시험의 수정·삭제·계획 저장이 겹치면 한 번에 하나씩 처리된다. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Exam e where e.id = :id")
    Optional<Exam> findLocked(Long id);
}
