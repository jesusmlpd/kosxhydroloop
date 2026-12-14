/**
 * Aviso interno de cada formulario del sitio. Sale por Resend (el mismo canal
 * que los avisos de pedido, que si llegan) a ORDER_NOTIFY_TO / FORMSUBMIT_TO.
 * FormSubmit queda solo como respaldo si Resend no esta configurado: en
 * produccion rechazaba los envios porque el formulario nunca se activo.
 */
import { emailConfigured, sendEmail } from "@/lib/email";
import { internalRecipients } from "@/lib/formsubmit";
import { shell } from "@/lib/order-email";
import type { VisitContext } from "@/lib/web-forms";

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function sendFormNotice(input: {
  subject: string;
  title: string;
  fields: Array<[string, string]>;
  context: VisitContext;
  replyTo?: string;
}): Promise<boolean> {
  if (!emailConfigured()) return false;
  const to = internalRecipients();
  if (!to.length) return false;
  const origin: Array<[string, string]> = [
    ["Fuente", input.context.source],
    ["Campaña", [input.context.campaign, input.context.content].filter(Boolean).join(" · ")],
    ["Dispositivo", input.context.device === "m" ? "Celular" : input.context.device === "d" ? "Escritorio" : ""],
    ["Página", input.context.page],
  ];
  const rows = [...input.fields, ...origin].filter(([, value]) => value);
  const html = shell(
    esc(input.title),
    `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows
      .map(
        ([label, value]) =>
          `<tr><td style="padding:8px 0;color:#6b8290;vertical-align:top;width:120px">${esc(label)}</td><td style="padding:8px 0;white-space:pre-line">${esc(value)}</td></tr>`,
      )
      .join("")}</table><p style="margin-top:18px;font-size:13px;color:#6b8290">También queda guardado en el panel: Formularios Web.</p>`,
    "Aviso interno de tienda.hydroloop.com.mx",
  );
  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  return sendEmail({ to, subject: input.subject, html, text, replyTo: input.replyTo });
}
