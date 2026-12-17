"use client";

import { useEffect, useRef, useState } from "react";
import { safeHref, sanitizeHtml } from "@/lib/rich-text";

const TOOLS = [
  { name: "Negrita", mark: <b>B</b>, command: "bold" },
  { name: "Cursiva", mark: <i>I</i>, command: "italic" },
  { name: "Subrayado", mark: <u>U</u>, command: "underline" },
  { name: "Enlace", mark: "Enlace", command: "link" },
  { name: "Lista con viñetas", mark: "• Lista", command: "insertUnorderedList" },
  { name: "Lista numerada", mark: "1. Lista", command: "insertOrderedList" },
  { name: "Quitar formato", mark: "Quitar formato", command: "removeFormat" },
];

/**
 * Editor de texto con formato, sin dependencias. Usa los comandos nativos del
 * navegador; lo que produce pasa por sanitizeHtml al escribir, al pegar y otra
 * vez en el servidor, asi que el marcado siempre queda en la lista permitida.
 */
export function RichEditor({ label, value, onChange }: { label: string; value: string; onChange: (html: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const emitted = useRef<string | null>(null);
  const range = useRef<Range | null>(null);
  const [source, setSource] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [linkError, setLinkError] = useState(false);

  // Solo se reescribe el contenido cuando cambia desde afuera (descartar, cambio
  // de vista): hacerlo en cada tecla mandaria el cursor al inicio.
  useEffect(() => {
    if (!source && ref.current && value !== emitted.current) ref.current.innerHTML = value;
    if (source) emitted.current = null;
    else emitted.current = value;
  }, [value, source]);

  function emit() {
    const html = sanitizeHtml(ref.current?.innerHTML ?? "");
    emitted.current = html;
    onChange(html);
  }
  function run(command: string, argument?: string) {
    ref.current?.focus();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command, false, argument);
    emit();
  }
  function openLink() {
    const selection = window.getSelection();
    const inside = selection?.rangeCount && ref.current?.contains(selection.anchorNode);
    range.current = inside ? selection.getRangeAt(0).cloneRange() : null;
    setLinkError(false);
    setLink("https://");
  }
  function applyLink() {
    const href = safeHref(link ?? "");
    if (!href || !range.current || range.current.collapsed) return setLinkError(true);
    ref.current?.focus();
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range.current);
    document.execCommand("createLink", false, href);
    emit();
    setLink(null);
  }

  function apply(command: string) {
    if (command === "link") return openLink();
    run(command);
    if (command === "removeFormat") run("unlink");
  }
  const button = "min-h-9 rounded-lg px-2.5 text-[13px] text-ink-2 hover:bg-mist hover:text-ink disabled:opacity-40";

  return (
    <div>
      <p className="text-[13px] font-medium text-ink-2">{label}</p>
      <div className="mt-1.5 overflow-hidden rounded-xl border border-line-strong bg-surface focus-within:border-teal">
        <div role="toolbar" aria-label="Formato" className="flex flex-wrap items-center gap-0.5 border-b border-line px-2 py-1.5">
          <select
            aria-label="Estilo de párrafo"
            disabled={source}
            value=""
            onChange={(event) => run("formatBlock", event.target.value)}
            className="min-h-9 rounded-lg bg-transparent px-2 text-[13px] text-ink-2"
          >
            <option value="" disabled>
              Estilo
            </option>
            <option value="p">Párrafo</option>
            <option value="h3">Subtítulo</option>
          </select>
          {TOOLS.map((tool) => (
            <button
              key={tool.command}
              type="button"
              aria-label={tool.name}
              title={tool.name}
              disabled={source}
              // Sin esto el clic le quita la seleccion al texto antes de aplicar el formato.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => apply(tool.command)}
              className={button}
            >
              {tool.mark}
            </button>
          ))}
          <button type="button" aria-pressed={source} onClick={() => setSource(!source)} className={`${button} ml-auto ${source ? "bg-mist" : ""}`}>
            {source ? "Ver texto" : "Ver HTML"}
          </button>
        </div>
        {link !== null ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-mist px-3 py-2">
            <input
              aria-label="Dirección del enlace"
              value={link}
              onChange={(event) => setLink(event.target.value)}
              className="field min-w-0 flex-1 !py-2"
            />
            <button type="button" onClick={applyLink} className="btn btn-primary btn-sm">Poner enlace</button>
            <button type="button" onClick={() => setLink(null)} className={button}>Cancelar</button>
            {linkError ? (
              <p role="alert" className="w-full text-[12.5px] text-[#a1332f]">
                Selecciona primero el texto y usa una dirección que empiece con https:// o con /.
              </p>
            ) : null}
          </div>
        ) : null}
        {source ? (
          <textarea
            aria-label={`${label} en HTML`}
            rows={9}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={() => onChange(sanitizeHtml(value))}
            className="block w-full resize-y bg-surface p-4 font-mono text-[13px] outline-none"
          />
        ) : (
          <div
            ref={ref}
            role="textbox"
            aria-multiline="true"
            aria-label={label}
            contentEditable
            suppressContentEditableWarning
            onInput={emit}
            onPaste={(event) => {
              event.preventDefault();
              const html = event.clipboardData.getData("text/html");
              if (html) document.execCommand("insertHTML", false, sanitizeHtml(html));
              else document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
            }}
            className="rich-text max-h-[420px] min-h-[170px] overflow-y-auto p-4 text-[15px] text-ink-2 outline-none"
          />
        )}
      </div>
    </div>
  );
}
