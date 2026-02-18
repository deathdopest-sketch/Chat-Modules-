// HellSpyObserver.js
// Silent command "wiretap" for a specific room (default: 'hell').
// Swallows unprivileged commands and tracks who replies to help detect other bots.

class HellSpyObserver {
  /**
   * @param {object} bot - your bot instance
   * @param {object} [options]
   * @param {string} [options.roomName='hell']
   * @param {number} [options.windowMs=12000] time window to attribute responders
   * @param {string[]} [options.commandPrefixes=['.','!']]
   * @param {number} [options.maxTrack=50] max observed commands to keep
   * @param {number} [options.botThreshold=0.5] score to treat a responder as "likely bot"
   */
  constructor(bot, options = {}) {
    this.bot = bot;
    this.config = {
      roomName: 'hell',
      windowMs: 12000,
      commandPrefixes: ['.', '!'],
      maxTrack: 50,
      botThreshold: 0.5,
      ...options
    };
    this.observed = new Map(); // id -> {room, origin, cmd, time, responders:Set}
  }

  // === public hooks you call from your pipeline ===

  // Swallow & record unprivileged commands in watched room. Return true if swallowed.
  handlePotentialCommand({ nick, msg, room, time }) {
    if (room !== this.config.roomName) return false;
    if (!this._isCommand(msg)) return false;
    if (this._isPrivileged(nick)) return false;

    // Record observation and DO NOT respond.
    this.recordObservedCommand({ nick, msg, room, time });
    try {
      const actual = this._actual(nick);
      this.bot.rememberUser?.(actual, "spy_observed_command", { room, msg, time });
    } catch {}
    this._log('observed_command', { room, nick, msg });
    return true;
  }

  // Attribute responders to any still-open observed commands
  notePotentialResponder({ room, nick, msg, time }) {
    if (!this.observed.size) return;

    const now = this._now(time);
    for (const oc of this.observed.values()) {
      if (oc.room !== room) continue;
      if (now - oc.time > this.config.windowMs) continue;
      if (nick === oc.originator) continue;

      // Evaluate likely-bot
      const known = !!(this.bot.interBotCommunication?.knownBots?.has?.(nick));
      const ns = this._analyzeNicknamePatterns(nick).score;
      const ms = this._analyzeMessagePatterns(msg).score;
      const score = Math.max(ns, ms);
      const likelyBot = known || score >= this.config.botThreshold;

      if (!likelyBot) continue;

      oc.responders.add(nick);
      this._log('observed_command_responder', { room, command: oc.cmd, origin: oc.originator, responder: nick });

      // Feed into richer detector if available
      try {
        this.bot.interBotCommunication?.detectAndRegisterBot?.(nick, msg, room, now);
      } catch {}

      // Breadcrumb memory
      try {
        const actual = this._actual(nick);
        this.bot.rememberUser?.(actual, "observed_command_response", {
          room, respondingTo: { user: oc.originator, cmd: oc.cmd }, time: now, score
        });
      } catch {}
    }
  }

  // You can call this from unknown-command handling to register + swallow.
  recordObservedCommand({ nick, msg, room, time }) {
    const id = `${room}:${this._now(time)}:${nick}:${Math.random().toString(36).slice(2,7)}`;
    this.observed.set(id, {
      id,
      room,
      originator: nick,
      cmd: msg,
      time: this._now(time),
      responders: new Set()
    });

    // cap memory
    if (this.observed.size > this.config.maxTrack) {
      const firstKey = this.observed.keys().next().value;
      this.observed.delete(firstKey);
    }
    // auto-expire slightly after window
    setTimeout(() => this.observed.delete(id), this.config.windowMs + 4000);
    return id;
  }

  // Optional: pull recent observations (for debugging or admin commands)
  getRecentObservations() {
    return Array.from(this.observed.values()).map(o => ({
      id: o.id, room: o.room, originator: o.originator, cmd: o.cmd,
      time: o.time, responders: Array.from(o.responders)
    }));
  }

