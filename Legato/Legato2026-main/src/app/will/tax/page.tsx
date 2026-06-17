"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button } from "@/design-system/components";
import { getSubmissionId, getSubmission, updateSubmission } from "@/lib/submission-client";
import { estimateInheritanceTax, type FamilyMember } from "@/lib/inheritance";

function formatWon(value: number) {
  return value.toLocaleString("ko-KR") + "원";
}

export default function TaxPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [totalAssetValue, setTotalAssetValue] = useState(0);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);

  useEffect(() => {
    const id = getSubmissionId();
    if (!id) {
      router.push("/onboarding");
      return;
    }
    setSubmissionId(id);
    getSubmission(id).then((submission) => {
      if (!submission) {
        router.push("/onboarding");
        return;
      }
      setTotalAssetValue(submission.totalAssetValue ?? 0);
      setFamilyMembers(submission.familyMembers ? JSON.parse(submission.familyMembers) : []);
      setLoading(false);
    });
  }, [router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <p className="text-muted-foreground">불러오는 중...</p>
      </main>
    );
  }

  const result = estimateInheritanceTax(totalAssetValue, familyMembers);

  async function handleNext() {
    if (!submissionId) return;
    await updateSubmission(submissionId, { estimatedTax: result.estimatedTax });
    router.push("/will/heirship");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <Card>
        <h1 className="text-2xl font-semibold text-foreground">예상 상속세 시뮬레이션</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          입력하신 자산을 기준으로 한 단순화된 추정치입니다. (정밀 세무상담 대체 불가)
        </p>

        <div className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">총 자산가액</span>
            <span className="font-semibold text-foreground">{formatWon(totalAssetValue)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">공제액 (일괄공제{familyMembers.some((m) => m.relation === "배우자") ? " + 배우자공제" : ""})</span>
            <span className="font-semibold text-foreground">{formatWon(result.deduction)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">과세표준</span>
            <span className="font-semibold text-foreground">{formatWon(result.taxableBase)}</span>
          </div>
        </div>

        <div className="mt-6 rounded-lg bg-accent/10 p-4">
          <p className="text-sm text-muted-foreground">예상 상속세</p>
          <p className="mt-1 text-3xl font-semibold text-accent">{formatWon(result.estimatedTax)}</p>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleNext}>다음: 유류분 계산</Button>
        </div>
      </Card>
    </main>
  );
}
