import { Card } from "@/design-system/components";
import { mockAssets } from "@/lib/mock-data";

export default function AssetsPage() {
  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-8">
      <h1 className="text-2xl font-semibold text-foreground">L2 · 자산 인벤토리</h1>

      <div className="w-full max-w-xl">
        <Card>
          <h2 className="font-semibold text-foreground">통합 자산 목록</h2>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            {mockAssets.map((asset) => (
              <li key={asset.id} className="flex justify-between">
                <span>
                  [{asset.category}] {asset.name}
                </span>
                <span>{asset.value.toLocaleString()}원</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </main>
  );
}
