// packages\scraper\src\parse\wikitext.ts
function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getParamLine(src: string, key: string): string | undefined {
  const re = new RegExp(`^\\|${escapeRegExp(key)}\\s*=\\s*(.*?)\\s*$`, "mi");
  const m = src.match(re);
  return m?.[1]?.trim();
}

export function parseDateDotsToIso(dots: string): string | null {
  const m = dots.trim().match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  if (!m) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

/** Extracts the skill template after a parameter such as |skill1= or |defense=. */
export function extractSkillBlock(src: string, paramKey: string): string | null {
  const startRe = new RegExp(`^\\|${escapeRegExp(paramKey)}\\s*=\\s*(\\{\\{(?:Skill|UptieSkills)\\b)`, "mi");
  const match = startRe.exec(src);
  if (!match) return null;
  const start = match.index + match[0].length - match[1].length;

  let depth = 0;
  for (let i = start; i < src.length - 1; i++) {
    const two = src.slice(i, i + 2);
    if (two === "{{") depth++;
    else if (two === "}}") depth--;

    if (depth === 0) return src.slice(start, i + 2);
  }
  return null;
}

export function getSkillParam(skillBlock: string, key: string): string | undefined {
  const re = new RegExp(`\\|${escapeRegExp(key)}\\s*=\\s*([^|}]*)`, "i");
  const m = skillBlock.match(re);
  return m?.[1]?.trim();
}
