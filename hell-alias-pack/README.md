# Hell Alias Pack (Outgoing-only)

This drop-in pack prevents your bots from printing the literal `u_u` **only in the `hell` room**.  
Instead, every outgoing occurrence becomes a **fresh, friendly alias** (per occurrence). Incoming messages are untouched.

## Files
- `src/aliasOut.ts` — core utility (`scrubUU`, `getRoomNameFromUrl`, `safeLog`)
- `src/puppeteerHellMiddleware.ts` — helper for Puppeteer nodes (`typeAndSendWithHellAlias`)
- `example/exampleSend.ts` — minimal usage example

## Install
```bash
npm i puppeteer-extra puppeteer-extra-plugin-stealth puppeteer
```

## Quick use in your node
```ts
import { scrubUU, getRoomNameFromUrl } from "./src/aliasOut";

// obtain room name (via URL)
const roomName = getRoomNameFromUrl(page.url());

// before sending any text:
const safeReply = scrubUU(replyText, roomName);

// then type + send to the site's input
```

### Or use the Puppeteer helper
```ts
import { typeAndSendWithHellAlias } from "./src/puppeteerHellMiddleware";

await typeAndSendWithHellAlias(page, replyText, {
  // inputSelector: '#chatInput',
  // sendSelector: '#sendButton',
  // pressEnter: true,
  // roomName: 'hell', // optional override
});
```

## Notes
- Outgoing-only. No changes to how you **read** chat.
- Matches `u_u` as a **whole word**, case-insensitive. (e.g., `U_U` is also aliased.)
- Only triggers when `roomName.toLowerCase() === "hell"`.
- Safe logging: use `safeLog(msg, roomName)` to avoid printing the literal name in logs for that room.
