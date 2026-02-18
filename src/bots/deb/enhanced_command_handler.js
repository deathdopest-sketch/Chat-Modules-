// EnhancedCommandHandler.js - Integrated Command Processing System
// Advanced command processing that integrates with all bot systems for sophisticated responses

class EnhancedCommandHandler {
  constructor(bot) {
    this.bot = bot;
    
    // Command registry with metadata
    this.commandRegistry = new Map();
    this.commandAliases = new Map();
    this.commandCategories = new Map();
    
    // Command execution statistics
    this.commandStats = {
      totalExecutions: 0,
      successfulExecutions: 0,
      failedExecutions: 0,
      commandPopularity: new Map(),
      userCommandStats: new Map(),
      averageExecutionTime: 0
    };
    
    // Command cooldown management
    this.globalCooldowns = new Map();
    this.userCooldowns = new Map();
    this.commandSpecificCooldowns = new Map();
    
    // Context-aware command suggestions
    this.contextualSuggestions = new Map();
    this.recentCommands = [];
    this.maxRecentCommands = 20;
    
    // Command validation and security
    this.commandValidators = new Map();
    this.securityFilters = [];
    this.rateLimiters = new Map();
    
    // Integration flags
    this.integratedSystems = {
      emotionalCore: false,
      personalitySystem: false,
      permissionManager: false,
      belovedSystem: false,
      musicSystem: false,
      memoryManager: false
    };
    
    this.initialize();
  }

  // === INITIALIZATION ===
  
  initialize() {
    console.log("⚡ Initializing enhanced command handler...");
    
    // Detect available systems
    this.detectIntegratedSystems();
    
    // Register core commands
    this.registerCoreCommands();
    
    // Register system-specific commands
    this.registerSystemCommands();
    
    // Initialize command categories
    this.initializeCommandCategories();
    
    // Setup security filters
    this.initializeSecurityFilters();
    
    console.log(`⚡ Enhanced command handler ready: ${this.commandRegistry.size} commands registered`);
  }

  detectIntegratedSystems() {
    this.integratedSystems.emotionalCore = !!(this.bot.emotionalCore);
    this.integratedSystems.personalitySystem = !!(this.bot.personalitySystem);
    this.integratedSystems.permissionManager = !!(this.bot.permissionManager);
    this.integratedSystems.belovedSystem = !!(this.bot.belovedSystem);
    this.integratedSystems.musicSystem = !!(this.bot.musicSystem);
    this.integratedSystems.memoryManager = !!(this.bot.memoryManager);
    
    const activeSystemsCount = Object.values(this.integratedSystems).filter(Boolean).length;
    console.log(`⚡ Detected ${activeSystemsCount} integrated systems`);
  }

  // === COMMAND REGISTRATION ===
  
  registerCommand(name, config) {
    const command = {
      name: name,
      aliases: config.aliases || [],
      description: config.description || `${name} command`,
      category: config.category || 'general',
      permission: config.permission || 'user',
      cooldown: config.cooldown || 0,
      usage: config.usage || `.${name}`,
      examples: config.examples || [],
      handler: config.handler,
      validator: config.validator || null,
      contextAware: config.contextAware || false,
      emotionalImpact: config.emotionalImpact || null,
      personalityInfluence: config.personalityInfluence || null,
      systemIntegration: config.systemIntegration || [],
      metadata: {
        registeredAt: Date.now(),
        executionCount: 0,
        lastExecuted: null,
        averageExecutionTime: 0
      }
    };
    
    this.commandRegistry.set(name, command);
    
    // Register aliases
    for (const alias of command.aliases) {
      this.commandAliases.set(alias, name);
    }
    
    // Add to category
    if (!this.commandCategories.has(command.category)) {
      this.commandCategories.set(command.category, []);
    }
    this.commandCategories.get(command.category).push(name);
    
    console.log(`⚡ Registered command: ${name} (${command.category})`);
  }

