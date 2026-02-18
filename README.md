# bot-upgrade-modules

Modular AI bot system — drop-in upgrades for StumbleChat bots and any compatible bot framework.
Each module is fully self-contained and can be wired independently.

## Structure

```
src/
├── core/           Foundation — memory, permissions, rate limiting, owner privileges
├── communication/  Multi-room management, message processing, conversation flow
├── intelligence/   Emotional core, personality, self-awareness, reasoning, dialogue
├── features/       Random messages, music system
├── templates/      Generic bot-agnostic NLU, memory, reasoning templates
├── integrations/
│   └── hellspy/    Silent room surveillance + bot detection
└── bots/
    └── deb/        Debbie-specific implementations (NLU, config, health monitor, etc.)

hell-alias-pack/    TypeScript drop-in — prevents literal u_u in outgoing messages
DethAIFunctions/    DethBot functions + StumbleChat selectors reference
GUI Templates/      Reaper-themed tkinter GUI template (Python)
```

## Quick Wire (any bot)

```js
const {
  MemoryManager,
  PermissionManager,
  EmotionalCore,
  PersonalitySystem,
  MessageProcessor,
  MultiRoomManager,
} = require('./bot-upgrade-modules');

// In your bot constructor:
this.memory      = new MemoryManager({ dataDir: './data' });
this.permissions = new PermissionManager({ owner: 'YourNick' });
this.emotions    = new EmotionalCore();
this.personality = new PersonalitySystem();
```

## HellSpy

```js
const { wireHellSpy } = require('./src/integrations/hellspy/hellspyIntegration');

wireHellSpy(this, { roomName: 'hell', windowMs: 12000 });
```

See `src/integrations/hellspy/README.md` for full docs.

## Hell Alias Pack (TypeScript)

Prevents `u_u` from appearing in outgoing messages in the `hell` room.

```ts
import { scrubUU, getRoomNameFromUrl } from './hell-alias-pack/src/aliasOut';
const safeText = scrubUU(replyText, getRoomNameFromUrl(page.url()));
```

See `hell-alias-pack/README.md` for full docs.

## Generic Templates

The `src/templates/` folder contains bot-agnostic versions of all AI systems.
Copy and customize for any bot personality:

| File | Class | Purpose |
|------|-------|---------|
| `generic_nlu_template.js` | `GenericNLU` | NLU engine — intent, sentiment, subtext |
| `generic_memory_template.js` | `GenericMemoryNetwork` | User profile + interaction history |
| `generic_reasoning_template.js` | `GenericReasoningEngine` | Multi-step logical inference |
| `generic_memory_manager_template.js` | `GenericMemoryManager` | File-backed persistence + backups |
| `generic_memory_network.js` | `GenericAIMemoryNetwork` | Associative memory + long-term promotion |
| `generic_social_context.js` | `GenericAISocialContext` | Conversation dynamics + response timing |
