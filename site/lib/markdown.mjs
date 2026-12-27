// The small part of Markdown that content/ uses: front matter, headings, paragraphs, lists, tables, pictures with a caption,
// bold, italics, links, and the PLACE comments for media. OWNER comments are dropped.

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/), data = {};
  let key = null;
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/), item = line.match(/^\s+-\s+(.*)$/);
    const bare = (s) => s.trim().replace(/^(["'])(.*)\1$/, "$2");
    if (kv) {
      key = kv[1];
      const v = kv[2].trim();
      data[key] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(",").map(bare).filter(Boolean) : bare(v);
    } else if (item && key) data[key] = [...(Array.isArray(data[key]) ? data[key] : []), bare(item[1])];
  }
  return { data, body: text.slice(m[0].length) };
}

/** Inline text to HTML. Links that begin with "/" are pages of this site. */
export function inline(s, base) {
  return esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u.startsWith("/") ? base + u.slice(1) : u}">${t}</a>`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}
/** Typographic signs and unbroken pairs in the visible text of finished HTML; tags, code and scripts stay as they are. */
const NB = "\u00a0";
export function typo(html, lang) {
  let skip = 0;
  return html.split(/(<[^>]+>)/).map((p) => {
    if (p[0] === "<") { if (/^<(script|style|code|pre)\b/.test(p)) skip++; else if (/^<\/(script|style|code|pre)>/.test(p)) skip--; return p; }
    if (skip || !p.trim()) return p;
    let s = p.replace(/(\d) ?[xх] ?(?=\d)/g, `$1${NB}×${NB}`);
    if (lang === "ko") s = s.replace(/'([^'<>]{1,40})'/g, "‘$1’");
    s = s.replace(/(?<=[\p{L}\d])'/gu, "’");
    s = s.replace(/&quot;([^&]*?)&quot;/g, lang === "uk" ? "«$1»" : "“$1”");
    s = s.replace(/\b(Compact) (?=\d)/g, `$1${NB}`).replace(/\bWindows CE\b/g, `Windows${NB}CE`)
      .replace(/(\d) (?=(?:seconds?|minutes?|MB|GB|frames|МБ|ГБ|секунд|кадр)(?![a-z]))/g, `$1${NB}`)
      .replace(/(\d) (?=(?:January|December|грудня)\b|грудня)/g, `$1${NB}`).replace(/\b(show) (it\.)/g, `$1${NB}$2`).replace(/(приблизно) (через) (?=\d)/g, `$1${NB}$2${NB}`)
      .replace(/\b(in) the (car|unit)\b/g, `$1${NB}the${NB}$2`).replace(/\bstand-in\b/g, '<span class="nb">stand-in</span>');
    if (lang === "uk") s = s.replace(/(?<![\p{L}\d’])([ВвУуЗзІіЙйАа]|[Нн][аеі]|[Дд](?:о|ля)|[Зз]а|[Тт]а|[Іі]з|[Пп]о|[Чч]и) (?=[\p{L}\d«])/gu, `$1${NB}`);
    if (lang === "ko") s = s.replace(/약 (?=\d)/g, `약${NB}`).replace(/새 화면/g, `새${NB}화면`);
    return s;
  }).join("");
}

export const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`]/g, "");

/** Text to a flat list of blocks. */
export function blocks(body) {
  const lines = body.replace(/<!--([\s\S]*?)-->/g, (_, c) => {
    const p = c.match(/^\s*(?:PLACE|media):\s*([\w-]+)/);
    return p ? `\n@@PLACE ${p[1]}\n` : "";
  }).split("\n");
  const out = [];
  for (let i = 0; i < lines.length;) {
    const l = lines[i];
    let m;
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(/^@@PLACE (.+)$/))) { out.push({ t: "place", id: m[1] }); i++; continue; }
    if ((m = l.match(/^(#{1,3}) (.+)$/))) { out.push({ t: "h" + m[1].length, text: m[2].trim() }); i++; continue; }
    if ((m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/))) {
      let j = i + 1;
      while (j < lines.length && !lines[j].trim()) j++;
      const c = (lines[j] || "").match(/^\*([^*].*)\*\s*$/);
      out.push({ t: "img", alt: m[1], name: m[2].split("/").pop().replace(/\.\w+$/, ""), caption: c ? c[1] : "" });
      i = c ? j + 1 : i + 1; continue;
    }
    if (/^(- |\d+\. )/.test(l)) {
      const ol = /^\d/.test(l), items = [];
      while (i < lines.length && (ol ? /^\d+\. / : /^- /).test(lines[i])) {
        let s = lines[i++].replace(/^(- |\d+\. )/, "");
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) s += " " + lines[i++].trim();
        items.push(s);
      }
      out.push({ t: ol ? "ol" : "ul", items }); continue;
    }
    if (l.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(lines[i++].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      out.push({ t: "table", head: rows[0], rows: rows.slice(2) }); continue;
    }
    const p = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,3} |!\[|- |\d+\. |\||@@PLACE)/.test(lines[i])) p.push(lines[i++]);
    if (!p.length) { throw new Error("Markdown not understood: " + l); }
    out.push({ t: "p", lines: p });
  }
  return out;
}

/** Blocks to { h1, intro: [blocks], sections: [{ title, blocks }] }. */
export function sections(list) {
  const doc = { h1: "", intro: [], sections: [] };
  let at = doc.intro;
  for (const b of list) {
    if (b.t === "h1") doc.h1 = b.text;
    else if (b.t === "h2") { doc.sections.push({ title: b.text, blocks: (at = []) }); }
    else at.push(b);
  }
  return doc;
}

export function html(b, { base }) {
  const inl = (s) => inline(s, base);
  switch (b.t) {
    // A question in bold on its own line, with the answer on the next line, keeps its line break.
    case "p": return `<p>${b.lines.map(inl).join("\n").replace(/^(<strong>[^\n]*<\/strong>)\n/, "$1<br>")}</p>`;
    case "h3": return `<h3>${inl(b.text)}</h3>`;
    case "ul": case "ol": return `<${b.t}>${b.items.map((x) => `<li>${inl(x)}</li>`).join("")}</${b.t}>`;
    case "table": return `<section class="table${b.head.length > 2 ? " three" : ""}" tabindex="0" aria-label="${esc(plain(b.head.filter(Boolean).join(", ")))}"><table><thead><tr>${b.head.map((c) => c ? `<th scope="col">${inl(c)}</th>` : "<td></td>").join("")}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => i ? `<td${b.head.length > 2 ? ` data-h="${esc(plain(b.head[i]))}"` : ""}>${inl(c)}</td>` : `<th scope="row">${inl(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></section>`;
    default: throw new Error("No HTML for block " + b.t);
  }
}
