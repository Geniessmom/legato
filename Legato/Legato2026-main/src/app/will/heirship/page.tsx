"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Input } from "@/design-system/components";
import { getSubmissionId, getSubmission, updateSubmission } from "@/lib/submission-client";
import { calculateForcedHeirshipRisk, type FamilyMember } from "@/lib/inheritance";

function formatWon(value: number) {
  return value.toLocaleString("ko-KR") + "원";
}

export default function HeirshipPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [totalAssetValue, setTotalAssetValue] = useState(0);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [allocations, setAllocations] = useState<Record<string, number>>({});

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
      const members: FamilyMember[] = submission.familyMembers
        ? JSON.parse(submission.familyMembers)
        : [];
      setFamilyMembers(members);

      // 기본값: 균등 배분 (%)
      const equalShare = members.length > 0 ? Math.round(100 / members.length) : 0;
      const initial: Record<string, number> = {};
      members.forEach((m) => {
        initial[m.id] = equalShare;
      });
      setAllocations(initial);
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

  const allocationRatios: Record<string, number> = {};
  Object.entries(allocations).forEach(([id, pct]) => {
    allocationRatios[id] = (pct || 0) / 100;
  });

  const totalAllocationPct = Object.values(allocations).reduce((acc, v) => acc + (v || 0), 0);
  const risks = calculateForcedHeirshipRisk(totalAssetValue, familyMembers, allocationRatios);

  async function handleNext() {
    if (!submissionId) return;
    await updateSubmission(submissionId, { heirshipRisk: risks });
    router.push("/will/draft");
  }

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-8">
      <Card>
        <h1 className="text-2xl font-semibold text-foreground">유언장 배분 비율 입력</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          유언장에 남기고 싶은 배분 비율(%)을 입력해보세요. 법정 유류분과 비교해 분쟁 위험을 계산합니다.
        </p>

        <div className="mt-4 flex flex-col gap-3">
          {familyMembers.map((member) => (
            <div key={member.id} className="flex items-center gap-2">
              <span className="flex-1 text-sm text-muted-foreground">
                {member.name || "(이름 없음)"} ({member.relation})
              </span>
              <Input
                type="number"
                value={allocations[member.id] ?? 0}
                onChange={(e) =>
                  setAllocations((prev) => ({ ...prev, [member.id]: Number(e.target.value) || 0 }))
                }
                className="w-24"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          ))}
        </div>

        <p className={`mt-2 text-sm ${totalAllocationPct === 100 ? "text-muted-foreground" : "text-destructive"}`}>
          배분 비율 합계: {totalAllocationPct}% {totalAllocationPct !== 100 && "(합계가 100%가 되도록 조정해주세요)"}
        </p>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold text-foreground">유류분 분쟁 위험 분석</h2>

        <div className="mt-4 space-y-4">
          {risks.map((risk) => (
            <div key={risk.memberId} className="rounded-lg border border-border p-4">
              <p className="font-semibold text-foreground">
                {risk.name} ({risk.relation})
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                <span>법정상속분</span>
                <span className="text-right">{formatWon(risk.legalShareAmount)}</span>
                <span>유류분(최소 보장)</span>
                <span className="text-right">{formatWon(risk.forcedShareAmount)}</span>
                <span>유언 배분액</span>
                <span className="text-right">{formatWon(risk.allocatedAmount)}</span>
              </div>
              {risk.shortfall > 0 ? (
                <p className="mt-2 text-sm font-semibold text-destructive">
                  ⚠️ 유류분 부족 {formatWon(risk.shortfall)} — 분쟁(반환청구) 위험이 있습니다.
                </p>
              ) : (
                <p className="mt-2 text-sm font-semibold text-accent">
                  ✅ 유류분 충족 — 분쟁 위험이 낮습니다.
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleNext}>다음: AI 유언장 초안</Button>
        </div>
      </Card>
    </main>
  );
}
