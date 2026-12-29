package com.example.planner.plan;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** 공부 계획의 할 일 하나 = study_task 테이블의 한 줄. */
@Entity
public class StudyTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long examId;

    @Column(nullable = false)
    private LocalDate studyDate;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 1000) // 시험 범위(500자 + 쉼표 뒤 띄어쓰기)가 들어가도 잘리지 않는 길이
    private String detail;

    private int minutes;

    private boolean done;

    private boolean madeByAi; // true = Gemini 가 만듦, false = 기본 규칙으로 만듦

    protected StudyTask() {
    }

    public StudyTask(Long examId, LocalDate studyDate, String title, String detail, int minutes, boolean madeByAi) {
        this.examId = examId;
        this.studyDate = studyDate;
        this.title = cut(title, 100);
        this.detail = cut(detail, 1000);
        this.minutes = minutes;
        this.madeByAi = madeByAi;
    }

    private static String cut(String text, int max) {
        return text.length() <= max ? text : text.substring(0, max);
    }

    public void setDone(boolean done) {
        this.done = done;
    }

    public Long getId() {
        return id;
    }

    public Long getExamId() {
        return examId;
    }

    public LocalDate getStudyDate() {
        return studyDate;
    }

    public String getTitle() {
        return title;
    }

    public String getDetail() {
        return detail;
    }

    public int getMinutes() {
        return minutes;
    }

    public boolean isDone() {
        return done;
    }

    public boolean isMadeByAi() {
        return madeByAi;
    }
}
