package com.example.planner.plan;

import java.time.Duration;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Gemini API 에 글을 보내고, 정해 준 모양의 JSON 으로 할 일 목록을 받는다. */
@Component
public class GeminiClient {

    /** Gemini 가 돌려주는 할 일 하나. date 는 "2026-12-29" 모양의 글자. */
    public record Item(String date, String title, String detail, int minutes) {
    }

    // 답을 자유로운 글이 아니라 이 모양의 JSON 배열로만 받기 위한 약속
    private static final Map<String, Object> SCHEMA = Map.of(
            "type", "ARRAY",
            "items", Map.of(
                    "type", "OBJECT",
                    "properties", Map.of(
                            "date", Map.of("type", "STRING"),
                            "title", Map.of("type", "STRING"),
                            "detail", Map.of("type", "STRING"),
                            "minutes", Map.of("type", "INTEGER")),
                    "required", List.of("date", "title", "detail", "minutes")));

    private final String apiKey;
    private final String model;
    private final RestClient http;
    private final JsonMapper json = JsonMapper.builder().build();

    public GeminiClient(@Value("${gemini.api-key}") String apiKey, @Value("${gemini.model}") String model) {
        this.apiKey = apiKey;
        this.model = model;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(40));
        this.http = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .requestFactory(factory)
                .build();
    }

    public boolean isReady() {
        return !apiKey.isBlank() && !apiKey.equals("your-gemini-api-key");
    }

    public List<Item> ask(String prompt) {
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "responseSchema", SCHEMA));

        String answer = http.post()
                .uri("/models/{model}:generateContent", model)
                .header("x-goog-api-key", apiKey) // 키는 주소가 아니라 헤더로 보낸다 (주소는 기록에 남기 쉬움)
                .body(body)
                .retrieve()
                .body(String.class);

        JsonNode text = json.readTree(answer).at("/candidates/0/content/parts/0/text");
        return List.of(json.readValue(text.asString(), Item[].class));
    }
}
