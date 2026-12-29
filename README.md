# 📚 AI 스터디 플래너

시험까지 남은 날을 세고, AI가 시험 전날까지의 공부 계획을 짜 주는 웹사이트입니다.

![시험 D-10과 날짜별 공부 계획이 보이는 화면](docs/images/main.png)

## 할 수 있는 일

- **시험 D-Day**: 시험을 추가·수정·삭제하면 `D-10`, `D-Day 🔥`, `D+1` 로 보여 줍니다.
- **AI 공부 계획**: 시험 범위와 하루 공부 시간을 적으면 Gemini가 날짜별 할 일을 만듭니다 (한 번에 최대 2주).
- **완료 표시**: 하루를 지하철역처럼 보여 주고, 그날 할 일을 다 끝내면 역이 노선 색으로 칠해집니다. 새로고침해도 남아 있습니다.
- Gemini에 연결하지 못하면 기본 규칙으로 계획을 만들고, 화면에 그 사실을 알려 줍니다.

## 기술

| 부분 | 사용한 것 |
|---|---|
| 화면 | React, TypeScript, Vite |
| 서버 | Java 21, Spring Boot, Spring Data JPA |
| 데이터베이스 | MariaDB 11.8 (Docker) |
| AI | Google Gemini API |

## 실행 방법

Java 21, Node.js, Docker Desktop이 필요합니다.

1. `.env.example` 을 복사해 `.env` 를 만들고 비밀번호와 Gemini API 키를 적습니다.
2. 데이터베이스를 켭니다.
   ```bash
   docker compose up -d
   ```
3. 서버를 켭니다. (Windows는 `.\gradlew.bat bootRun`)
   ```bash
   cd backend
   ./gradlew bootRun
   ```
4. 새 터미널에서 화면을 켜고 http://localhost:5173 을 엽니다.
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 테스트

```bash
cd backend && ./gradlew test
cd frontend && npm test
```

날짜 계산은 "밤 11시 59분에 내일 시험을 봐도 D-1인지"까지 확인합니다.

## 더 읽기

- [코드 설명 자료 (PDF)](docs/d2-ai-study-planner-코드설명.pdf): 처음 보는 사람을 위한 전체 구조와 코드 설명
