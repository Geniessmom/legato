"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button } from "@/design-system/components";
import { getSubmissionId, getSubmission, updateSubmission } from "@/lib/submission-client";

const PRICE = 49_000;

export default function PaymentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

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
      if (submission.paymentStatus === "paid") {
        router.push("/will/draft");
        return;
      }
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

  async function handlePay() {
    if (!submissionId) return;
    setProcessing(true);
    await updateSubmission(submissionId, { paymentStatus: "paid" });
    router.push("/will/draft");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <Card>
        <h1 className="text-2xl font-semibold text-foreground">결제</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          AI 유언장 초안 전체 보기 + PDF 다운로드 (목업 결제 화면입니다. 실제 결제는 진행되지 않습니다.)
        </p>

        <div className="mt-6 rounded-lg bg-secondary p-4">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Legato 유언장 초안 리포트</span>
            <span className="font-semibold text-foreground">{PRICE.toLocaleString("ko-KR")}원</span>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handlePay}>{processing ? "결제 처리 중..." : "결제하기 (모의)"}</Button>
        </div>
      </Card>
    </main>
  );
}