  // === internals ===

  _isCommand(msg) {
    return typeof msg === 'string' && this.config.commandPrefixes.some(p => msg.startsWith(p));
  }

  _isPrivileged(nick) {
    const actual = this._actual(nick);
    const key = (actual || nick || '').toLowerCase();
    const profile = this.bot.userMemory?.get?.(key);
    const isFamily  = profile?.permissions?.isFamily  || this.bot.family?.has?.(key);
    const isBeloved = profile?.permissions?.isBeloved || false;
    const isRecruited = profile?.permissions?.isRecruited || false; // use if you track it
    return !!(isFamily || isBeloved || isRecruited);
  }

  _actual(nick) {
    try { return this.bot.getActualUsername?.(nick) || nick; }
    catch { return nick; }
  }

  _now(t) { return typeof t === 'number' ? t : Date.now(); }

  _log(type, data) {
    try {
      this.bot.interBotCommunication?.logConversationEvent?.(type, data);
    } catch {}
  }

  // Lightweight, self-contained heuristics; if your InterBotCommunication has richer ones,
  // we still run these (cheap) and also call into it above.
  _analyzeNicknamePatterns(nick) {
    const name = String(nick || "");
    const lower = name.toLowerCase();
    let score = 0; const evidence = [];

    if (this.bot?.botNicknames?.has?.(lower)) { score += 0.7; evidence.push('known_bot'); }
    if (lower === this.bot?.CONFIG?.BOT_USER?.toLowerCase?.()) { score += 0.8; evidence.push('self_user'); }

    const tokens = ['bot','ai','assistant','auto','daemon','system','mod','manager','music','dj','notifier','nightbot','chatgpt','gpt','llm'];
    if (tokens.some(t => lower.includes(t))) { score += 0.3; evidence.push('bot_token'); }

    if (/(^bot|bot$|ai$|_bot$)/i.test(name)) { score += 0.3; evidence.push('bot_affix'); }
    if (/\d{3,}$/.test(name)) { score += 0.2; evidence.push('numeric_suffix'); }
    if (/(.)\1{2,}/.test(name)) { score += 0.1; evidence.push('repeated_chars'); }
    if (name.length > 20 || name.length < 3) { score += 0.1; evidence.push('length_anomaly'); }

    return { method: 'nickname_patterns', score: Math.min(score, 1.0), evidence };
  }

  _analyzeMessagePatterns(message) {
    const msg = String(message || "");
    let score = 0; const evidence = [];
    const patterns = {
      actions: /^\*.*\*$/,
      emojiLead: /^[🤖👑💀🖤💄💕✨🥰💖💼⚡].*/,
      systemy: /system|protocol|processing|digital|calculat(e|ing|ed)|consciousness/i,
      personality: /literally|omg|totally|obviously|naturally|precisely/i
    };
    for (const [k, re] of Object.entries(patterns)) {
      if (re.test(msg)) { score += 0.2; evidence.push(k); }
    }
    return { method: 'message_patterns', score: Math.min(score, 1.0), evidence };
  }
}

// Convenience installer for all bots
function attachHellSpy(bot, options) {
  const spy = new HellSpyObserver(bot, options);
  bot.hellSpy = spy;

  // If InterBotCommunication exists but lacks helpers, wire simple delegates
  if (bot.interBotCommunication) {
    if (typeof bot.interBotCommunication.recordObservedCommand !== 'function') {
      bot.interBotCommunication.recordObservedCommand = (payload) => spy.recordObservedCommand(payload);
    }
    if (typeof bot.interBotCommunication.maybeMarkResponder !== 'function') {
      bot.interBotCommunication.maybeMarkResponder = (payload) => spy.notePotentialResponder(payload);
    }
  }
  return spy;
}

module.exports = { HellSpyObserver, attachHellSpy };
