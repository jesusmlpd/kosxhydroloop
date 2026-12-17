import type { ProductStatus } from "@/lib/store-settings";

export const STATUS_LABEL: Record<ProductStatus, string> = { active: "Activo", soon: "Próximamente", draft: "Borrador" };

const TONE: Record<ProductStatus, string> = {
  active: "bg-[#dff5ea] text-[#0b5d46]",
  soon: "bg-foam text-deep",
  draft: "bg-mist text-ink-2",
};

export function StatusPill({ status }: { status: ProductStatus }) {
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold ${TONE[status]}`}>{STATUS_LABEL[status]}</span>;
}
