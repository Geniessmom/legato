"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button } from "@/design-system/components";
import {
  diagnosisQuestions,
  scoreDiagnosis,
  type DiagnosisAnswer,
  type DiagnosisAnswers,
} from "@/lib/diagnosis";
import { createSubmission } from "@/lib/submission-client";

const ANSWER_OPTIONS: { label: string; value: DiagnosisAnswer }[] = [
  { label: "아니오", value: 0 },
  { label: "일부", value: 1 },
  { label: "예", value: 2 },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<DiagnosisAnswers>({});
  const [saving, setSaving] = useState(false);

  const isDone = started && step >= diagnosisQuestions.length;

  if (!started) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
        <Card>
          <h1 className="text-2xl font-semibold text-foreground">환영합니다</h1>
          <p className="mt-2 text-muted-foreground">
            10가지 질문으로 나의 &quot;상속 준비 점수&quot;를 확인해보세요.
          </p>
          <div className="mt-4">
            <Button onClick={() => setStarted(true)}>진단 시작하기</Button>
          </div>
        </Card>
      </main>
    );
  }

  if (isDone) {
    const result = scoreDiagnosis(answers);
    return (
      <main className="flex min-h-screen flex-col items-center gap-6 p-8">
        <Card>
          <h1 className="text-2xl font-semibold text-foreground">상속 준비 점수</h1>
          <p className="mt-2 text-5xl font-semibold text-accent">{result.totalScore}점</p>
          <p className="mt-1 text-sm text-muted-foreground">100점 만점</p>

          <div className="mt-6 space-y-3">
            {result.categoryScores.map((c) => (
              <div key={c.category}>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{c.category}</span>
                  <span>{c.score}점</span>
                </div>
                <div className="mt-1 h-2 w-full rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${c.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg bg-accent/10 p-4">
            <p className="font-semibold text-foreground">취약 항목</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {result.weakestCategories.join(", ")} 영역부터 준비를 시작해보세요.
            </p>
          </div>

          <div className="mt-6 flex gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setAnswers({});
                setStep(0);
                setStarted(false);
              }}
            >
              다시 진단하기
            </Button>
            <Button
              onClick={async () => {
                setSaving(true);
                await createSubmission({
                  diagnosisAnswers: answers,
                  diagnosisScore: result.totalScore,
                  diagnosisWeakest: result.weakestCategories,
                });
                router.push("/will/intake");
              }}
            >
              {saving ? "저장 중..." : "다음 단계로"}
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  const question = diagnosisQuestions[step];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <Card>
        <p className="text-sm text-muted-foreground">
          {step + 1} / {diagnosisQuestions.length}
        </p>
        <h2 className="mt-2 text-lg font-semibold text-foreground">{question.text}</h2>

        <div className="mt-6 flex flex-col gap-2">
          {ANSWER_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                setAnswers((prev) => ({ ...prev, [question.id]: option.value }));
                setStep((prev) => prev + 1);
              }}
              className="rounded-lg border border-border px-4 py-2 text-left text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {option.label}
            </button>
          ))}
        </div>
      </Card>
    </main>
  );
}
