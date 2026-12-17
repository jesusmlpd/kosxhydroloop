/**
 * Texto con formato de las descripciones de producto. El editor del panel
 * produce HTML; aqui se reduce a una lista corta de etiquetas, sin atributos
 * (salvo el href de los enlaces). Se usa al guardar, al leer y al pegar, asi que
 * nada que no este en esta lista llega a la tienda.
 */
const BLOCK = new Set(["p", "h3", "ul", "ol", "li"]);
const INLINE = new Set(["strong", "em", "u", "a"]);
const ALIAS: Record<string, string> = { b: "strong", i: "em", div: "p", h1: "h3", h2: "h3", h4: "h3", h5: "h3", h6: "h3" };

const decode = (value: string) =>
  value
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Enlaces permitidos: https, correo, telefono o una ruta del propio sitio. */
export function safeHref(value: string) {
  const href = value.trim();
  return /^(https:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d\s-]+|\/(?![/\\])[^\s\\]*)$/i.test(href) ? href : null;
}

export function sanitizeHtml(input: string, max = 12_000): string {
  const source = input
    .slice(0, max)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|head|title|svg|iframe)\b[\s\S]*?(<\/\1\s*>|$)/gi, "");
  const open: string[] = [];
  let out = "";
  const closeUntil = (tag: string) => {
    while (open.length) {
      const last = open.pop() as string;
      out += `</${last}>`;
      if (last === tag) return;
    }
  };

  for (const token of source.match(/<[^>]*>|[^<]+|</g) ?? []) {
    const match = /^<(\/?)([a-z][a-z0-9]*)\b([^>]*)>$/i.exec(token);
    if (!match) {
      if (token.startsWith("<") && token.length > 1) continue;
      const text = escape(decode(token));
      // Los saltos de linea entre bloques no son contenido.
      if (!text.trim() && (!open.length || open.at(-1) === "ul" || open.at(-1) === "ol")) continue;
      if (!open.length) {
        out += "<p>";
        open.push("p");
      }
      out += text;
      continue;
    }
    const raw = match[2].toLowerCase();
    const tag = ALIAS[raw] ?? raw;
    if (tag === "br") {
      if (open.length) out += "<br>";
      continue;
    }
    if (!BLOCK.has(tag) && !INLINE.has(tag)) continue;
    if (match[1]) {
      if (open.includes(tag)) closeUntil(tag);
      continue;
    }
    if (tag === "li" && !open.includes("ul") && !open.includes("ol")) continue;
    if (tag === "li" && open.includes("li")) closeUntil("li");
    if (BLOCK.has(tag) && tag !== "li") {
      // Parrafos, titulos y listas no se anidan entre si.
      if (open.length) closeUntil(open[0]);
    } else if (INLINE.has(tag) && !open.length) {
      out += "<p>";
      open.push("p");
    }
    if (tag === "a") {
      const href = safeHref(decode(/\bhref\s*=\s*("([^"]*)"|'([^']*)')/i.exec(match[3])?.slice(2).find(Boolean) ?? ""));
      if (!href || open.includes("a")) continue;
      out += `<a href="${escape(href)}">`;
    } else {
      out += `<${tag}>`;
    }
    open.push(tag);
  }
  while (open.length) out += `</${open.pop()}>`;
  return out.replace(/<(p|h3|li)>(\s|<br>)*<\/\1>/g, "").replace(/<(ul|ol)>\s*<\/\1>/g, "").trim();
}

/** Texto plano, para buscadores y para los lugares que no pintan formato. */
export const htmlToText = (html: string) =>
  decode(html.replace(/<br>/g, " ").replace(/<\/(p|h3|li|ul|ol)>/g, " ").replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();

export const textToHtml = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `<p>${escape(part)}</p>`)
    .join("");
