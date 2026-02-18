# HellSpy Integration Guide

HellSpyObserver is a **silent surveillance module** that:
- Swallows unprivileged commands in a target room (default: `hell`).
- Tracks who responds to swallowed commands (to detect bots).
- Attributes responders using heuristics + InterBotCommunication.

This guide explains how to integrate it into your bots using `hellspyIntegration.js`.

---

## 1. Installation

Place these files in your bot project:
- `HellSpyObserver.js` (already present in your repo)
- `hellspyIntegration.js` (this wiring module)
- `README_HellSpy.md` (this guide)

Example tree:
```
/bot
  D_D_❤v2.1.js
  messageProcessor.js
  HellSpyObserver.js
  hellspyIntegration.js
  README_HellSpy.md
```

---

## 2. Wiring Into a Bot

In your bot’s constructor (after `this.messageProcessor` is created):

```js
try {
  const { wireHellSpy } = require('./hellspyIntegration');
  wireHellSpy(this, {
    roomName: 'hell',
    windowMs: 12000,
    commandPrefixes: ['.','!'],
    maxTrack: 50,
    botThreshold: 0.5
  });
  console.log('👁️ HellSpy wired via integration module');
} catch (err) {
  console.log('⚠️ Could not wire HellSpy:', err.message);
}
```

---

## 3. What It Does

- **Swallow:** Blocks unprivileged commands in the watched room.
- **Observe:** Stores attempts in memory (`bot.hellSpy.observed`).
- **Attribute:** Tracks bot-like responders within the window.
- **Register:** Feeds into `interBotCommunication` if available.
- **Memory:** Saves spy data in `bot.rememberUser`.

---

## 4. Debug Command

Owner-only command to view spy logs:

```js
hellspy: async (bot, page, nick, args) => {
  if (!bot.isOwner(nick)) {
    await bot.sendMsg(page, "💀 You lack access to HellSpy logs.");
    return;
  }
  const logs = bot.hellSpy?.getRecentObservations() || [];
  await bot.sendMsg(page, `👁️ Observations: ${JSON.stringify(logs, null, 2).slice(0,500)}...`);
}
```

---

## 5. Unwiring

Disable HellSpy at runtime:

```js
const { unwireHellSpy } = require('./hellspyIntegration');
unwireHellSpy(bot);
```

---

## 6. Reuse Across Bots

Drop `HellSpyObserver.js` + `hellspyIntegration.js` into any bot repo.  
Call `wireHellSpy(this)` in its constructor. Done.

---

👁️ **Result:**  
Your bot silently surveils the `hell` room, ignoring unprivileged commands but recording who answers them.
