export type Exam = { id: number; name: string; examDate: string };

export type StudyTask = {
  id: number;
  studyDate: string;
  title: string;
  detail: string;
  minutes: number;
  done: boolean;
  madeByAi: boolean;
};

/** 백엔드에 요청하고 JSON 답을 받는다. 실패하면 화면에 보여 줄 글을 담은 오류를 던진다. */
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('서버에 연결하지 못했어요. 백엔드가 켜져 있는지 확인해 주세요.');
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.message ?? '서버가 요청을 처리하지 못했어요. 잠시 뒤 다시 해 주세요.');
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const api = {
  hello: () => request<{ message: string }>('/hello'),
  exams: () => request<Exam[]>('/exams'),
  addExam: (name: string, examDate: string) => request<Exam>('/exams', 'POST', { name, examDate }),
  editExam: (id: number, name: string, examDate: string) => request<Exam>(`/exams/${id}`, 'PUT', { name, examDate }),
  deleteExam: (id: number) => request<void>(`/exams/${id}`, 'DELETE'),
  tasks: (examId: number) => request<StudyTask[]>(`/exams/${examId}/tasks`),
  makePlan: (examId: number, topics: string, minutesPerDay: number) =>
    request<StudyTask[]>(`/exams/${examId}/plan`, 'POST', { topics, minutesPerDay }),
  setDone: (taskId: number, done: boolean) => request<StudyTask>(`/tasks/${taskId}`, 'PATCH', { done }),
};
