import { useEffect, useState } from 'react';
import { api, type Exam } from './api';
import DdayCounter from './components/DdayCounter';
import StudyPlan from './components/StudyPlan';
import { calcDday } from './utils/dday';
import { lineStyle } from './utils/line';

const byDate = (a: Exam, b: Exam) => a.examDate.localeCompare(b.examDate) || a.id - b.id;

export default function App() {
  const [message, setMessage] = useState('불러오는 중...');
  const [exams, setExams] = useState<Exam[]>([]);
  const [loaded, setLoaded] = useState(false); // 다 읽기 전에 '시험 없음' 화면이 번쩍이지 않게
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // 시험 번호별 숫자. 화면을 떠난 사이 그 시험의 새 계획이 완성되면 1씩 커진다
  const [planVersions, setPlanVersions] = useState<Record<number, number>>({});
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    api.hello()
      .then((data) => setMessage(data.message))
      .catch(() => setMessage('백엔드에 연결할 수 없습니다. bootRun을 확인하세요.'));
    api.exams().then(setExams).catch(() => {}).finally(() => setLoaded(true)); // 연결 실패는 위 문구가 알려 준다
  }, []);

  // 화면을 켜 둔 채 자정이 지나도 D-Day 와 '오늘' 표시가 바뀌게 1분마다 시각을 새로 읽는다
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // 고른 시험이 없으면 아직 안 지난 시험 중 가장 가까운 것
  const selected = exams.find((e) => e.id === selectedId) ?? exams.find((e) => calcDday(e.examDate, now) >= 0) ?? exams.at(-1);

  async function saveExam(id: number | null, name: string, examDate: string) {
    const saved = id === null ? await api.addExam(name, examDate) : await api.editExam(id, name, examDate);
    setExams((list) => [...list.filter((e) => e.id !== saved.id), saved].sort(byDate));
    setSelectedId(saved.id);
  }

  async function deleteExam(id: number) {
    await api.deleteExam(id);
    setExams((list) => list.filter((e) => e.id !== id));
  }

  return (
    <div className="app" style={selected && lineStyle(selected.id)}>
      <header className="top">
        <h1>AI 스터디 플래너</h1>
        <p>{message}</p>
      </header>
      <main>
        {loaded && (
          <DdayCounter
            now={now}
            exams={exams}
            selected={selected}
            onSelect={setSelectedId}
            onSave={saveExam}
            onDelete={deleteExam}
          />
        )}
        {/* key: 시험이나 날짜가 바뀌면 계획 화면을 새로 시작한다 */}
        {selected && (
          <StudyPlan
            key={`${selected.id}-${selected.examDate}`}
            exam={selected}
            now={now}
            version={planVersions[selected.id] ?? 0}
            onMade={() => setPlanVersions((v) => ({ ...v, [selected.id]: (v[selected.id] ?? 0) + 1 }))}
          />
        )}
      </main>
    </div>
  );
}
