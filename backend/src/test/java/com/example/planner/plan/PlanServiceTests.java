package com.example.planner.plan;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;

class PlanServiceTests {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 29);

    @Test
    void 공부는_시험_전날까지_최대_14일() {
        assertThat(PlanService.lastStudyDay(TODAY, TODAY)).isEqualTo(TODAY);
        assertThat(PlanService.lastStudyDay(TODAY, TODAY.plusDays(5))).isEqualTo(TODAY.plusDays(4));
        assertThat(PlanService.lastStudyDay(TODAY, TODAY.plusDays(88))).isEqualTo(TODAY.plusDays(13));
    }

    @Test
    void AI_답에서_기간_밖_날짜와_넘친_시간을_걸러낸다() {
        List<StudyTask> plan = PlanService.check(1L, List.of(
                new GeminiClient.Item("2026-12-30", "둘째 날", "", 60),
                new GeminiClient.Item("2026-12-29", "첫 일", "", 80),
                new GeminiClient.Item("2026-12-29", "넘친 일", "", 80),
                new GeminiClient.Item("2026-12-29", "자리 없음", "", 30),
                new GeminiClient.Item("2027-05-01", "기간 밖", "", 30),
                new GeminiClient.Item("내일", "날짜 아님", "", 30)), 120, TODAY, TODAY.plusDays(3));

        assertThat(plan).extracting(StudyTask::getTitle).containsExactly("첫 일", "넘친 일", "둘째 날");
        assertThat(plan).extracting(StudyTask::getMinutes).containsExactly(80, 40, 60);
    }

    @Test
    void 기본_계획은_매일_하나씩이고_마지막은_총정리() {
        List<StudyTask> plan = PlanService.basicPlan(1L, List.of("SQL", "자바"), 90, TODAY, TODAY.plusDays(4));

        assertThat(plan).hasSize(5);
        assertThat(plan.getFirst().getTitle()).isEqualTo("SQL 개념 정리");
        assertThat(plan.getLast().getTitle()).isEqualTo("전체 범위 총정리");
    }

    @Test
    void 범위가_날보다_많아도_빠지지_않는다() {
        List<StudyTask> plan = PlanService.basicPlan(1L, List.of("A", "B", "C"), 90, TODAY, TODAY.plusDays(1));

        assertThat(plan).extracting(StudyTask::getTitle).containsExactly("A, B, C 개념 정리", "전체 범위 총정리");
        assertThat(plan.getLast().getDetail()).contains("A, B, C");
    }

    @Test
    void AI가_빠뜨린_날은_기본_계획으로_채운다() {
        List<StudyTask> ai = PlanService.check(1L, List.of(
                new GeminiClient.Item("2026-12-30", "AI 할 일", "", 60)), 60, TODAY, TODAY.plusDays(2));
        List<StudyTask> basic = PlanService.basicPlan(1L, List.of("SQL"), 60, TODAY, TODAY.plusDays(2));

        assertThat(PlanService.fillEmptyDays(ai, basic)).extracting(StudyTask::isMadeByAi)
                .containsExactly(false, true, false);
    }
}
