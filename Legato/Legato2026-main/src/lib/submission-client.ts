// 퍼널 진행 동안 submissionId를 localStorage에 저장하고
// /api/submissions 엔드포인트와 통신하는 클라이언트 헬퍼

const STORAGE_KEY = "legato_submission_id";

export function getSubmissionId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(STORAGE_KEY);
}

export function setSubmissionId(id: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, id);
}

export function clearSubmissionId() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export async function createSubmission(data: Record<string, unknown>): Promise<string> {
  const res = await fetch("/api/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  setSubmissionId(json.id);
  return json.id;
}

export async function updateSubmission(id: string, data: Record<string, unknown>) {
  const res = await fetch(`/api/submissions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getSubmission(id: string) {
  const res = await fetch(`/api/submissions/${id}`);
  if (!res.ok) return null;
  return res.json();
}