  registerCoreCommands() {
    // Enhanced ping with system integration
    this.registerCommand('ping', {
      description: 'Test bot responsiveness with system status',
      category: 'system',
      permission: 'user',
      contextAware: true,
      systemIntegration: ['all'],
      handler: this.handlePingCommand.bind(this)
    });

    // Advanced status command
    this.registerCommand('status', {
      description: 'Comprehensive bot status and system health',
      category: 'system',
      permission: 'user',
      contextAware: true,
      systemIntegration: ['all'],
      handler: this.handleStatusCommand.bind(this)
    });

    // Integrated help system
    this.registerCommand('help', {
      aliases: ['commands', 'h'],
      description: 'Contextual help and command assistance',
      category: 'system',
      permission: 'user',
      usage: '.help [command|category]',
      contextAware: true,
      handler: this.handleHelpCommand.bind(this)
    });

    // Enhanced assist command with personality integration
    this.registerCommand('assist', {
      description: 'Intelligent assistance based on user context',
      category: 'social',
      permission: 'user',
      contextAware: true,
      personalityInfluence: true,
      emotionalImpact: 'supportive',
      systemIntegration: ['emotionalCore', 'personalitySystem', 'permissionManager'],
      handler: this.handleAssistCommand.bind(this)
    });
  }

  registerSystemCommands() {
    // Owner commands
    if (this.integratedSystems.permissionManager) {
      this.registerCommand('shoot', {
        description: 'Grant undead status to user',
        category: 'admin',
        permission: 'owner',
        usage: '.shoot <username>',
        systemIntegration: ['permissionManager', 'emotionalCore'],
        handler: this.handleShootCommand.bind(this)
      });

      this.registerCommand('lychee', {
        description: 'Grant beloved status to user',
        category: 'admin',
        permission: 'owner',
        usage: '.lychee <username>',
        systemIntegration: ['permissionManager', 'belovedSystem', 'emotionalCore'],
        handler: this.handleLycheeCommand.bind(this)
      });
    }

    // Music system commands
    if (this.integratedSystems.musicSystem) {
      this.registerCommand('song', {
        aliases: ['music', 'play'],
        description: 'Request music with intelligent selection',
        category: 'entertainment',
        permission: 'trusted',
        usage: '.song <query>',
        cooldown: 30000,
        contextAware: true,
        emotionalImpact: 'positive',
        systemIntegration: ['musicSystem', 'emotionalCore'],
        handler: this.handleSongCommand.bind(this)
      });

      this.registerCommand('playlist', {
        description: 'Start intelligent playlist mode',
        category: 'entertainment',
        permission: 'moderator',
        usage: '.playlist [count]',
        systemIntegration: ['musicSystem'],
        handler: this.handlePlaylistCommand.bind(this)
      });
    }

    // Emotional system commands
    if (this.integratedSystems.emotionalCore) {
      this.registerCommand('mood', {
        description: 'Check or influence bot emotional state',
        category: 'emotional',
        permission: 'trusted',
        contextAware: true,
        emotionalImpact: 'variable',
        systemIntegration: ['emotionalCore', 'personalitySystem'],
        handler: this.handleMoodCommand.bind(this)
      });
    }

    // Memory system commands
    if (this.integratedSystems.memoryManager) {
      this.registerCommand('memory', {
        description: 'Interact with bot memory system',
        category: 'system',
        permission: 'admin',
        usage: '.memory <action>',
        systemIntegration: ['memoryManager'],
        handler: this.handleMemoryCommand.bind(this)
      });
    }
  }

  initializeCommandCategories() {
    const defaultCategories = ['system', 'social', 'entertainment', 'emotional', 'admin', 'beloved'];
    
    for (const category of defaultCategories) {
      if (!this.commandCategories.has(category)) {
        this.commandCategories.set(category, []);
      }
    }
  }

  initializeSecurityFilters() {
    // Rate limiting filter
    this.securityFilters.push({
      name: 'rate_limit',
      check: this.checkRateLimit.bind(this)
    });

    // Permission validation filter
    this.securityFilters.push({
      name: 'permission_check',
      check: this.checkPermissions.bind(this)
    });

    // Input validation filter
    this.securityFilters.push({
      name: 'input_validation',
      check: this.validateInput.bind(this)
    });
  }

  // === COMMAND EXECUTION ===
  
  async handleCommand(page, nick, msg, room, botNick) {
    const startTime = Date.now();
    
    try {
      // Parse command
      const parsed = this.parseCommand(msg);
      if (!parsed) {
        return false;
      }

      // Security checks
      const securityResult = await this.runSecurityFilters(parsed, nick, room);
      if (!securityResult.passed) {
        await this.handleSecurityFailure(page, nick, securityResult);
        return false;
      }

      // Get command definition
      const command = this.getCommand(parsed.command);
      if (!command) {
        await this.handleUnknownCommand(page, nick, parsed);
        return false;
      }

      // Context enrichment
      const context = await this.buildExecutionContext(parsed, nick, room, command);
      
      // Pre-execution hooks
      await this.runPreExecutionHooks(context);

      // Execute command
      const result = await this.executeCommand(command, page, nick, parsed.args, context);

      // Post-execution hooks
      await this.runPostExecutionHooks(context, result);

      // Update statistics
      this.updateCommandStats(command, nick, Date.now() - startTime, result.success);

      return result.success;

    } catch (error) {
      console.error(`[COMMAND] Execution error: ${error.message}`);
      await this.handleExecutionError(page, nick, msg, error);
      return false;
    }
  }

