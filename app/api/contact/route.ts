import { NextResponse } from "next/server";
import { sendContact } from "@/lib/formsubmit";
import { site } from "@/lib/site";
import { sendFormNotice } from "@/lib/form-email";
import { cleanContext, markEmailed, saveForm } from "@/lib/web-forms";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, string> | null;
  if (!body) return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });

  // Honeypot: los bots llenan todo, una persona nunca ve este campo.
  if (body.company) return NextResponse.json({ ok: true });

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const message = (body.message ?? "").trim();
  if (!name || !email.includes("@") || !message) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const origin = request.headers.get("origin") ?? site.url;

  const context = cleanContext(parseContext(body.context));

  // Primero se guarda en Formularios Web: si el correo falla, el mensaje no se pierde.
  const savedId = await saveForm({
    kind: "contacto",
    name,
    email,
    phone: body.phone ?? "",
    type: body.type ?? "",
    message,
    locale: body.locale ?? "es",
    context,
  }).catch((error) => {
    console.error("[contacto] no se guardo el formulario", error);
    return null;
  });

  // Aviso por Resend (el canal que si llega). FormSubmit solo si Resend no esta.
  const noticed = await sendFormNotice({
    subject: `Hydroloop: nuevo contacto de ${name}`,
    title: "Nuevo mensaje desde el sitio",
    fields: [
      ["Nombre", name],
      ["Correo", email],
      ["Teléfono", body.phone ?? ""],
      ["Tipo", body.type ?? ""],
      ["Mensaje", message],
    ],
    context,
    replyTo: email,
  }).catch(() => false);
  if (noticed) {
    await markEmailed(savedId).catch(() => undefined);
    return NextResponse.json({ ok: true });
  }

  try {
    const result = await sendContact(
      { name, email, phone: body.phone, type: body.type, message },
      origin,
    );
    if (result.ok) await markEmailed(savedId).catch(() => undefined);
    else console.error("[contacto] FormSubmit rechazo el envio", result.message);
    // Si ya quedo guardado en el panel, para el cliente el envio fue exitoso.
    if (!result.ok && !savedId) {
      return NextResponse.json({ ok: false, error: result.message || "rejected" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    if (savedId) return NextResponse.json({ ok: true });
    return NextResponse.json({ ok: false, error: "network" }, { status: 502 });
  }
}

/** El contexto llega como texto JSON (el formulario manda todo como string). */
function parseContext(raw: unknown) {
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
