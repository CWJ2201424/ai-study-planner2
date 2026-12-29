package com.example.planner.exam;

import java.time.LocalDate;
import java.util.List;

import com.example.planner.plan.StudyTaskRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** 시험 추가·조회·수정·삭제 (CRUD). */
@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private final ExamRepository exams;
    private final StudyTaskRepository tasks;

    public ExamController(ExamRepository exams, StudyTaskRepository tasks) {
        this.exams = exams;
        this.tasks = tasks;
    }

    public record ExamRequest(
            @NotBlank(message = "시험 이름을 적어 주세요.")
            @Size(max = 60, message = "시험 이름은 60자까지 쓸 수 있어요.") String name,
            @NotNull(message = "시험 날짜를 골라 주세요.") LocalDate examDate) {
    }

    @GetMapping
    public List<Exam> list() {
        return exams.findAllByOrderByExamDateAscIdAsc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Exam create(@Valid @RequestBody ExamRequest request) {
        return exams.save(new Exam(request.name(), request.examDate()));
    }

    @PutMapping("/{id}")
    @Transactional
    public Exam update(@PathVariable Long id, @Valid @RequestBody ExamRequest request) {
        Exam exam = exams.findLocked(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "없는 시험이에요."));
        boolean movedEarlier = request.examDate().isBefore(exam.getExamDate());
        exam.change(request.name(), request.examDate());
        if (movedEarlier) { // 날짜를 앞당겼으면 새 시험일부터의 할 일은 정리
            tasks.deleteByExamIdAndStudyDateGreaterThanEqual(id, exam.getExamDate());
        }
        return exam; // @Transactional 안에서 바꾼 값은 저절로 저장된다
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional // 할 일과 시험을 함께 지운다 (하나만 지워지는 일이 없게)
    public void delete(@PathVariable Long id) {
        exams.findLocked(id);
        tasks.deleteByExamId(id);
        exams.deleteById(id);
    }
}
