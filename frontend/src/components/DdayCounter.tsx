import { useState, type FormEvent } from 'react';
import type { Exam } from '../api';
import { calcDday, describeDday, formatDate, formatDday, isUrgent } from '../utils/dday';

type Props = {
  now: Date;
  exams: Exam[];
  selected: Exam | undefined;
  onSelect: (id: number) => void;
  onSave: (id: number | null, name: string, examDate: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export default function DdayCounter({ now, exams, selected, onSelect, onSave, onDelete }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null); // null = 새 시험 추가
  const [deletingId, setDeletingId] = useState<number | null>(null); // 삭제할지 묻는 중인 시험
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function startEdit(exam: Exam) {
    setEditingId(exam.id);
    setName(exam.name);
    setDate(exam.examDate);
    setError('');
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setDate('');
    setError('');
  }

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
      if (editingId === id) resetForm();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const diff = selected ? calcDday(selected.examDate, now) : null;

  return (
    <section className="dday" aria-label="시험 D-Day">
      {selected && diff !== null ? (
        <div className={isUrgent(diff) ? 'hero urgent' : 'hero'}>
          <p className="hero-name">{selected.name}</p>
          <p className="hero-count">{formatDday(diff)}</p>
          <p className="hero-note">{describeDday(diff)}</p>
        </div>
      ) : (
        <div className="hero">
          <p className="hero-count">D-?</p>
          <p className="hero-note">첫 시험을 추가하면 남은 날을 세어 드려요</p>
        </div>
      )}

      <ul className="exams">
        {exams.map((exam) => (
          <li key={exam.id} className={exam.id === selected?.id ? 'exam on' : 'exam'}>
            <button className="exam-pick" aria-pressed={exam.id === selected?.id} onClick={() => onSelect(exam.id)}>
              <span className={isUrgent(calcDday(exam.examDate, now)) ? 'badge urgent' : 'badge'}>
                {formatDday(calcDday(exam.examDate, now))}
              </span>
              <span>
                <strong>{exam.name}</strong>
                <small>{formatDate(exam.examDate, true)}</small>
              </span>
            </button>
            {deletingId === exam.id ? (
              <span className="confirm">
                <button className="danger" onClick={() => remove(exam.id)}>계획까지 삭제</button>
                <button onClick={() => setDeletingId(null)}>취소</button>
              </span>
            ) : (
              <span className="tools">
                <button aria-label={`${exam.name} 수정`} title="수정" onClick={() => startEdit(exam)}>✎</button>
                <button aria-label={`${exam.name} 삭제`} title="삭제" onClick={() => setDeletingId(exam.id)}>✕</button>
              </span>
            )}
          </li>
        ))}
      </ul>

      <form className="exam-form" onSubmit={submit}>
        <label>
          시험 이름
          <input value={name} maxLength={60} placeholder="예: 정보처리기사" onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          시험 날짜
          <input type="date" value={date} max="2099-12-31" onChange={(e) => setDate(e.target.value)} />
        </label>
        {editingId !== null && <p className="hint">날짜를 앞당기면 시험일부터의 할 일은 지워져요.</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="form-buttons">
          <button className="primary" disabled={saving}>{editingId === null ? '시험 추가' : '수정 저장'}</button>
          {editingId !== null && <button type="button" onClick={resetForm}>취소</button>}
        </div>
      </form>
    </section>
  );
}
