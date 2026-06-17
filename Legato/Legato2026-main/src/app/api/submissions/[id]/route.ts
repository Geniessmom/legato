import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/submissions/:id
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const submission = await prisma.submission.findUnique({ where: { id: params.id } });

  if (!submission) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(submission);
}

// PATCH /api/submissions/:id — 퍼널 단계별 데이터 누적 저장
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();

  const data: Record<string, unknown> = {};

  if (body.familyMembers !== undefined) data.familyMembers = JSON.stringify(body.familyMembers);
  if (body.assets !== undefined) data.assets = JSON.stringify(body.assets);
  if (body.totalAssetValue !== undefined) data.totalAssetValue = body.totalAssetValue;
  if (body.estimatedTax !== undefined) data.estimatedTax = body.estimatedTax;
  if (body.heirshipRisk !== undefined) data.heirshipRisk = JSON.stringify(body.heirshipRisk);
  if (body.willDraft !== undefined) data.willDraft = body.willDraft;
  if (body.paymentStatus !== undefined) {
    data.paymentStatus = body.paymentStatus;
    if (body.paymentStatus === "paid") data.paidAt = new Date();
  }

  const submission = await prisma.submission.update({
    where: { id: params.id },
    data,
  });

  return NextResponse.json(submission);
}
