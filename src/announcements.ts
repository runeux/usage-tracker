import { parse } from "chrono-node/en";
import { escapeHtml, formatDate } from "./messages";
import type { Announcement } from "./model";

const titles = {
  automatic: "auto reset announcement",
  banked: "banked reset announcement",
  both: "auto + banked reset announcement",
} as const;

function expectedReset(post: Announcement, text: string): string | null {
  if (post.resetType !== "automatic" && post.resetType !== "both") return null;

  const clauses = Array.from(
    text.matchAll(
      /\b(?:(auto(?:matic)?|banked|global)[ \t]+)?reset(?:[ \t]*:[ \t]*|[ \t]+)(?:(?:lands?|happens?|will (?:land|happen|be)|(?:is )?(?:scheduled|set|planned) for|is expected)[ \t]+)?/gi,
    ),
  )
    .filter((match) => {
      const type = match[1]?.toLowerCase();
      return (
        type !== "banked" &&
        (type !== undefined || post.resetType === "automatic")
      );
    })
    .map((match) => text.slice(match.index + match[0].length));
  if (post.resetType === "automatic" && /^(?:by|at)\s/i.test(text))
    clauses.push(text);

  const instant = new Date(post.postedAt);
  const times = new Set<string>();
  for (const clause of clauses) {
    const by = /^by\s+/i.test(clause);
    const expression = clause
      .replace(/^(?:(?:by|at|on)\s+)+/i, "")
      .split(/\r?\n/, 1)[0];
    if (!expression) continue;

    const [initial] = parse(expression, { instant, timezone: 0 });
    const timezone = initial?.start.get("timezoneOffset");
    if (
      !initial ||
      timezone == null ||
      initial.index !== 0 ||
      initial.end ||
      !initial.start.isCertain("hour") ||
      !initial.start.isCertain("timezoneOffset") ||
      /^\s*(?:or\b|and\b|until\b|ish\b|[-–])/i.test(
        expression.slice(initial.text.length),
      )
    )
      continue;

    // anchor relative dates to the post's calendar day in the announced zone.
    const [local] = parse(expression, { instant, timezone });
    const reset = local?.date();
    if (!reset || reset <= instant) continue;
    const date = formatDate(reset.getTime() / 1000).replace(
      /(?::00)? (?=[ap]m$)/,
      "",
    );
    times.add(`${by ? "by " : ""}${date} (UTC+5)`);
  }
  return times.size === 1 ? ([...times][0] ?? null) : null;
}

export function announcementMessages(
  post: Announcement,
  body: string | null,
): string[] {
  const title = post.resetType
    ? titles[post.resetType]
    : "codex reset announcement";
  const href = escapeHtml(post.url).replaceAll('"', "&quot;");
  const heading = `<a href="${href}"><b>${title}</b></a>`;
  if (!body) return [heading];

  const expected = expectedReset(post, body);
  const first = expected
    ? `${heading}\n\n<b>expected</b>: ${expected}`
    : heading;
  const messages: string[] = [];
  // leave room for the heading under telegram's 4096-character limit.
  const limit = 3800;
  let remaining = body;
  while (remaining.length > limit) {
    const boundary = Math.max(
      remaining.lastIndexOf("\n", limit - 1),
      remaining.lastIndexOf(" ", limit - 1),
    );
    const last = remaining.charCodeAt(limit - 1);
    let end = limit;
    if (boundary >= limit / 2) end = boundary + 1;
    else if (last >= 0xd800 && last <= 0xdbff) end--;
    messages.push(remaining.slice(0, end));
    remaining = remaining.slice(end);
  }
  messages.push(remaining);
  return messages.map(
    (text, index) =>
      `${index === 0 ? first : heading}\n\n<blockquote>${escapeHtml(text)}</blockquote>`,
  );
}
