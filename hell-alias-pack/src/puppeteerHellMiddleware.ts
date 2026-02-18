// src/puppeteerHellMiddleware.ts
// Minimal helper for Puppeteer-based bots. Outgoing-only scrubbing in "hell".
import type { Page } from "puppeteer";
import { scrubUU, getRoomNameFromUrl } from "./aliasOut";

type SendOpts = {
  inputSelector?: string;   // default: 'textarea, [contenteditable="true"], input[type="text"]'
  sendSelector?: string;    // if provided, will click instead of pressing Enter
  pressEnter?: boolean;     // default true
  /** optionally pass roomName to skip DOM/URL detection */
  roomName?: string;
};

/**
 * Type and send a message, replacing "u_u" with a random friendly alias *only* in the "hell" room.
 * This does NOT touch incoming messages.
 */
export async function typeAndSendWithHellAlias(page: Page, rawText: string, opts: SendOpts = {}) {
  const inputSelector = opts.inputSelector || 'textarea, [contenteditable="true"], input[type="text"]';

  // Decide the room name (prefer explicit, fallback to URL, then DOM)
  let room = (opts.roomName || "").toLowerCase();
  if (!room) {
    room = getRoomNameFromUrl(page.url());
  }
  if (!room) {
    // last resort: read a likely room-title element
    try {
      room = (await page.$eval(".room-title, header h1, [data-room-name], h1", el => (el.textContent || "").trim().toLowerCase())) || "";
    } catch {
      room = "";
    }
  }

  const text = scrubUU(rawText, room);

  await page.waitForSelector(inputSelector, { timeout: 10_000 });
  await page.evaluate(({ sel, v }) => {
    const el = document.querySelector(sel) as any;
    if (!el) return;
    if (el.isContentEditable) {
      el.textContent = v;
      el.dispatchEvent(new InputEvent("input", { bubbles: true }));
    } else {
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, { sel: inputSelector, v: text });

  if (opts.sendSelector) {
    await page.click(opts.sendSelector);
  } else if (opts.pressEnter !== false) {
    await page.keyboard.press("Enter");
  }

  return { textSent: text, room };
}
