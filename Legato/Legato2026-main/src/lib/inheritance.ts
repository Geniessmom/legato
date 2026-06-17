// Legato 2026 — 한국 민법/상속세법 기반 단순화 룰 엔진 (MVP 데모용)
// ⚠️ 실제 세무·법률 자문 대체 불가. 발표·데모 목적의 근사치 계산입니다.

export type Relation = "배우자" | "자녀" | "부모" | "형제자매";

export type FamilyMember = {
  id: string;
  name: string;
  relation: Relation;
};

export type AssetCategory = "부동산" | "금융" | "암호화폐" | "NFT" | "디지털 계정" | "자동차" | "기타";

export type AssetItem = {
  id: string;
  category: AssetCategory;
  name: string;
  value: number;
};

export function sumAssets(assets: AssetItem[]): number {
  return assets.reduce((acc, a) => acc + (a.value || 0), 0);
}

// --- 상속세 (단순화) ---
// 공제: 일괄공제 5억원 + 배우자가 있으면 배우자공제 5억원 (최소 보장액 기준 단순화)
const BASIC_DEDUCTION = 500_000_000; // 일괄공제 5억
const SPOUSE_DEDUCTION = 500_000_000; // 배우자공제(단순화, 실제는 최대 30억까지 가능)

// 누진세율 구간: [상한, 세율, 누진공제]
const TAX_BRACKETS: { upTo: number; rate: number; deduction: number }[] = [
  { upTo: 100_000_000, rate: 0.1, deduction: 0 },
  { upTo: 500_000_000, rate: 0.2, deduction: 10_000_000 },
  { upTo: 1_000_000_000, rate: 0.3, deduction: 60_000_000 },
  { upTo: 3_000_000_000, rate: 0.4, deduction: 160_000_000 },
  { upTo: Infinity, rate: 0.5, deduction: 460_000_000 },
];

export function estimateInheritanceTax(
  totalAssetValue: number,
  familyMembers: FamilyMember[]
): { deduction: number; taxableBase: number; estimatedTax: number } {
  const hasSpouse = familyMembers.some((m) => m.relation === "배우자");
  const deduction = BASIC_DEDUCTION + (hasSpouse ? SPOUSE_DEDUCTION : 0);
  const taxableBase = Math.max(0, totalAssetValue - deduction);

  const bracket = TAX_BRACKETS.find((b) => taxableBase <= b.upTo) ?? TAX_BRACKETS[TAX_BRACKETS.length - 1];
  const estimatedTax = Math.max(0, Math.round(taxableBase * bracket.rate - bracket.deduction));

  return { deduction, taxableBase, estimatedTax };
}

// --- 유류분 (민법 제1112조, 제1118조) ---
// 법정상속분: 배우자는 자녀(직계비속) 1인분의 1.5배. 자녀가 없으면 배우자+직계존속(부모)이 상속.
// 유류분: 배우자·직계비속 = 법정상속분의 1/2, 직계존속·형제자매 = 법정상속분의 1/3
export type LegalShare = {
  memberId: string;
  name: string;
  relation: Relation;
  legalShareRatio: number; // 0-1
};

export function calculateLegalShares(familyMembers: FamilyMember[]): LegalShare[] {
  const spouse = familyMembers.find((m) => m.relation === "배우자");
  const children = familyMembers.filter((m) => m.relation === "자녀");
  const parents = familyMembers.filter((m) => m.relation === "부모");
  const siblings = familyMembers.filter((m) => m.relation === "형제자매");

  const shares: LegalShare[] = [];

  if (children.length > 0) {
    // 배우자 1.5 : 자녀 각 1
    const units = (spouse ? 1.5 : 0) + children.length;
    if (spouse) {
      shares.push({ memberId: spouse.id, name: spouse.name, relation: spouse.relation, legalShareRatio: 1.5 / units });
    }
    children.forEach((c) => {
      shares.push({ memberId: c.id, name: c.name, relation: c.relation, legalShareRatio: 1 / units });
    });
  } else if (parents.length > 0) {
    // 배우자 1.5 : 부모 각 1 (2순위 상속)
    const units = (spouse ? 1.5 : 0) + parents.length;
    if (spouse) {
      shares.push({ memberId: spouse.id, name: spouse.name, relation: spouse.relation, legalShareRatio: 1.5 / units });
    }
    parents.forEach((p) => {
      shares.push({ memberId: p.id, name: p.name, relation: p.relation, legalShareRatio: 1 / units });
    });
  } else if (spouse) {
    // 배우자 단독상속
    shares.push({ memberId: spouse.id, name: spouse.name, relation: spouse.relation, legalShareRatio: 1 });
  } else if (siblings.length > 0) {
    // 4순위 (형제자매만 유류분 인정 — 2024년 위헌 결정으로 폐지 논의 있으나 단순화하여 유지)
    siblings.forEach((s) => {
      shares.push({ memberId: s.id, name: s.name, relation: s.relation, legalShareRatio: 1 / siblings.length });
    });
  }

  return shares;
}

// 유류분 비율 (민법 제1112조)
function forcedHeirshipRatio(relation: Relation): number {
  switch (relation) {
    case "배우자":
    case "자녀":
      return 1 / 2;
    case "부모":
    case "형제자매":
      return 1 / 3;
  }
}

export type HeirshipRisk = {
  memberId: string;
  name: string;
  relation: Relation;
  legalShareAmount: number;
  forcedShareAmount: number; // 유류분(최소 보장 금액)
  allocatedAmount: number; // 유언으로 배분한 금액
  shortfall: number; // forcedShareAmount - allocatedAmount (양수면 분쟁 위험)
};

export function calculateForcedHeirshipRisk(
  totalAssetValue: number,
  familyMembers: FamilyMember[],
  allocations: Record<string, number> // memberId -> 배분 비율(0-1), 합계 1
): HeirshipRisk[] {
  const legalShares = calculateLegalShares(familyMembers);

  return legalShares.map((share) => {
    const legalShareAmount = Math.round(totalAssetValue * share.legalShareRatio);
    const forcedShareAmount = Math.round(legalShareAmount * forcedHeirshipRatio(share.relation));
    const allocatedAmount = Math.round(totalAssetValue * (allocations[share.memberId] ?? 0));
    const shortfall = Math.max(0, forcedShareAmount - allocatedAmount);

    return {
      memberId: share.memberId,
      name: share.name,
      relation: share.relation,
      legalShareAmount,
      forcedShareAmount,
      allocatedAmount,
      shortfall,
    };
  });
}
