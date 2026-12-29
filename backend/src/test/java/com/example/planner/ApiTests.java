package com.example.planner;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.time.ZoneId;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
class ApiTests {

    @Autowired
    private MockMvc mvc;

    private final JsonMapper json = JsonMapper.builder().build();

    @Test
    void 인사말() throws Exception {
        mvc.perform(get("/api/hello")).andExpect(jsonPath("$.message").value("안녕하세요, AI 스터디 플래너입니다!"));
    }

    @Test
    void 시험_추가부터_계획과_삭제까지() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
        long id = createExam("정보처리기사", today.plusDays(3));

        mvc.perform(put("/api/exams/" + id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"정처기 실기\",\"examDate\":\"" + today.plusDays(5) + "\"}"))
                .andExpect(jsonPath("$.name").value("정처기 실기"));

        String made = mvc.perform(post("/api/exams/" + id + "/plan").contentType(MediaType.APPLICATION_JSON)
                .content("{\"topics\":\"SQL, 자바\",\"minutesPerDay\":60}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(5)))
                .andReturn().getResponse().getContentAsString();
        long taskId = json.readTree(made).get(0).get("id").asLong();

        mvc.perform(patch("/api/tasks/" + taskId).contentType(MediaType.APPLICATION_JSON).content("{\"done\":true}"))
                .andExpect(jsonPath("$.done").value(true));

        // 시험을 이틀 뒤로 앞당기면 오늘·내일 할 일만 남는다
        mvc.perform(put("/api/exams/" + id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"정처기 실기\",\"examDate\":\"" + today.plusDays(2) + "\"}"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/exams/" + id + "/tasks")).andExpect(jsonPath("$", hasSize(2)));

        mvc.perform(delete("/api/exams/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/exams/" + id + "/tasks")).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void 이름만_바꾸면_시험_당일_계획이_남는다() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
        long id = createExam("오늘 시험", today);
        String topics = "가,".repeat(249) + "가"; // 499자, 250개
        mvc.perform(post("/api/exams/" + id + "/plan").contentType(MediaType.APPLICATION_JSON)
                .content("{\"topics\":\"" + topics + "\",\"minutesPerDay\":60}"))
                .andExpect(jsonPath("$[0].detail").value(org.hamcrest.Matchers.containsString(topics.replace(",", ", "))));

        mvc.perform(put("/api/exams/" + id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"새 이름\",\"examDate\":\"" + today + "\"}")).andExpect(status().isOk());
        mvc.perform(get("/api/exams/" + id + "/tasks")).andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void 잘못된_입력은_이유를_알려준다() throws Exception {
        mvc.perform(post("/api/exams").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\" \",\"examDate\":\"2026-12-30\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").value("시험 이름을 적어 주세요."));

        long past = createExam("지난 시험", LocalDate.of(2020, 1, 1));
        mvc.perform(post("/api/exams/" + past + "/plan").contentType(MediaType.APPLICATION_JSON)
                .content("{\"topics\":\"SQL\",\"minutesPerDay\":60}"))
                .andExpect(status().isBadRequest());
    }

    private long createExam(String name, LocalDate date) throws Exception {
        String body = mvc.perform(post("/api/exams").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"" + name + "\",\"examDate\":\"" + date + "\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return json.readTree(body).get("id").asLong();
    }
}
