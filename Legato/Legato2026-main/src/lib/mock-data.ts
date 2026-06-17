export type FamilyMember = {
  id: string;
  name: string;
  relation: "배우자" | "자녀" | "부모";
};

export type Asset = {
  id: string;
  category: "부동산" | "금융" | "암호화폐" | "NFT" | "디지털 계정";
  name: string;
  value: number;
};

export const mockFamily: FamilyMember[] = [
  { id: "f1", name: "김민준", relation: "배우자" },
  { id: "f2", name: "김서윤", relation: "자녀" },
  { id: "f3", name: "김도윤", relation: "자녀" },
];

export const mockAssets: Asset[] = [
  { id: "a1", category: "부동산", name: "서울시 강남구 아파트", value: 1500000000 },
  { id: "a2", category: "금융", name: "신한은행 예금", value: 50000000 },
  { id: "a3", category: "암호화폐", name: "비트코인 지갑", value: 20000000 },
  { id: "a4", category: "디지털 계정", name: "네이버 클라우드", value: 0 },
];
