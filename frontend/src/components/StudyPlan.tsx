import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, type Exam, type StudyTask } from '../api';
import { calcDday, formatDate } from '../utils/dday';

type Props = { exam: Exam; now: Date; version: number; onMade: () => void };

export default function StudyPlan({ exam, now, version, onMade }: Props) {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [topics, setTopics] = useState('');
  const [minutes, setMinutes] = useState(120);
  const [loading, setLoading] = useState(true);
  const [making, setMaking] = useState(false);
  const saving = useRef(new Set<number>()); // 완료 표시를 저장하는 중인 할 일 번호
  const [error, setError] = useState('');

  const mounted = useRef(true); // 이 계획 화면이 아직 보이는지

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let alive = true; // 다른 시험으로 옮긴 뒤 늦게 온 답은 버린다
    api.tasks(exam.id)
      .then((list) => alive && setTasks(list))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [exam.id, version]); // 다른 시험을 보다 돌아온 사이 계획이 완성돼도 다시 읽는다

  async function makePlan(event: FormEvent) {
    event.preventDefault();
    if (!topics.trim()) return setError('시험 범위를 적어 주세요. 예: SQL, 자바, 네트워크');
    setMaking(true);
    setError('');
    try {
      const made = await api.makePlan(exam.id, topics, minutes);
      if (mounted.current) setTasks(made);
      else onMade(); // 만드는 사이 다른 시험을 보고 왔으면, 지금 화면이 새 계획을 다시 읽게 한다
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setMaking(false);
    }
  }

  async function toggle(task: StudyTask) {
    if (saving.current.has(task.id)) return; // 앞의 저장이 끝나기 전에 또 누른 것은 무시
    saving.current.add(task.id);
    const mark = (done: boolean) => setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, done } : t)));
    mark(!task.done); // 화면을 먼저 바꾸고
    try {
      await api.setDone(task.id, !task.done);
      setError('');
    } catch (e) {
      mark(task.done); // 저장에 실패하면 되돌린다
      setError((e as Error).message);
    } finally {
      saving.current.delete(task.id);
    }
  }

  const days = [...new Set(tasks.map((t) => t.studyDate))];
  const doneCount = tasks.filter((t) => t.done).length;
  const past = calcDday(exam.examDate, now) < 0;

  return (
    <section className="plan" aria-label="공부 계획" aria-busy={making}>
      <div className="plan-head">
        <h2>{exam.name} 공부 계획</h2>
        {tasks.length > 0 && <p className="score"><strong>{doneCount}</strong> / {tasks.length} 완료</p>}
      </div>

      {past ? (
        <p className="empty">이미 지난 시험이에요. 날짜를 고치면 새 계획을 만들 수 있어요.</p>
      ) : (
        <form className="plan-form" onSubmit={makePlan}>
          <label className="wide">
            시험 범위 (쉼표로 나눠 적기)
            <input value={topics} maxLength={500} placeholder="예: SQL, 자바, 네트워크" onChange={(e) => setTopics(e.target.value)} />
          </label>
          <label>
            하루 공부 시간
            <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {[30, 60, 90, 120, 180, 240, 300].map((m) => (
                <option key={m} value={m}>{m < 60 ? `${m}분` : `${m / 60}시간`}</option>
              ))}
            </select>
          </label>
          <button className="primary" disabled={making || loading}>
            {making ? 'AI가 계획 짜는 중…' : tasks.length > 0 ? '계획 새로 짜기' : 'AI로 계획 짜기'}
          </button>
          {tasks.length > 0 && <p className="hint">새로 짜면 지금 계획과 완료 표시가 바뀌어요.</p>}
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      {tasks.length > 0 && (
        <>
          {!tasks.some((t) => t.madeByAi) && (
            <p className="notice">지금은 AI에 연결하지 못해 기본 규칙으로 만든 계획이에요. 잠시 뒤 새로 짜 보세요.</p>
          )}
          <ol className="sheet">
            {days.map((day) => (
              <li key={day} className={calcDday(day, now) === 0 ? 'day today' : 'day'}>
                <h3>{formatDate(day)}{calcDday(day, now) === 0 && <em>오늘</em>}</h3>
                <ul>
                  {tasks.filter((t) => t.studyDate === day).map((task) => (
                    <li key={task.id}>
                      <label className={task.done ? 'task done' : 'task'}>
                        <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
                        <span className="task-text">
                          <strong>{task.title}</strong>
                          <small>{task.detail}</small>
                        </span>
                        <span className="task-time">{task.minutes}분</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </>
      )}
      {tasks.length === 0 && !past && !loading && (
        <p className="empty">시험 범위와 하루 공부 시간을 알려 주면, 시험 전날까지(최대 2주) 날마다 할 일을 짜 드려요.</p>
      )}
    </section>
  );
}
