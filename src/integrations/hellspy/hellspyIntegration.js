// hellspyIntegration.js
// Portable, idempotent wiring for HellSpyObserver across any bot with a messageProcessor.

let Attach, Observer;
try {
  ({ attachHellSpy: Attach, HellSpyObserver: Observer } = require('./HellSpyObserver'));
} catch (e) {
  console.warn('⚠️ hellspyIntegration: HellSpyObserver not found. Wiring will be a no-op.');
}

/**
 * Wire HellSpy into a bot instance.
 * @param {object} bot - Your bot (must have .messageProcessor with processMessage)
 * @param {object} options - Config overrides (see HellSpyObserver)
 */
function wireHellSpy(bot, options = {}) {
  if (!bot || typeof bot !== 'object') return false;
  if (bot.__hellSpyWired) return true;
  if (!Attach || !Observer) return false;

  try {
    bot.hellSpy = Attach(bot, { roomName: 'hell', ...options });
    console.log('👁️ hellspyIntegration: HellSpy attached.');
  } catch (e) {
    console.warn('⚠️ hellspyIntegration: attachHellSpy failed, trying direct:', e.message);
    try {
      bot.hellSpy = new Observer(bot, { roomName: 'hell', ...options });
    } catch (e2) {
      console.warn('❌ hellspyIntegration: could not construct HellSpyObserver:', e2.message);
      return false;
    }
  }

  const mp = bot.messageProcessor;
  if (!mp || typeof mp.processMessage !== 'function') {
    console.warn('⚠️ hellspyIntegration: no messageProcessor found.');
    bot.__hellSpyWired = true;
    return true;
  }

  if (!mp.__hellSpyOriginalProcess) {
    mp.__hellSpyOriginalProcess = mp.processMessage.bind(mp);
  }

  mp.processMessage = async function wrappedProcessMessage(messageData, page, room, botNick) {
    try {
      const { nick, msg, time } = messageData || {};
      if (bot.hellSpy) {
        const swallowed = bot.hellSpy.handlePotentialCommand({ nick, msg, room, time });
        if (swallowed) {
          console.log(`[hellspy] swallowed unprivileged cmd from ${nick} in ${room}`);
          return;
        }
        bot.hellSpy.notePotentialResponder({ room, nick, msg, time });
      }
    } catch (e) {
      console.warn('hellspyIntegration: hook error:', e.message);
    }
    return mp.__hellSpyOriginalProcess(messageData, page, room, botNick);
  };

  bot.__hellSpyWired = true;
  return true;
}

function unwireHellSpy(bot) {
  if (!bot || !bot.__hellSpyWired) return false;
  const mp = bot.messageProcessor;
  if (mp && mp.__hellSpyOriginalProcess) {
    mp.processMessage = mp.__hellSpyOriginalProcess;
    delete mp.__hellSpyOriginalProcess;
  }
  delete bot.hellSpy;
  delete bot.__hellSpyWired;
  console.log('👁️ hellspyIntegration: unwired.');
  return true;
}

module.exports = { wireHellSpy, unwireHellSpy };
