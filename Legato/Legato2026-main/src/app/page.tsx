import Link from "next/link";
import { Card } from "@/design-system/components";
import { Logo, LogoMark } from "@/design-system/logo";

export default function Home() {
  return (
    <>
      {/* 인트로 애니메이션 — 로고 워드마크 → 미션 스테이트먼트 → 페이드아웃 */}
      <div className="animate-intro-overlay fixed inset-0 z-50 flex flex-col items-center justify-center bg-navy-dark px-6 text-center">
        <div className="animate-intro-logo flex items-center gap-3 text-gold">
          <LogoMark size={56} />
          <span
            className="text-5xl font-bold uppercase sm:text-7xl"
            style={{ fontFamily: "var(--font-playfair), 'Playfair Display', serif" }}
          >
            Legato
          </span>
        </div>
        <div className="animate-intro-mission mt-6">
          <p className="text-lg font-medium text-white sm:text-2xl">이어지다</p>
          <p className="mt-2 text-sm text-white/70 sm:text-base">
            세대를 잇는 신뢰 인프라
          </p>
        </div>
      </div>

      {/* 본 화면 */}
      <main className="animate-content-fade-in flex min-h-screen flex-col items-center justify-center gap-8 p-8">
        <div className="flex flex-col items-center text-center">
          <Logo size={64} wordmarkClassName="text-4xl" />
          <p className="mt-2 text-muted-foreground">이어지다 — 세대를 잇는 신뢰 인프라</p>
        </div>

        <div className="w-full max-w-md">
          <Link href="/onboarding">
            <Card className="transition-colors hover:border-accent">
              <h2 className="font-semibold text-foreground">상속 준비 진단 시작하기</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                10가지 질문 → 진단 결과 → 가족/자산 입력 → 상속세·유류분 계산 → AI 유언장 초안 → 결제
              </p>
            </Card>
          </Link>
        </div>

        <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
          <Link href="/will">
            <Card className="transition-colors hover:border-accent">
              <h2 className="font-semibold text-foreground">L1 · Will</h2>
              <p className="mt-1 text-sm text-muted-foreground">유언 · 유류분</p>
            </Card>
          </Link>
          <Link href="/assets">
            <Card className="transition-colors hover:border-accent">
              <h2 className="font-semibold text-foreground">L2 · Assets</h2>
              <p className="mt-1 text-sm text-muted-foreground">자산 인벤토리</p>
            </Card>
          </Link>
          <Link href="/admin">
            <Card className="transition-colors hover:border-accent">
              <h2 className="font-semibold text-foreground">Admin</h2>
              <p className="mt-1 text-sm text-muted-foreground">제출 데이터 보기</p>
            </Card>
          </Link>
        </div>
      </main>
    </>
  );
}
