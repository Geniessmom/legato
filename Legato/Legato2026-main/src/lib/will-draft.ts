// Legato 2026 — 유언장 초안 생성기 (MVP 데모용 템플릿)
// ⚠️ 실제 법적 효력을 갖는 유언장은 민법상 요건(자필증서/공정증서 등)을 충족해야 합니다.
// 본 초안은 변호사 검토를 위한 참고 자료입니다.

import type { AssetItem, FamilyMember, HeirshipRisk } from "./inheritance";
import { sumAssets } from "./inheritance";

export function generateWillDraft(
  familyMembers: FamilyMember[],
  assets: AssetItem[],
  heirshipRisk: HeirshipRisk[]
): string {
  const total = sumAssets(assets);
  const today = new Date().toLocaleDateString("ko-KR");

  const assetLines = assets
    .map((a) => `  - ${a.category} / ${a.name}: ${a.value.toLocaleString("ko-KR")}원`)
    .join("\n");

  const allocationLines = heirshipRisk
    .map((r) => {
      const pct = total > 0 ? Math.round((r.allocatedAmount / total) * 100) : 0;
      return `  - ${r.name} (${r.relation}): 전체 자산의 ${pct}% (${r.allocatedAmount.toLocaleString("ko-KR")}원)`;
    })
    .join("\n");

  const warnings = heirshipRisk
    .filter((r) => r.shortfall > 0)
    .map((r) => `  - ${r.name}님의 유류분이 ${r.shortfall.toLocaleString("ko-KR")}원 부족합니다. 분쟁 위험을 줄이려면 배분 비율 조정을 검토하세요.`)
    .join("\n");

  return `유언장 (초안)

작성일: ${today}

본인은 아래와 같이 본인 소유의 재산을 유언으로 처분합니다.

1. 상속인 현황
${familyMembers.map((m) => `  - ${m.name} (${m.relation})`).join("\n") || "  - (입력된 상속인 없음)"}

2. 재산 목록 (총 ${total.toLocaleString("ko-KR")}원)
${assetLines || "  - (입력된 자산 없음)"}

3. 재산 배분
${allocationLines || "  - (배분 정보 없음)"}

4. 유류분 검토 의견
${warnings || "  - 모든 상속인의 유류분이 충족되어 분쟁 위험이 낮습니다."}

5. 기타
본 유언장 초안은 Legato 2026 서비스가 생성한 참고 자료이며, 법적 효력을 위해서는
민법 제1065조 이하의 방식(자필증서, 공정증서 등)을 갖추어야 합니다.
정확한 작성을 위해 변호사·법무사의 검토를 받으시기 바랍니다.

유언자: _______________ (인)
`;
}
