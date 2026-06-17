export type DiagnosisCategory =
  | "유언 준비"
  | "자산 파악"
  | "디지털 자산"
  | "세금·유류분"
  | "가족 소통";

export type DiagnosisQuestion = {
  id: string;
  category: DiagnosisCategory;
  text: string;
};

export type DiagnosisAnswer = 0 | 1 | 2; // 아니오 / 일부 / 예

export const diagnosisQuestions: DiagnosisQuestion[] = [
  { id: "q1", category: "유언 준비", text: "법적으로 유효한 유언장을 작성해 두셨나요?" },
  { id: "q2", category: "유언 준비", text: "유언 내용을 가족과 공유하거나 공증을 받으셨나요?" },
  { id: "q3", category: "자산 파악", text: "본인(또는 부모님)의 부동산·금융자산·자동차·연금 등 보유 자산 목록을 한곳에 정리해 두셨나요?" },
  { id: "q4", category: "자산 파악", text: "보유 자산의 대략적인 총액을 알고 계신가요?" },
  { id: "q5", category: "디지털 자산", text: "암호화폐·클라우드·구독 계정 등 디지털 자산 목록을 정리해 두셨나요?" },
  { id: "q6", category: "디지털 자산", text: "본인 사망 시 가족이 디지털 계정에 접근할 방법이 있나요?" },
  { id: "q7", category: "세금·유류분", text: "현재 자산 기준으로 예상 상속세를 계산해 본 적이 있나요?" },
  { id: "q8", category: "세금·유류분", text: "유류분(법정상속인의 최소 지분) 개념과 분쟁 가능성을 알고 계신가요?" },
  { id: "q9", category: "가족 소통", text: "상속·자산에 대해 가족과 구체적으로 대화해 본 적이 있나요?" },
  { id: "q10", category: "가족 소통", text: "상속 계획에 대해 전문가(세무사·변호사 등)와 상담해 본 적이 있나요?" },
];

export type DiagnosisAnswers = Record<string, DiagnosisAnswer>;

export type CategoryScore = {
  category: DiagnosisCategory;
  score: number; // 0-100
};

export type DiagnosisResult = {
  totalScore: number; // 0-100
  categoryScores: CategoryScore[];
  weakestCategories: DiagnosisCategory[];
};

const MAX_PER_QUESTION = 2;

export function scoreDiagnosis(answers: DiagnosisAnswers): DiagnosisResult {
  const categories = Array.from(new Set(diagnosisQuestions.map((q) => q.category)));

  const categoryScores: CategoryScore[] = categories.map((category) => {
    const questions = diagnosisQuestions.filter((q) => q.category === category);
    const sum = questions.reduce((acc, q) => acc + (answers[q.id] ?? 0), 0);
    const max = questions.length * MAX_PER_QUESTION;
    return { category, score: Math.round((sum / max) * 100) };
  });

  const totalSum = diagnosisQuestions.reduce((acc, q) => acc + (answers[q.id] ?? 0), 0);
  const totalMax = diagnosisQuestions.length * MAX_PER_QUESTION;
  const totalScore = Math.round((totalSum / totalMax) * 100);

  const minScore = Math.min(...categoryScores.map((c) => c.score));
  const weakestCategories = categoryScores
    .filter((c) => c.score === minScore)
    .map((c) => c.category);

  return { totalScore, categoryScores, weakestCategories };
}
