/**
 * Reads the settings block at the top of a Markdown post:
 *
 *   ---
 *   id: 4
 *   title: "My post"
 *   tags: ["llm", "rag"]
 *   ---
 *   Post body…
 *
 * Values are JSON (quoted strings, numbers, arrays); a bare date like
 * 2026-12-01 is kept as text. Returns { data, content }.
 */
export function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, content: source };

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon === -1) throw new Error(`Invalid front matter line: "${line}"`);
    const key = line.slice(0, colon).trim();
    const raw = line.slice(colon + 1).trim();
    try {
      data[key] = JSON.parse(raw);
    } catch {
      data[key] = raw; // plain text such as a date
    }
  }
  return { data, content: match[2].trim() };
}
