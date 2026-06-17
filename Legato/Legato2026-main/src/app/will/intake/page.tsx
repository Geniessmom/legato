"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Input, Select } from "@/design-system/components";
import { getSubmissionId, updateSubmission } from "@/lib/submission-client";
import type { Relation, FamilyMember, AssetCategory, AssetItem } from "@/lib/inheritance";

const RELATIONS: Relation[] = ["배우자", "자녀", "부모", "형제자매"];
const CATEGORIES: AssetCategory[] = ["부동산", "금융", "암호화폐", "NFT", "디지털 계정", "자동차", "기타"];

let uid = 0;
function nextId() {
  uid += 1;
  return `id-${Date.now()}-${uid}`;
}

export default function IntakePage() {
  const router = useRouter();
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [family, setFamily] = useState<FamilyMember[]>([]);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const id = getSubmissionId();
    if (!id) {
      router.push("/onboarding");
      return;
    }
    setSubmissionId(id);
  }, [router]);

  function addFamilyMember() {
    setFamily((prev) => [...prev, { id: nextId(), name: "", relation: "자녀" }]);
  }

  function updateFamilyMember(id: string, patch: Partial<FamilyMember>) {
    setFamily((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }

  function removeFamilyMember(id: string) {
    setFamily((prev) => prev.filter((m) => m.id !== id));
  }

  function addAsset() {
    setAssets((prev) => [...prev, { id: nextId(), category: "부동산", name: "", value: 0 }]);
  }

  function updateAsset(id: string, patch: Partial<AssetItem>) {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  function removeAsset(id: string) {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  }

  async function handleNext() {
    if (!submissionId) return;
    setSaving(true);
    const totalAssetValue = assets.reduce((acc, a) => acc + (a.value || 0), 0);
    await updateSubmission(submissionId, {
      familyMembers: family,
      assets,
      totalAssetValue,
    });
    router.push("/will/tax");
  }

  return (
    <main className="flex min-h-screen flex-col items-center gap-6 p-8">
      <Card>
        <h1 className="text-2xl font-semibold text-foreground">가족 구성 입력</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          상속세·유류분 계산을 위해 법정상속인 정보를 입력해주세요.
        </p>

        <div className="mt-4 flex flex-col gap-3">
          {family.map((member) => (
            <div key={member.id} className="flex items-center gap-2">
              <Input
                type="text"
                placeholder="이름"
                value={member.name}
                onChange={(e) => updateFamilyMember(member.id, { name: e.target.value })}
                className="flex-1"
              />
              <Select
                value={member.relation}
                onChange={(e) =>
                  updateFamilyMember(member.id, { relation: e.target.value as Relation })
                }
              >
                {RELATIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
              <button
                onClick={() => removeFamilyMember(member.id)}
                className="px-2 text-sm text-muted-foreground hover:text-destructive"
              >
                삭제
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <Button variant="secondary" onClick={addFamilyMember}>
            + 가족 추가
          </Button>
        </div>
      </Card>

      <Card>
        <h1 className="text-2xl font-semibold text-foreground">자산 목록 입력</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          부동산·금융·암호화폐 등 보유 자산을 입력해주세요. (단위: 원)
        </p>

        <div className="mt-4 flex flex-col gap-3">
          {assets.map((asset) => (
            <div key={asset.id} className="flex items-center gap-2">
              <Select
                value={asset.category}
                onChange={(e) =>
                  updateAsset(asset.id, { category: e.target.value as AssetCategory })
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
              <Input
                type="text"
                placeholder="자산명"
                value={asset.name}
                onChange={(e) => updateAsset(asset.id, { name: e.target.value })}
                className="flex-1"
              />
              <Input
                type="number"
                placeholder="금액"
                value={asset.value || ""}
                onChange={(e) => updateAsset(asset.id, { value: Number(e.target.value) || 0 })}
                className="w-32"
              />
              <button
                onClick={() => removeAsset(asset.id)}
                className="px-2 text-sm text-muted-foreground hover:text-destructive"
              >
                삭제
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <Button variant="secondary" onClick={addAsset}>
            + 자산 추가
          </Button>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleNext}>{saving ? "저장 중..." : "다음: 상속세 계산"}</Button>
        </div>
      </Card>
    </main>
  );
}
