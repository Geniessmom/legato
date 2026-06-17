import { Card } from "@/design-system/components";
import { mockFamily } from "@/lib/mock-data";

export default function WillPage() {
  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-8">
      <h1 className="text-2xl font-semibold text-foreground">L1 · 유언 · 유류분 시뮬레이션</h1>

      <div className="w-full max-w-xl">
        <Card>
          <h2 className="font-semibold text-foreground">가족 구성</h2>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            {mockFamily.map((member) => (
              <li key={member.id}>
                {member.name} ({member.relation})
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </main>
  );
}
