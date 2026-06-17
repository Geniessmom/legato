"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button } from "@/design-system/components";
import { getSubmissionId, getSubmission, updateSubmission } from "@/lib/submission-client";
import { generateWillDraft } from "@/lib/will-draft";
import type { AssetItem, FamilyMember, HeirshipRisk } from "@/lib/inheritance";

export default function DraftPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    const id = getSubmissionId();
    if (!id) {
      router.push("/onboarding");
      return;
    }
    setSubmissionId(id);
    getSubmission(id).then(async (submission) => {
      if (!submission) {
        router.push("/onboarding");
        return;
      }

      setIsPaid(submission.paymentStatus === "paid");

      let draftText = submission.willDraft as string | null;
      if (!draftText) {
        const familyMembers: FamilyMember[] = submission.familyMembers
          ? JSON.parse(submission.familyMembers)
          : [];
        const assets: AssetItem[] = submission.assets ? JSON.parse(submission.assets) : [];
        const heirshipRisk: HeirshipRisk[] = submission.heirshipRisk
          ? JSON.parse(submission.heirshipRisk)
          : [];

        draftText = generateWillDraft(familyMembers, assets, heirshipRisk);
        await updateSubmission(id, { willDraft: draftText });
      }

      setDraft(draftText);
      setLoading(false);
    });
  }, [router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <p className="text-muted-foreground">AI 유언장 초안을 생성하는 중...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-8">
      <Card>
        <h1 className="text-2xl font-semibold text-foreground">AI 유언장 초안</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          입력하신 정보를 바탕으로 생성된 유언장 초안입니다. 전체 내용을 확인하려면 결제가 필요합니다.
        </p>

        <div className="relative mt-4">
          <pre
            className={`whitespace-pre-wrap rounded-lg bg-secondary p-4 text-sm text-foreground ${
              isPaid ? "" : "max-h-64 overflow-hidden blur-sm select-none"
            }`}
          >
            {draft}
          </pre>

          {!isPaid && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="rounded-lg bg-card/90 px-6 py-4 text-center shadow-md">
                <p className="font-semibold text-foreground">전체 초안은 결제 후 확인할 수 있습니다</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          {isPaid ? (
            <Button onClick={() => router.push("/")}>완료</Button>
          ) : (
            <Button onClick={() => router.push("/will/payment")}>결제하고 전체 보기</Button>
          )}
        </div>
      </Card>
    </main>
  );
}
