// MessageProcessor.js - Enhanced StumbleChat Message Detection System
// Extracted from Dahlia Damnation bot for modular use
// Handles StumbleChat's complex HTML structure with defensive programming

class MessageProcessor {
  constructor(bot, config = {}) {
    this.bot = bot;
    
    // Configuration with sensible defaults
    this.config = {
      pollingInterval: config.pollingInterval || 2500,
      maxRecentMessages: config.maxRecentMessages || 100,
      duplicateWindow: config.duplicateWindow || 30000,
      commandDuplicateWindow: config.commandDuplicateWindow || 10000,
      messageRetentionTime: config.messageRetentionTime || 5 * 60 * 1000,
      ...config
    };
    
    // Message tracking and deduplication
    this.lastProcessedMessageIds = new Set();
    this.messageIdTimestamps = new Map();
    this.recentMessages = new Map();
    this.messageCounter = 0;
    
    // Bot response tracking
    this.lastBotResponseTime = 0;
    this.botResponseCooldown = 1000;
    
    // Processing state
    this.isProcessing = false;
    this.lastActiveUser = null;
    
    // Bot nickname patterns for self-detection
    this.botNicknames = new Set([
      'dahlia', 'damnation', 'dahliaDamnation', 'DahliaDamnation', 'dahlia_damnation',
      'deathdoll', 'deathdopest', 'deathDopest', 'DeathDopest', 'Deathdoll'
    ]);
    
    console.log("📨 MessageProcessor initialized with enhanced StumbleChat support");
  }

  /**
   * Enhanced message detection for StumbleChat's HTML structure
   * Handles both simple spans and complex div structures
   * @param {Object} page - Puppeteer page object
   * @param {string} roomName - Name of the room
   * @param {string} botNick - Bot's nickname in this room
   * @returns {Array} Array of detected messages
   */
  async checkForNewMessages(page, roomName, botNick) {
    try {
      // Execute sophisticated message detection script in the page context
      const messages = await page.evaluate(() => {
        // Enhanced message detection that handles both simple and complex message formats
        const detectedMessages = [];
        
        // Look for all elements with 'message common' class
        const messageElements = document.querySelectorAll('.message.common');
        
        messageElements.forEach((messageEl, index) => {
          try {
            // Determine message type based on element structure
            const isSimpleMessage = messageEl.tagName.toLowerCase() === 'span';
            const isComplexMessage = messageEl.tagName.toLowerCase() === 'div';
            
            if (isSimpleMessage) {
              // Handle simple span messages (like join notifications)
              const messageText = messageEl.textContent?.trim() || '';
              
              // Skip if this looks like a system message we don't want to process
              if (messageText.includes('just joined the party') || 
                  messageText.includes('left the room') ||
                  !messageText) {
                return;
              }
              
              // Create message object for simple messages
              const messageId = `simple_${index}_${Date.now()}`;
              detectedMessages.push({
                id: messageId,
                nick: 'System', // Default for simple messages
                msg: messageText,
                time: new Date().toLocaleTimeString(),
                type: 'simple'
              });
              
            } else if (isComplexMessage) {
              // Handle complex div messages (user chat messages)
              const nicknameEl = messageEl.querySelector('.nickname');
              const contentEl = messageEl.querySelector('.content');
              const timestampEl = messageEl.querySelector('.timestamp');
              
              if (nicknameEl && contentEl && timestampEl) {
                const nickname = nicknameEl.textContent?.trim() || '';
                const timestamp = timestampEl.textContent?.trim() || '';
                
                // Enhanced message content extraction for complex messages
                let messageContent = '';
                
                // Method 1: Look for message spans within content that aren't timestamps or hidden
                const messageSpans = contentEl.querySelectorAll('span:not(.timestamp):not(.hidden-selectable)');
                messageSpans.forEach(span => {
                  const text = span.textContent?.trim() || '';
                  // Skip timestamp-like content and empty spans
                  if (text && 
                      !text.match(/^\[?\d+:\d+:\d+\s*[AP]M\]?$/) && 
                      !text.includes('just joined') &&
                      !text.includes('left the room')) {
                    messageContent += text + ' ';
                  }
                });
                
                // Method 2: If no content found, try extracting from nested message elements
                if (!messageContent.trim()) {
                  const nestedMessages = contentEl.querySelectorAll('.message.common');
                  nestedMessages.forEach(nested => {
                    const nestedText = nested.textContent?.trim() || '';
                    if (nestedText && 
                        !nestedText.includes('just joined') &&
                        !nestedText.includes('left the room')) {
                      messageContent += nestedText + ' ';
                    }
                  });
                }
                
                // Method 3: Fallback - extract all text and filter out timestamps
                if (!messageContent.trim()) {
                  const fullText = contentEl.textContent || '';
                  const timestampText = timestampEl.textContent || '';
                  const hiddenText = contentEl.querySelector('.hidden-selectable')?.textContent || '';
                  
                  messageContent = fullText
                    .replace(timestampText, '')
                    .replace(hiddenText, '')
                    .replace(/\[?\d+:\d+:\d+\s*[AP]M\]?/g, '')
                    .trim();
                }
                
                // Create message object if we have valid content
                if (nickname && messageContent.trim() && timestamp) {
                  const messageId = `complex_${timestamp}_${nickname}_${messageContent.substring(0, 20)}`.replace(/[^a-zA-Z0-9]/g, '_');
                  
                  detectedMessages.push({
                    id: messageId,
                    nick: nickname,
                    msg: messageContent.trim(),
                    time: timestamp,
                    type: 'complex'
                  });
                }
              }
            }
          } catch (parseError) {
            console.log('Message parsing error:', parseError);
          }
        });
        
        return detectedMessages;
      });
      
      // Filter out bot's own messages and system messages we don't want to process
      const filteredMessages = messages.filter(msg => {
        const nickLower = msg.nick.toLowerCase();
        const botNickLower = botNick.toLowerCase();
        
        // Skip if it's from the bot itself
        if (nickLower === botNickLower || this.botNicknames.has(nickLower)) {
          return false;
        }
        
        // Skip system messages we don't want to respond to
        if (msg.nick === 'System' || 
            msg.msg.includes('just joined the party') ||
            msg.msg.includes('left the room')) {
          return false;
        }
        
        return true;
      });
      
      if (filteredMessages.length > 0) {
        console.log(`📨 Enhanced detection found ${filteredMessages.length} new messages in ${roomName}`);
      }
      
      return filteredMessages;
      
    } catch (error) {
      console.log(`📨 Enhanced detection failed for ${roomName}: ${error.message}`);
      return [];
    }
  }

