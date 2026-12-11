import { expect, test } from "bun:test";
import { announcementMessages } from "../src/announcements";
import type { Announcement } from "../src/model";

const post: Announcement = {
  postId: "123",
  postedAt: "2026-12-11T21:00:18Z",
  resetType: "automatic",
  url: "https://x.com/i/status/123",
};
const heading =
  '<a href="https://x.com/i/status/123"><b>auto reset announcement</b></a>';

test("the linked title is bold and the complete post is quoted", () => {
  expect(
    announcementMessages(
      post,
      "Automatic reset at 4pm PST.\n\nFor A & B <3 https://example.com/?a=1&b=2",
    ),
  ).toEqual([
    `${heading}\n\n<b>expected</b>: dec 12, 5am (UTC+5)\n\n<blockquote>Automatic reset at 4pm PST.\n\nFor A &amp; B &lt;3 https://example.com/?a=1&amp;b=2</blockquote>`,
  ]);
});

test.each([
  ["Reset lands by 8pm PST.", "by dec 12, 9am"],
  ["Reset at 8:30pm PST on Dec 12.", "dec 13, 9:30am"],
  ["Reset: Dec 12, 9pm (UTC+5).", "dec 12, 9pm"],
  ["Reset will be at 4pm PST.", "dec 12, 5am"],
  ["Reset tomorrow at 4pm PST.", "dec 13, 5am"],
  ["By midnight PST", "by dec 12, 1pm"],
])("includes an explicit time for %s", (text, expected) => {
  expect(announcementMessages(post, text)[0]).toContain(
    `<b>expected</b>: ${expected} (UTC+5)`,
  );
});

test("relative dates use the announced zone's date at publication", () => {
  const late = { ...post, postedAt: "2026-12-12T06:00:00Z" };
  expect(announcementMessages(late, "Reset tomorrow at 4pm PST.")[0]).toContain(
    "<b>expected</b>: dec 13, 5am (UTC+5)",
  );
});

test.each([
  "Reset tomorrow around 4pm PST.",
  "Reset around 4pm PST.",
  "Reset by EOD.",
  "Reset at 4pm.",
  "Reset at 4pm PST or 5pm PST.",
  "Reset at 1pm PST.",
  "Demo at 4pm PST. The reset is live.",
])("omits a missing, ambiguous or past time for %s", (text) => {
  expect(announcementMessages(post, text)).toEqual([
    `${heading}\n\n<blockquote>${text}</blockquote>`,
  ]);
});

test("banked, mixed and unclassified posts have appropriate titles", () => {
  const text = "Banked reset at 3pm PST. Auto reset at 4pm PST.";
  expect(announcementMessages({ ...post, resetType: "banked" }, text)).toEqual([
    `${heading.replace("auto", "banked")}\n\n<blockquote>${text}</blockquote>`,
  ]);
  expect(
    announcementMessages({ ...post, resetType: "both" }, text)[0],
  ).toContain(
    "<b>auto + banked reset announcement</b></a>\n\n<b>expected</b>: dec 12, 5am",
  );
  expect(
    announcementMessages(
      { ...post, resetType: "both" },
      "Reset at 4pm PST.",
    )[0],
  ).not.toContain("<b>expected</b>");
  expect(announcementMessages({ ...post, resetType: null }, null)).toEqual([
    heading.replace("auto", "codex"),
  ]);
  expect(announcementMessages(post, null)).toEqual([heading]);
});

test("long posts are quoted in order without losing text or splitting emoji", () => {
  const body = `${"a".repeat(3799)}👀${"b".repeat(510)}`;
  const messages = announcementMessages(post, body);
  expect(messages).toEqual([
    `${heading}\n\n<blockquote>${"a".repeat(3799)}</blockquote>`,
    `${heading}\n\n<blockquote>👀${"b".repeat(510)}</blockquote>`,
  ]);
  expect(messages.every((message) => message.length <= 4096)).toBe(true);
});
