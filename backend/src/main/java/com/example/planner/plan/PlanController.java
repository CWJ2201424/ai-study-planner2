package com.example.planner.plan;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.List;

import com.example.planner.exam.Exam;
import com.example.planner.exam.ExamRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** 공부 계획 만들기·보기, 할 일 완료 표시. */
@RestController
@RequestMapping("/api")
public class PlanController {

    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul"); // 서버가 어디에 있든 "오늘"은 한국 날짜

    private final ExamRepository exams;
    private final StudyTaskRepository tasks;
    private final PlanService planService;

    public PlanController(ExamRepository exams, StudyTaskRepository tasks, PlanService planService) {
        this.exams = exams;
        this.tasks = tasks;
        this.planService = planService;
    }

    public record PlanRequest(
            @NotBlank(message = "시험 범위를 적어 주세요.")
            @Size(max = 500, message = "시험 범위는 500자까지 쓸 수 있어요.") String topics,
            @Min(value = 30, message = "하루 30분 이상으로 골라 주세요.")
            @Max(value = 600, message = "하루 10시간 이하로 골라 주세요.") int minutesPerDay) {
    }

    public record DoneRequest(boolean done) {
    }

    @GetMapping("/exams/{examId}/tasks")
    public List<StudyTask> list(@PathVariable Long examId) {
        return tasks.findByExamIdOrderByStudyDateAscIdAsc(examId);
    }

    @PostMapping("/exams/{examId}/plan")
    public List<StudyTask> create(@PathVariable Long examId, @Valid @RequestBody PlanRequest request) {
        Exam exam = exams.findById(examId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "없는 시험이에요."));
        LocalDate today = LocalDate.now(SEOUL);
        if (exam.getExamDate().isBefore(today)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미 지난 시험이에요. 날짜를 고친 뒤 다시 만들어 주세요.");
        }
        List<String> topics = Arrays.stream(request.topics().split("[,\\n]"))
                .map(String::strip).filter(t -> !t.isEmpty()).toList();
        if (topics.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "시험 범위를 적어 주세요.");
        }
        return planService.create(exam, topics, request.minutesPerDay(), today);
    }

    @PatchMapping("/tasks/{id}")
    public StudyTask setDone(@PathVariable Long id, @RequestBody DoneRequest request) {
        StudyTask task = tasks.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "없는 할 일이에요."));
        task.setDone(request.done());
        return tasks.save(task);
    }
}