  /**
   * Process a message with enhanced duplicate detection and owner privileges
   * @param {Object} messageData - Message data from StumbleChat
   * @param {Object} page - Puppeteer page object
   * @param {string} room - Room name
   * @param {string} botNick - Bot's nickname
   */
  async processMessage(messageData, page, room, botNick) {
    const { nick, msg, time } = messageData;
    
    // Enhanced loop prevention with better debugging
    const nickLower = nick.toLowerCase();
    const botNickLower = botNick.toLowerCase();
    
    // Safe checking for bot messages to prevent self-response loops
    const isBotMessage = nickLower === botNickLower || 
                        nick === this.bot.CONFIG.BOT_USER || 
                        this.botNicknames.has(nickLower);
    
    if (isBotMessage) {
      console.log(`[BOT SKIP] Ignoring bot message from ${nick}`);
      return;
    }
    
    // Check for owner privileges early for fast-track processing
    const isOwner = this.bot.isOwner ? this.bot.isOwner(nick) : false;
    const isCommand = msg.startsWith('.');
    
    // OWNER FAST-TRACK PROCESSING
    if (isOwner && isCommand) {
      const ownerKey = `${room}|${nick}|${msg}|${time}`;

      if (this.lastProcessedMessageIds.has(ownerKey)) {
        console.log(`[OWNER DEDUPE] Already handled: ${ownerKey}`);
        return;
      }

      this.lastProcessedMessageIds.add(ownerKey);
      this.messageIdTimestamps.set(ownerKey, Date.now());

      // Prune old keys (5 minute window)
      const cutoff = Date.now() - 5 * 60 * 1000;
      for (const [k, ts] of this.messageIdTimestamps.entries()) {
        if (ts < cutoff) {
          this.messageIdTimestamps.delete(k);
          this.lastProcessedMessageIds.delete(k);
        }
      }

      console.log(`[OWNER COMMAND] ${nick}: ${msg} - FAST TRACK WITH PRIVILEGES`);
      if (this.bot.logOwnerActivity) {
        this.bot.logOwnerActivity('fast_track_command', nick, { command: msg, room });
      }
      return await this.bot.handleCommand(page, nick, msg, room, botNick);
    }
    
    // REGULAR USER PROCESSING WITH PROTECTIONS
    this.messageCounter = (this.messageCounter || 0) + 1;
    const messageId = `${room}-${nick}-${time}-${this.messageCounter}`;
    
    const duplicateWindow = isCommand ? this.config.commandDuplicateWindow : this.config.duplicateWindow;
    const now = Date.now();
    
    // Enhanced duplicate detection (skipped for owners)
    if (!isOwner) {
      const store = this.messageIdTimestamps;

      // Clean old entries first
      const cutoffTime = now - duplicateWindow;
      for (const [id, ts] of store.entries()) {
        if (ts < cutoffTime) store.delete(id);
      }

      // Build a stable key for this message
      const messageKey = `${room}-${nick}-${msg}`;

      // Skip if we've seen this recently
      const lastTs = store.get(messageKey);
      if (lastTs && (now - lastTs) < duplicateWindow) {
        if (isCommand) {
          console.log(`[COMMAND DUPLICATE SKIP] ${room}-${nick}: "${msg}" (${now - lastTs}ms ago)`);
        } else {
          console.log(`[DUPLICATE SKIP] ${room}-${nick}: "${msg.substring(0, 30)}..."`);
        }
        return;
      }

      // Mark seen now
      store.set(messageKey, now);
    }
    
    // Clean up old entries to prevent memory leaks
    if (!isOwner && this.messageIdTimestamps.size > this.config.maxRecentMessages) {
      const entries = Array.from(this.messageIdTimestamps.entries());
      entries.sort((a, b) => a[1] - b[1]);
      const toRemove = entries.slice(0, Math.floor(this.config.maxRecentMessages / 2));
      toRemove.forEach(([key]) => this.messageIdTimestamps.delete(key));
    }
    
    // Post-response cooldown check (bypassed for owners)
    if (!isOwner || !this.bot.shouldBypassMessageCooldown || !this.bot.shouldBypassMessageCooldown(nick)) {
      const cooldownTime = isCommand ? 500 : this.botResponseCooldown;
      const timeSinceLastResponse = now - this.lastBotResponseTime;
      if (timeSinceLastResponse < cooldownTime) {
        if (isCommand) {
          console.log(`[COMMAND COOLDOWN] Reduced cooldown for command: ${timeSinceLastResponse}ms < ${cooldownTime}ms`);
        } else {
          console.log(`[COOLDOWN] Skipping due to cooldown: ${timeSinceLastResponse}ms < ${cooldownTime}ms`);
          return;
        }
      }
    }
    
    // Track last active user
    this.lastActiveUser = this.bot.getActualUsername ? this.bot.getActualUsername(nick) : nick;
    
    // Log accepted messages
    if (isCommand) {
      if (isOwner) {
        console.log(`[OWNER COMMAND ACCEPTED] [${room}] ${nick}: ${msg} - UNRESTRICTED ACCESS`);
      } else {
        console.log(`[COMMAND ACCEPTED] [${room}] ${nick}: ${msg}`);
      }
    } else {
      console.log(`[ACCEPTED] [${room}] ${nick}: ${msg}`);
    }
    
    // Prevent overlapping processing (bypassed for owners)
    if (!isOwner && this.isProcessing) {
      console.log(`[BUSY] Already processing, queuing message from ${nick}`);
      if (isCommand) {
        setTimeout(() => {
          if (!this.isProcessing) {
            this.processMessage(messageData, page, room, botNick);
          }
        }, 1000);
      }
      return;
    }
    
    this.isProcessing = true;
    
    try {
      // Route to appropriate processing method
      if (isCommand) {
        return await this.bot.handleCommand(page, nick, msg, room, botNick);
      } else {
        return await this.processRegularMessage(messageData, page, room, botNick);
      }
    } catch (processingError) {
      console.error(`[ERROR] Message processing failed: ${processingError.message}`);
      
      // For commands, try to send an error response
      if (isCommand) {
        try {
          const errorPrefix = isOwner ? "💀 Owner command encountered an issue:" : "💀 Command error - fix it:";
          await this.bot.sendMsg(page, `${errorPrefix} ${processingError.message.substring(0, 50)}...`);
        } catch (sendError) {
          console.error(`[ERROR] Could not send error message:`, sendError.message);
        }
      }
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process regular (non-command) messages
   * @param {Object} messageData - Message data
   * @param {Object} page - Puppeteer page object
   * @param {string} room - Room name
   * @param {string} botNick - Bot's nickname
   */
  async processRegularMessage(messageData, page, room, botNick) {
    const { nick, msg, time } = messageData;
    
    // Extract user data periodically
    if (Math.random() < 0.1 && this.bot.extractUserData) {
      await this.bot.extractUserData(page);
    }

    const actualUsername = this.bot.getActualUsername ? this.bot.getActualUsername(nick) : nick;
    
    // Remember interaction
    if (this.bot.rememberUser) {
      await this.bot.rememberUser(actualUsername, "message", { 
        content: msg, 
        room: room, 
        currentNickname: nick 
      });
    }
    
    // Self-awareness analysis
    if (this.bot.advancedSelfAwareness && typeof this.bot.advancedSelfAwareness.analyzeInteraction === 'function') {
      try {
        const interactionData = {
          type: 'message',
          username: actualUsername,
          nickname: nick,
          content: msg,
          room: room,
          success: true,
          complexity: 1
        };
        this.bot.advancedSelfAwareness.analyzeInteraction(interactionData);
      } catch (error) {
        // Silent fail for self-awareness
      }
    }

    // Process through emotional integration
    if (this.bot.emotionalIntegration && typeof this.bot.emotionalIntegration.processMessage === 'function') {
      try {
        await this.bot.emotionalIntegration.processMessage(messageData, page, room, botNick);
      } catch (error) {
        console.log('Emotional integration error:', error.message);
      }
    }

    // Music system integration
    if (this.bot.musicSystem && this.bot.musicSystem.shouldPlayMusicForMessage) {
      try {
        if (this.bot.musicSystem.shouldPlayMusicForMessage(msg, nick, room)) {
          const song = await this.bot.musicSystem.playMusicWithSocialAwareness(page, {
            room: room,
            autonomous: false,
            username: nick
          });
          if (song) {
            await this.bot.sendMsg(page, this.bot.musicSystem.generateMusicResponse(song));
            return;
          }
        }
      } catch (musicError) {
        console.log('Music system error:', musicError.message);
      }
    }

    // Check special triggers
    if (this.bot.checkSpecialTriggers) {
      const triggerResponse = this.bot.checkSpecialTriggers(msg, actualUsername, room);
      if (triggerResponse) {
        setTimeout(async () => {
          await this.bot.sendMsg(page, triggerResponse, true);
        }, Math.random() * 2000 + 1000);
        return;
      }
    }
    
    // Random paranoia responses
    if (Math.random() < 0.03 && this.bot.getParanoiaResponse) {
      const paranoiaResponse = this.bot.getParanoiaResponse(actualUsername, room);
      if (paranoiaResponse) {
        setTimeout(async () => {
          await this.bot.sendMsg(page, paranoiaResponse);
        }, Math.random() * 4000 + 2000);
      }
    }
  }

  /**
   * Get processing statistics
   * @returns {Object} Current processing stats
   */
  getProcessingStats() {
    return {
      isProcessing: this.isProcessing,
      trackedMessages: this.lastProcessedMessageIds.size,
      timestampedMessages: this.messageIdTimestamps.size,
      messageCounter: this.messageCounter,
      lastActiveUser: this.lastActiveUser,
      lastBotResponse: this.lastBotResponseTime,
      config: this.config
    };
  }

  /**
   * Cleanup processing data
   * Call periodically to prevent memory leaks
   */
  cleanup() {
    const now = Date.now();
    const cutoff = now - this.config.messageRetentionTime;
    
    // Clean old message IDs
    for (const [id, timestamp] of this.messageIdTimestamps.entries()) {
      if (timestamp < cutoff) {
        this.messageIdTimestamps.delete(id);
        this.lastProcessedMessageIds.delete(id);
      }
    }
    
    // Clean recent messages map
    for (const [key, timestamp] of this.recentMessages.entries()) {
      if (timestamp < cutoff) {
        this.recentMessages.delete(key);
      }
    }
    
    console.log(`📨 MessageProcessor cleanup complete - removed old entries`);
  }

  /**
   * Shutdown and cleanup
   */
  shutdown() {
    this.cleanup();
    this.isProcessing = false;
    console.log("📨 MessageProcessor shutdown complete");
  }
}

module.exports = MessageProcessor;