  parseCommand(msg) {
    if (!msg.startsWith('.')) {
      return null;
    }

    const parts = msg.slice(1).trim().split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    return {
      command: command,
      args: args,
      raw: msg,
      originalCommand: parts[0]
    };
  }

  getCommand(commandName) {
    // Check direct command
    if (this.commandRegistry.has(commandName)) {
      return this.commandRegistry.get(commandName);
    }

    // Check aliases
    if (this.commandAliases.has(commandName)) {
      const actualName = this.commandAliases.get(commandName);
      return this.commandRegistry.get(actualName);
    }

    return null;
  }

  async buildExecutionContext(parsed, nick, room, command) {
    const context = {
      command: parsed,
      user: {
        nick: nick,
        actualUsername: this.bot.getActualUsername ? this.bot.getActualUsername(nick) : nick,
        permissionLevel: 0,
        isOwner: false,
        isBeloved: false,
        emotionalProfile: null
      },
      room: room,
      timestamp: Date.now(),
      botState: {},
      systemStates: {}
    };

    // Enrich with permission data
    if (this.integratedSystems.permissionManager) {
      context.user.permissionLevel = this.bot.permissionManager.getUserPermissionLevel(context.user.actualUsername);
      context.user.isOwner = this.bot.isOwner ? this.bot.isOwner(nick) : false;
    }

    // Enrich with beloved status
    if (this.integratedSystems.belovedSystem) {
      context.user.isBeloved = this.bot.belovedSystem.isBelovedUser(context.user.actualUsername);
    }

    // Enrich with emotional data
    if (this.integratedSystems.emotionalCore) {
      context.user.emotionalProfile = this.bot.emotionalCore.getUserEmotionalProfile(context.user.actualUsername);
      context.systemStates.emotional = this.bot.emotionalCore.getEmotionalSystemStatus();
    }

    // Enrich with personality data
    if (this.integratedSystems.personalitySystem) {
      context.systemStates.personality = this.bot.personalitySystem.getPersonalitySystemStatus();
    }

    return context;
  }

  async executeCommand(command, page, nick, args, context) {
    try {
      // Update metadata
      command.metadata.executionCount++;
      command.metadata.lastExecuted = Date.now();

      // Execute the command handler
      const result = await command.handler(this.bot, page, nick, args, context);

      // Process emotional impact
      if (command.emotionalImpact && this.integratedSystems.emotionalCore) {
        this.processEmotionalImpact(command, context, result);
      }

      // Process personality influence
      if (command.personalityInfluence && this.integratedSystems.personalitySystem) {
        this.processPersonalityInfluence(command, context, result);
      }

      return {
        success: true,
        result: result,
        command: command.name
      };

    } catch (error) {
      console.error(`[COMMAND] Handler error for ${command.name}: ${error.message}`);
      return {
        success: false,
        error: error.message,
        command: command.name
      };
    }
  }

  // === COMMAND HANDLERS ===
  
  async handlePingCommand(bot, page, nick, args, context) {
    const isOwner = context.user.isOwner;
    const systemCount = Object.values(this.integratedSystems).filter(Boolean).length;
    
    let response = `💀 pong! ${systemCount} systems integrated`;
    
    if (isOwner) {
      response += ` | Owner privileges: UNLIMITED ACCESS`;
    }

    if (this.integratedSystems.emotionalCore) {
      const emotional = this.bot.emotionalCore.getEmotionalSystemStatus();
      response += ` | Mood: ${emotional.currentState}`;
    }

    await bot.sendMsg(page, response);
  }

  async handleStatusCommand(bot, page, nick, args, context) {
    const isOwner = context.user.isOwner;
    const permissionLevel = context.user.permissionLevel;
    
    let status = `💀 Bot Status: Operational | Permission Level: ${permissionLevel}`;

    if (isOwner) {
      status += ` | Owner: ${bot.ownerBypassCount || 0} bypasses used`;
    }

    if (this.integratedSystems.memoryManager) {
      const memory = bot.memoryManager ? bot.memoryManager.getMemorySystemStatus() : bot.getMemorySystemStatus();
      status += ` | Memory: ${memory.usersRemembered} users`;
    }

    if (this.integratedSystems.musicSystem) {
      const music = bot.musicSystem.getMusicSystemStatus();
      status += ` | Music: ${music.isActive ? 'Active' : 'Inactive'}`;
    }

    await bot.sendMsg(page, status);
  }

