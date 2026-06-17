"use client";

import { useEffect, useState } from "react";
import { Card, Badge } from "@/design-system/components";

type Submission = {
  id: string;
  createdAt: string;
  diagnosisScore: number | null;
  diagnosisWeakest: string | null;
  totalAssetValue: number | null;
  estimatedTax: number | null;
  paymentStatus: string;
};

export default function AdminPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/submissions")
      .then((res) => res.json())
      .then((data) => {
        setSubmissions(data);
        setLoading(false);
      });
  }, []);

  return (
    <main className="flex min-h-screen flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold text-foreground">관리자 — 제출 데이터</h1>

      {loading ? (
        <p className="text-muted-foreground">불러오는 중...</p>
      ) : submissions.length === 0 ? (
        <Card>
          <p className="text-muted-foreground">아직 제출된 데이터가 없습니다.</p>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-4">생성일</th>
                  <th className="py-2 pr-4">진단 점수</th>
                  <th className="py-2 pr-4">취약 영역</th>
                  <th className="py-2 pr-4">총 자산</th>
                  <th className="py-2 pr-4">예상 상속세</th>
                  <th className="py-2 pr-4">결제 상태</th>
                  <th className="py-2 pr-4">ID</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((s) => (
                  <tr key={s.id} className="border-b border-border">
                    <td className="py-2 pr-4">{new Date(s.createdAt).toLocaleString("ko-KR")}</td>
                    <td className="py-2 pr-4">{s.diagnosisScore ?? "-"}</td>
                    <td className="py-2 pr-4">
                      {s.diagnosisWeakest ? JSON.parse(s.diagnosisWeakest).join(", ") : "-"}
                    </td>
                    <td className="py-2 pr-4">
                      {s.totalAssetValue ? s.totalAssetValue.toLocaleString("ko-KR") + "원" : "-"}
                    </td>
                    <td className="py-2 pr-4">
                      {s.estimatedTax ? s.estimatedTax.toLocaleString("ko-KR") + "원" : "-"}
                    </td>
                    <td className="py-2 pr-4">
                      <Badge variant={s.paymentStatus === "paid" ? "success" : "muted"}>
                        {s.paymentStatus}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 font-mono text-xs text-muted-foreground">{s.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </main>
  );
}
