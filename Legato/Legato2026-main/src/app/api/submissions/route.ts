import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/submissions — 새 진단 결과로 제출 레코드 생성
export async function POST(req: NextRequest) {
  const body = await req.json();

  const submission = await prisma.submission.create({
    data: {
      diagnosisAnswers: body.diagnosisAnswers ? JSON.stringify(body.diagnosisAnswers) : null,
      diagnosisScore: body.diagnosisScore ?? null,
      diagnosisWeakest: body.diagnosisWeakest ? JSON.stringify(body.diagnosisWeakest) : null,
    },
  });

  return NextResponse.json({ id: submission.id });
}

// GET /api/submissions — 전체 목록 (관리자 화면용)
export async function GET() {
  const submissions = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(submissions);
}
