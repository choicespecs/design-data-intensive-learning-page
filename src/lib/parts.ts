export const PARTS = [
  { id: "foundations", numeral: "I", title: "Foundations" },
  { id: "distributed-data", numeral: "II", title: "Distributed Data" },
  { id: "derived-data", numeral: "III", title: "Derived Data" },
] as const;

export type PartId = (typeof PARTS)[number]["id"];

export function partMeta(id: PartId) {
  return PARTS.find((p) => p.id === id)!;
}