  async handleHelpCommand(bot, page, nick, args, context) {
    const query = args[0]?.toLowerCase();
    const userLevel = context.user.permissionLevel;
    const isOwner = context.user.isOwner;

    if (query) {
      // Specific command or category help
      const help = this.getSpecificHelp(query, userLevel, isOwner);
      await bot.sendMsg(page, help);
    } else {
      // General help
      const help = this.getGeneralHelp(userLevel, isOwner);
      await bot.sendMsg(page, help);
    }
  }

  async handleAssistCommand(bot, page, nick, args, context) {
    const isOwner = context.user.isOwner;
    const isBeloved = context.user.isBeloved;
    const permissionLevel = context.user.permissionLevel;

    let assistance = `💀 ${nick}, assistance available: `;

    if (isOwner) {
      assistance += "👑 Owner: Unlimited access to all systems and commands. No restrictions apply.";
    } else if (isBeloved) {
      assistance += "💖 Beloved: Access to emotional commands, priority responses, exclusive interactions.";
    } else if (permissionLevel >= 4) {
      assistance += "💀 Undead: Bot commands available. Use .help for command list.";
    } else {
      assistance += "Basic commands: .ping .status .help .curse - Ask owner for .shoot/.lychee for more access.";
    }

    // Add contextual suggestions
    if (this.integratedSystems.emotionalCore && isBeloved) {
      assistance += " Try: .mood, .forever, .vulnerable";
    }

    if (this.integratedSystems.musicSystem && permissionLevel >= 3) {
      assistance += " Music: .song <query>";
    }

    await bot.sendMsg(page, assistance);
  }

  async handleShootCommand(bot, page, nick, args, context) {
    if (!args[0]) {
      await bot.sendMsg(page, "💀 Usage: .shoot <username> - Grant undead status");
      return;
    }

    const target = bot.getActualUsername ? bot.getActualUsername(args[0]) : args[0];
    
    if (bot.permissionManager) {
      await bot.permissionManager.updateUserPermissions(target, "undead", true);
    } else {
      await bot.updateUserPermissions(target, "undead", true);
    }

    await bot.sendMsg(page, `💀 *shoots ${target}* Welcome to the undead, ${target}!`);

    // Trigger emotional response
    if (this.integratedSystems.emotionalCore) {
      bot.emotionalCore.processEmotionalTrigger('user_promotion', { target: target, promoter: nick });
    }
  }

  async handleLycheeCommand(bot, page, nick, args, context) {
    if (!args[0]) {
      await bot.sendMsg(page, "💖 Usage: .lychee <username> - Grant beloved status");
      return;
    }

    const target = bot.getActualUsername ? bot.getActualUsername(args[0]) : args[0];
    
    if (bot.permissionManager) {
      await bot.permissionManager.updateUserPermissions(target, "beloved", true);
    } else {
      await bot.updateUserPermissions(target, "beloved", true);
    }

    await bot.sendMsg(page, `💖 ${target} is now beloved and protected by eternal love...`);

    // Initialize in beloved system
    if (this.integratedSystems.belovedSystem) {
      await bot.belovedSystem.initializeBelovedUser(target);
    }

    // Trigger emotional response
    if (this.integratedSystems.emotionalCore) {
      bot.emotionalCore.processEmotionalTrigger('beloved_bonding', { target: target, grantor: nick });
    }
  }

  async handleSongCommand(bot, page, nick, args, context) {
    if (!args.length) {
      await bot.sendMsg(page, `${nick} - Usage: .song <query> - Request music`);
      return;
    }

    const query = args.join(' ');
    const result = await bot.musicSystem.processMusicRequest(query, context.user.actualUsername, context.room, page);
    
    if (result.success) {
      // Trigger positive emotional response
      if (this.integratedSystems.emotionalCore) {
        bot.emotionalCore.processEmotionalTrigger('music_shared', { user: nick, song: result.song });
      }
    } else {
      await bot.sendMsg(page, result.message);
    }
  }

