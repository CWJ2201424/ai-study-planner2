import { useState, type FormEvent } from 'react';
import type { Exam } from '../api';
import { calcDday, describeDday, formatDate, formatDday, isUrgent, toDateText } from '../utils/dday';
import { lineStyle } from '../utils/line';

type Props = {
  now: Date;
  exams: Exam[];
  selected: Exam | undefined;
  onSelect: (id: number) => void;
  onSave: (id: number | null, name: string, examDate: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export default function DdayCounter({ now, exams, selected, onSelect, onSave, onDelete }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null); // null = 새 시험 추가
  const [deletingId, setDeletingId] = useState<number | null>(null); // 삭제할지 묻는 중인 시험
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function startAdd() {
    resetForm();
    setFormOpen(true);
  }

  function startEdit(exam: Exam) {
    setFormOpen(true);
    setDeletingId(null);
    setEditingId(exam.id);
    setName(exam.name);
    setDate(exam.examDate);
    setError('');
  }

  function resetForm() {
    setFormOpen(false);
    setEditingId(null);
    setName('');
    setDate('');
    setError('');
  }

  // 고치던 시험이 삭제되어 목록에 없으면 그 칸을 닫는다. 새로 적던 시험은 그대로 둔다
  if (editingId !== null && !exams.some((e) => e.id === editingId)) resetForm();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !date) return setError('시험 이름과 날짜를 모두 적어 주세요.');
    setSaving(true);
    try {
      await onSave(editingId, name.trim(), date);
      resetForm();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number) {
    try {
      await onDelete(id);
      setDeletingId(null);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const diff = selected ? calcDday(selected.examDate, now) : null;

  const showForm = formOpen || exams.length === 0;

  return (
    <section className="dday" aria-label="시험 D-Day">
      <ul className="lines">
        {exams.map((exam) => {
          const left = calcDday(exam.examDate, now);
          return (
            <li key={exam.id} style={lineStyle(exam.id)}>
              <button
                className="line-tab"
                aria-pressed={exam.id === selected?.id}
                onClick={() => {
                  onSelect(exam.id);
                  setDeletingId(null);
                  // 고치던 시험과 보이는 시험이 달라지면 닫는다. 새로 적던 시험은 남긴다
                  if (editingId !== null && editingId !== exam.id) resetForm();
                }}
              >
                <span className={isUrgent(left) ? 'badge urgent' : 'badge'}>{formatDday(left)}</span>
                <span className="line-name">{exam.name}</span>
              </button>
            </li>
          );
        })}
        {!showForm && <li><button className="line-add" onClick={startAdd}>시험 추가</button></li>}
      </ul>

      {showForm && (
        <form key={editingId ?? 'new'} className="exam-form" onSubmit={submit}>
          <label className="wide">
            시험 이름
            <input autoFocus={formOpen} value={name} maxLength={60} placeholder="예: 정보처리기사" onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            시험 날짜
            <input type="date" value={date} max="2099-12-31" onChange={(e) => setDate(e.target.value)} />
          </label>
          <button className="primary" disabled={saving}>{editingId === null ? '시험 추가' : '수정 저장'}</button>
          {exams.length > 0 && <button type="button" className="plain" onClick={resetForm}>취소</button>}
          {editingId !== null && <p className="hint">날짜를 앞당기면 시험일부터의 할 일은 지워져요.</p>}
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      {selected && diff !== null ? (
        <div className={isUrgent(diff) ? 'sign urgent' : 'sign'}>
          <h2 className="sign-name">{selected.name}</h2>
          <div className="band">
            <p className="side"><small>오늘</small>{formatDate(toDateText(now))}</p>
            <p className="count">{formatDday(diff)}</p>
            <p className="side"><small>{selected.examDate.slice(0, 4)}년 시험날</small>{formatDate(selected.examDate)}</p>
          </div>
          <div className="sign-foot">
            <p>{describeDday(diff)}</p>
            {deletingId === selected.id ? (
              <span className="tools">
                <button className="danger" onClick={() => remove(selected.id)}>계획까지 삭제</button>
                <button className="plain" onClick={() => setDeletingId(null)}>취소</button>
              </span>
            ) : (
              <span className="tools">
                <button className="plain" onClick={() => startEdit(selected)}>시험 수정</button>
                <button className="plain" onClick={() => setDeletingId(selected.id)}>시험 삭제</button>
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="sign">
          <h2 className="sign-name">어떤 시험을 준비하나요?</h2>
          <div className="band">
            <p className="side"><small>오늘</small>{formatDate(toDateText(now))}</p>
            <p className="count">D-?</p>
            <p className="side"><small>시험날</small>아직 없음</p>
          </div>
          <div className="sign-foot"><p>위에 시험 이름과 날짜를 적으면 남은 날을 세어 드려요.</p></div>
        </div>
      )}
    </section>
  );
}
