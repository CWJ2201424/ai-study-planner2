package com.example.planner.exam;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** 시험 하나 = exam 테이블의 한 줄. */
@Entity
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(nullable = false)
    private LocalDate examDate; // 시각 없이 날짜만 → 시간대 때문에 하루 어긋날 일이 없다

    protected Exam() { // JPA 가 쓰는 기본 생성자
    }

    public Exam(String name, LocalDate examDate) {
        change(name, examDate);
    }

    public void change(String name, LocalDate examDate) {
        this.name = name.strip();
        this.examDate = examDate;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public LocalDate getExamDate() {
        return examDate;
    }
}