  async handlePlaylistCommand(bot, page, nick, args, context) {
    const songCount = args[0] ? parseInt(args[0]) : 7;
    const started = await bot.musicSystem.startPlaylistMode(page, songCount, context.room);
    
    if (started) {
      await bot.sendMsg(page, `🎪 Playlist mode: ${songCount} songs queued`);
    } else {
      await bot.sendMsg(page, "🎪 Playlist mode already active");
    }
  }

  async handleMoodCommand(bot, page, nick, args, context) {
    if (!args.length) {
      const emotional = bot.emotionalCore.getEmotionalSystemStatus();
      await bot.sendMsg(page, `💜 Current mood: ${emotional.currentState} (${emotional.intensity.toFixed(2)} intensity)`);
    } else {
      // Attempt to influence mood (beloved users only)
      if (context.user.isBeloved) {
        const targetMood = args[0].toLowerCase();
        bot.emotionalCore.processEmotionalTrigger('beloved_mood_influence', { 
          user: nick, 
          targetMood: targetMood 
        });
        await bot.sendMsg(page, `💜 ${nick}, your influence on my emotional state is acknowledged...`);
      } else {
        await bot.sendMsg(page, `${nick} - Mood influence requires beloved status`);
      }
    }
  }

  async handleMemoryCommand(bot, page, nick, args, context) {
    const action = args[0]?.toLowerCase();
    
    switch (action) {
      case 'status':
        const status = bot.memoryManager.getMemorySystemStatus();
        await bot.sendMsg(page, `💾 Memory: ${status.usersRemembered} users, ${status.systemHealth} health`);
        break;
      case 'backup':
        await bot.memoryManager.createMemoryBackup('manual');
        await bot.sendMsg(page, "💾 Manual backup created");
        break;
      default:
        await bot.sendMsg(page, "💾 Usage: .memory <status|backup>");
    }
  }

  // === SECURITY AND VALIDATION ===
  
  async runSecurityFilters(parsed, nick, room) {
    for (const filter of this.securityFilters) {
      const result = await filter.check(parsed, nick, room);
      if (!result.passed) {
        return result;
      }
    }
    return { passed: true };
  }

  async checkRateLimit(parsed, nick, room) {
    const userKey = `${nick.toLowerCase()}_${room}`;
    const now = Date.now();
    const userLimits = this.rateLimiters.get(userKey) || { count: 0, resetTime: now + 60000 };
    
    if (now > userLimits.resetTime) {
      userLimits.count = 0;
      userLimits.resetTime = now + 60000;
    }
    
    userLimits.count++;
    this.rateLimiters.set(userKey, userLimits);
    
    // Allow higher limits for owners
    const limit = (this.bot.isOwner && this.bot.isOwner(nick)) ? 50 : 10;
    
    if (userLimits.count > limit) {
      return {
        passed: false,
        reason: 'rate_limit_exceeded',
        message: `${nick} - Command rate limit exceeded. Try again later.`
      };
    }
    
    return { passed: true };
  }

  async checkPermissions(parsed, nick, room) {
    const command = this.getCommand(parsed.command);
    if (!command) {
      return { passed: true }; // Let unknown command handler deal with it
    }
    
    if (this.integratedSystems.permissionManager) {
      const canExecute = this.bot.permissionManager.canExecuteCommand(nick, command.name);
      if (!canExecute) {
        return {
          passed: false,
          reason: 'insufficient_permissions',
          message: this.bot.permissionManager.getAccessDeniedMessage(nick, command.name)
        };
      }
    }
    
    return { passed: true };
  }

  async validateInput(parsed, nick, room) {
    // Basic input validation
    if (parsed.command.length > 50) {
      return {
        passed: false,
        reason: 'invalid_input',
        message: `${nick} - Command name too long`
      };
    }
    
    if (parsed.args.some(arg => arg.length > 200)) {
      return {
        passed: false,
        reason: 'invalid_input',
        message: `${nick} - Command argument too long`
      };
    }
    
    return { passed: true };
  }

  // === UTILITY METHODS ===
  
  hasCommand(command, context = {}) {
    return this.commandRegistry.has(command) || this.commandAliases.has(command);
  }

  canHandle(command, context = {}) {
    return this.hasCommand(command, context);
  }

