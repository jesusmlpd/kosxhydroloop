"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Borra un formulario guardado tras confirmar (solicitud de cancelacion de datos). */
export function FormDelete({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className="text-[12.5px] font-medium text-[#a1332f] disabled:opacity-50"
      onClick={async () => {
        if (!window.confirm(`¿Borrar el formulario de ${label}? No se puede deshacer.`)) return;
        setBusy(true);
        await fetch("/api/admin/formularios", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
        router.refresh();
      }}
    >
      Borrar
    </button>
  );
}