  getSpecificHelp(query, userLevel, isOwner) {
    const command = this.getCommand(query);
    
    if (command) {
      let help = `💀 ${command.name}: ${command.description}`;
      help += `\nUsage: ${command.usage}`;
      if (command.aliases.length > 0) {
        help += `\nAliases: ${command.aliases.join(', ')}`;
      }
      return help;
    }
    
    // Check if it's a category
    if (this.commandCategories.has(query)) {
      const commands = this.commandCategories.get(query);
      return `💀 ${query} commands: ${commands.join(', ')}`;
    }
    
    return `💀 No help found for: ${query}`;
  }

  getGeneralHelp(userLevel, isOwner) {
    let help = "💀 Available commands: ";
    
    if (isOwner) {
      help += "👑 Owner: .shoot .lychee .burn .playlist .status";
    } else if (userLevel >= 5) {
      help += "💖 Beloved: .forever .attach .vulnerable .defend";
    } else if (userLevel >= 4) {
      help += "💀 Undead: .ping .status .curse .rawr .emo";
    } else {
      help += "Basic: .ping .status .help .assist";
    }
    
    help += " | Use .help <command> for details";
    return help;
  }

  processEmotionalImpact(command, context, result) {
    if (!this.bot.emotionalCore) return;
    
    const impact = command.emotionalImpact;
    const triggerType = `command_${impact}`;
    
    this.bot.emotionalCore.processEmotionalTrigger(triggerType, {
      command: command.name,
      user: context.user.nick,
      success: result.success || true
    });
  }

  processPersonalityInfluence(command, context, result) {
    if (!this.bot.personalitySystem) return;
    
    this.bot.personalitySystem.processPersonalityTrigger('command_interaction', {
      command: command.name,
      user: context.user.nick,
      intensity: 0.3
    });
  }

  async runPreExecutionHooks(context) {
    // Update last active user for music system
    if (this.integratedSystems.musicSystem) {
      this.bot.lastActiveUser = context.user.actualUsername;
    }
  }

  async runPostExecutionHooks(context, result) {
    // Record command in recent history
    this.recentCommands.push({
      command: context.command.command,
      user: context.user.nick,
      timestamp: Date.now(),
      success: result.success
    });
    
    if (this.recentCommands.length > this.maxRecentCommands) {
      this.recentCommands = this.recentCommands.slice(-this.maxRecentCommands);
    }
  }

  updateCommandStats(command, nick, executionTime, success) {
    this.commandStats.totalExecutions++;
    
    if (success) {
      this.commandStats.successfulExecutions++;
    } else {
      this.commandStats.failedExecutions++;
    }
    
    // Update command popularity
    const popularity = this.commandStats.commandPopularity.get(command.name) || 0;
    this.commandStats.commandPopularity.set(command.name, popularity + 1);
    
    // Update user stats
    const userStats = this.commandStats.userCommandStats.get(nick) || { total: 0, successful: 0 };
    userStats.total++;
    if (success) userStats.successful++;
    this.commandStats.userCommandStats.set(nick, userStats);
    
    // Update execution time
    command.metadata.averageExecutionTime = 
      (command.metadata.averageExecutionTime + executionTime) / 2;
  }

  async handleUnknownCommand(page, nick, parsed) {
    const suggestions = this.getCommandSuggestions(parsed.command);
    let response = `💀 Unknown command: .${parsed.command}`;
    
    if (suggestions.length > 0) {
      response += ` | Did you mean: ${suggestions.join(', ')}?`;
    }
    
    response += " | Use .help for available commands";
    await this.bot.sendMsg(page, response);
  }

  getCommandSuggestions(command) {
    const suggestions = [];
    const commandNames = Array.from(this.commandRegistry.keys());
    
    for (const name of commandNames) {
      if (name.includes(command) || command.includes(name)) {
        suggestions.push(name);
      }
    }
    
    return suggestions.slice(0, 3);
  }

  async handleSecurityFailure(page, nick, securityResult) {
    if (securityResult.message) {
      await this.bot.sendMsg(page, securityResult.message);
    }
  }

  async handleExecutionError(page, nick, msg, error) {
    console.error(`[COMMAND] Execution error for ${nick}: ${msg} - ${error.message}`);
    await this.bot.sendMsg(page, `💀 Command execution failed: ${error.message.substring(0, 50)}...`);
  }

  // === STATUS AND MONITORING ===
  
  getSystemStatus() {
    return {
      totalCommands: this.commandRegistry.size,
      categories: this.commandCategories.size,
      aliases: this.commandAliases.size,
      integrations: this.integratedSystems,
      statistics: this.commandStats,
      recentActivity: this.recentCommands.slice(-5),
      systemHealth: "Operational"
    };
  }
}

module.exports = EnhancedCommandHandler;