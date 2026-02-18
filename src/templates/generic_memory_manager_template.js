// Generic_MemoryManager_Template.js - Adaptable Memory Persistence System
// Customize the sections marked with [CUSTOMIZE] for your specific bot

const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');

class GenericMemoryManager {
  constructor(bot, config = {}) {
    this.bot = bot;
    
    // [CUSTOMIZE] - Configuration for your bot's storage needs
    this.config = {
      baseStoragePath: config.baseStoragePath || './bot_memory',
      enableAutoBackup: config.enableAutoBackup !== false,
      backupInterval: config.backupInterval || 30 * 60 * 1000, // 30 minutes
      maxBackupsToKeep: config.maxBackupsToKeep || 48, // 24 hours worth
      saveReportInterval: config.saveReportInterval || 15 * 60 * 1000, // 15 minutes
      maxRecentSaves: config.maxRecentSaves || 25, // Auto-save frequency
      enableIntegrityChecks: config.enableIntegrityChecks !== false,
      enableChatLogging: config.enableChatLogging !== false,
      maxChatHistory: config.maxChatHistory || 1000, // Chat messages to keep
      ...config
    };

    // Memory tracking structures for generic bot
    this.userMemory = new Map();           // username -> user profile
    this.nicknameToUsername = new Map();   // nickname -> username mapping
    this.usernameToNickname = new Map();   // username -> current nickname
    this.chatHistory = [];                 // Recent chat messages
    this.relationshipData = new Map();     // username -> relationship info
    
    // [CUSTOMIZE] - Add domain-specific tracking structures
    this.domainSpecificData = new Map();   // Store your bot's specialized data
    this.userPreferences = new Map();      // General user preferences
    this.interactionHistory = new Map();   // Detailed interaction tracking
    
    // System statistics tracking
    this.memoryStats = {
      usersRemembered: 0,
      interactionsLogged: 0,
      chatMessagesLogged: 0,
      sessionsActive: 0,
      memoryIntegrity: true,
      lastSaveTime: null,
      lastBackupTime: null,
      
      // [CUSTOMIZE] - Add your bot's specific metrics
      customMetric1: 0,
      customMetric2: 0,
      domainSpecificCounter: 0
    };

    // Save tracking
    this.lastSuccessfulSaveReport = 0;
    this.totalSavesSinceLastReport = 0;
    this.saveOperationQueue = [];
    this.isSaving = false;

    // [CUSTOMIZE] - Organized directory structure for your bot
    this.memoryDirectories = this.createDirectoryStructure();
    this.memoryFiles = this.createFilePathStructure();

    // Backup system
    this.backupTimer = null;
    this.lastBackupTime = 0;

    console.log("🧠 Generic Memory Manager initialized - Persistent storage active");
    console.log(`📁 Storage location: ${this.config.baseStoragePath}`);
  }

  /**
   * [CUSTOMIZE] - Create organized directory structure for your bot's data
   */
  createDirectoryStructure() {
    const baseDir = this.config.baseStoragePath;
    
    return {
      userProfiles: path.join(baseDir, 'User_Profiles'),        // User data and relationships
      chatLogs: path.join(baseDir, 'Chat_Logs'),                // Conversation history
      systemState: path.join(baseDir, 'System_State'),          // Bot configuration and state
      backups: path.join(baseDir, 'Backups'),                   // Automated backups
      analytics: path.join(baseDir, 'Analytics'),               // Usage statistics
      temp: path.join(baseDir, 'Temp'),                         // Temporary files
      
      // [CUSTOMIZE] - Add your domain-specific directories
      domainData: path.join(baseDir, 'Domain_Data'),            // Your bot's specialized data
      preferences: path.join(baseDir, 'User_Preferences'),      // User preference data
      logs: path.join(baseDir, 'System_Logs')                   // System activity logs
    };
  }

  /**
   * [CUSTOMIZE] - Define specific file paths for your data types
   */
  createFilePathStructure() {
    const dirs = this.memoryDirectories;
    
    return {
      // Core user data files
      userProfiles: path.join(dirs.userProfiles, 'user_profiles.json'),
      userRelationships: path.join(dirs.userProfiles, 'user_relationships.json'),
      nicknameMapping: path.join(dirs.userProfiles, 'nickname_mappings.json'),
      
      // Chat data files
      recentChatHistory: path.join(dirs.chatLogs, 'recent_chat_history.json'),
      conversationSummaries: path.join(dirs.chatLogs, 'conversation_summaries.json'),
      
      // System files
      botState: path.join(dirs.systemState, 'bot_system_state.json'),
      permissionSets: path.join(dirs.systemState, 'permission_sets.json'),
      configOverrides: path.join(dirs.systemState, 'config_overrides.json'),
      
      // Analytics files
      usageStats: path.join(dirs.analytics, 'usage_statistics.json'),
      interactionPatterns: path.join(dirs.analytics, 'interaction_patterns.json'),
      
      // [CUSTOMIZE] - Add your domain-specific file paths
      domainSpecificData: path.join(dirs.domainData, 'domain_data.json'),
      userPreferences: path.join(dirs.preferences, 'user_preferences.json'),
      customData1: path.join(dirs.domainData, 'custom_data_1.json'),
      customData2: path.join(dirs.domainData, 'custom_data_2.json')
    };
  }

  /**
   * Initialize the memory system
   */
  async initializeMemory() {
    console.log("🧠 Initializing comprehensive memory systems...");
    
    try {
      // Create directory structure
      await this.ensureAllDirectoriesExist();
      
      // Load user profiles and relationships
      console.log("👥 Loading user profiles...");
      await this.loadUserProfiles();
      
      // Load chat history
      if (this.config.enableChatLogging) {
        console.log("💬 Loading chat history...");
        await this.loadChatHistory();
      }
      
      // Load system state
      console.log("⚙️ Restoring system state...");
      await this.loadSystemState();
      
      // [CUSTOMIZE] - Load your domain-specific data
      console.log("🔧 Loading domain-specific data...");
      await this.loadDomainSpecificData();
      
      // Verify data integrity
      this.verifyDataStructures();
      
      // Initialize backup system
      if (this.config.enableAutoBackup) {
        this.initializeBackupSystem();
      }
      
      // Update statistics
      this.memoryStats.usersRemembered = this.userMemory.size;
      this.memoryStats.sessionsActive++;
      
      console.log("✅ Memory initialization complete");
      console.log(`📊 Status: ${this.userMemory.size} users, ${this.memoryStats.interactionsLogged} interactions`);
      
      return true;
      
    } catch (error) {
      console.error("❌ Memory initialization failed:", error.message);
      
      // Emergency initialization
      this.userMemory = new Map();
      this.nicknameToUsername = new Map();
      this.usernameToNickname = new Map();
      this.chatHistory = [];
      this.relationshipData = new Map();
      this.domainSpecificData = new Map();
      this.userPreferences = new Map();
      this.memoryStats.memoryIntegrity = false;
      
      console.log("⚡ Emergency initialization completed - limited functionality");
      return false;
    }
  }

  /**
   * Create all necessary directories
   */
  async ensureAllDirectoriesExist() {
    console.log("📁 Creating directory structure...");
    
    try {
      for (const [directoryName, directoryPath] of Object.entries(this.memoryDirectories)) {
        if (!fsSync.existsSync(directoryPath)) {
          await fs.mkdir(directoryPath, { recursive: true });
          console.log(`✅ Created directory: ${directoryName}`);
        }
      }
      
      console.log("📁 Directory structure complete");
      return true;
    } catch (error) {
      console.error("❌ Failed to create directories:", error.message);
      return false;
    }
  }

  /**
   * Load user profiles and relationship data
   */
  async loadUserProfiles() {
    // Load user profiles
    const userProfileData = await this.safeReadJsonFile(this.memoryFiles.userProfiles);
    if (userProfileData && userProfileData.users) {
      this.userMemory = new Map(Object.entries(userProfileData.users));
      console.log(`👥 Loaded ${this.userMemory.size} user profiles`);
    }
    
    // Load nickname mappings
    const nicknameMappings = await this.safeReadJsonFile(this.memoryFiles.nicknameMapping);
    if (nicknameMappings) {
      this.nicknameToUsername = new Map(Object.entries(nicknameMappings.nicknameToUsername || {}));
      this.usernameToNickname = new Map(Object.entries(nicknameMappings.usernameToNickname || {}));
      console.log(`🏷️ Loaded ${this.nicknameToUsername.size} identity mappings`);
    }
    
    // Load relationship data
    const relationshipData = await this.safeReadJsonFile(this.memoryFiles.userRelationships);
    if (relationshipData && relationshipData.relationships) {
      this.relationshipData = new Map(Object.entries(relationshipData.relationships));
      console.log(`💕 Loaded ${this.relationshipData.size} relationships`);
    }
  }

  /**
   * Load chat history
   */
  async loadChatHistory() {
    const chatData = await this.safeReadJsonFile(this.memoryFiles.recentChatHistory);
    if (chatData && chatData.messages) {
      this.chatHistory = chatData.messages.slice(-this.config.maxChatHistory);
      this.memoryStats.chatMessagesLogged = this.chatHistory.length;
      console.log(`💬 Loaded ${this.chatHistory.length} chat messages`);
    }
  }

  /**
   * Load system state and permissions
   */
  async loadSystemState() {
    const systemState = await this.safeReadJsonFile(this.memoryFiles.botState);
    if (systemState) {
      // Restore memory statistics
      if (systemState.memoryStats) {
        this.memoryStats = { ...this.memoryStats, ...systemState.memoryStats };
      }
      
      console.log("⚙️ System state restored");
    }
    
    // Load permission sets separately
    const permissionData = await this.safeReadJsonFile(this.memoryFiles.permissionSets);
    if (permissionData) {
      // [CUSTOMIZE] - Restore your bot's permission systems
      if (permissionData.specialUsers && this.bot.specialUsers) {
        this.bot.specialUsers = permissionData.specialUsers;
      }
      if (permissionData.adminUsers && this.bot.adminUsers) {
        this.bot.adminUsers = new Set(permissionData.adminUsers);
      }
      
      console.log("🔐 Permission sets restored");
    }
  }

  /**
   * [CUSTOMIZE] - Load domain-specific data for your bot
   */
  async loadDomainSpecificData() {
    // Load user preferences
    const preferencesData = await this.safeReadJsonFile(this.memoryFiles.userPreferences);
    if (preferencesData && preferencesData.preferences) {
      this.userPreferences = new Map(Object.entries(preferencesData.preferences));
      console.log(`🔧 Loaded ${this.userPreferences.size} user preferences`);
    }
    
    // Load domain-specific data
    const domainData = await this.safeReadJsonFile(this.memoryFiles.domainSpecificData);
    if (domainData) {
      this.domainSpecificData = new Map(Object.entries(domainData.data || {}));
      console.log(`🔧 Loaded ${this.domainSpecificData.size} domain records`);
    }
    
    // [CUSTOMIZE] - Load additional custom data files
    // const customData1 = await this.safeReadJsonFile(this.memoryFiles.customData1);
    // const customData2 = await this.safeReadJsonFile(this.memoryFiles.customData2);
  }

  /**
   * Remember user interaction with comprehensive tracking
   */
  async rememberUser(username, interactionType, additionalData = {}) {
    try {
      const userKey = username.toLowerCase();
      let userProfile = this.userMemory.get(userKey);
      
      // Create new user profile
      if (!userProfile) {
        userProfile = this.createGenericUserProfile(username, new Date().toISOString());
        this.userMemory.set(userKey, userProfile);
        console.log(`👤 New user profile created: ${username}`);
      }
      
      // Update interaction tracking
      userProfile.totalInteractions = (userProfile.totalInteractions || 0) + 1;
      userProfile.lastSeen = new Date().toISOString();
      userProfile.lastInteractionType = interactionType;
      
      // [CUSTOMIZE] - Update your domain-specific tracking
      this.updateDomainSpecificTracking(userProfile, interactionType, additionalData);
      
      // Add to interaction history
      if (!userProfile.interactionHistory) {
        userProfile.interactionHistory = [];
      }
      
      userProfile.interactionHistory.push({
        type: interactionType,
        data: additionalData,
        timestamp: new Date().toISOString(),
        sessionId: this.memoryStats.sessionsActive
      });
      
      // Maintain history size
      if (userProfile.interactionHistory.length > 100) {
        userProfile.interactionHistory = userProfile.interactionHistory.slice(-100);
      }
      
      // Update global statistics
      this.memoryStats.usersRemembered = this.userMemory.size;
      this.memoryStats.interactionsLogged = (this.memoryStats.interactionsLogged || 0) + 1;
      
      // Auto-save based on interaction count
      if (this.memoryStats.interactionsLogged % this.config.maxRecentSaves === 0) {
        await this.saveAllMemoriesToDisk();
      }
      
      console.log(`🧠 Memory updated: ${username} - ${interactionType} (${userProfile.totalInteractions} total)`);
      return true;
      
    } catch (error) {
      console.log(`❌ Memory update failed for ${username}: ${error.message}`);
      return false;
    }
  }

  /**
   * [CUSTOMIZE] - Create comprehensive user profile for your bot
   */
  createGenericUserProfile(username, timestamp) {
    return {
      username: username,
      createdAt: timestamp,
      lastSeen: timestamp,
      totalInteractions: 0,
      interactionHistory: [],
      
      // Generic relationship tracking
      relationship: {
        level: this._assessInitialRelationshipLevel(username),
        type: 'unknown',
        trustScore: 0.5,
        lastPositiveInteraction: null,
        lastNegativeInteraction: null,
        isOwner: this._isOwner(username),
        isAdmin: this._isAdmin(username)
      },
      
      // Chat behavior tracking
      chatBehavior: {
        averageMessageLength: 0,
        totalMessages: 0,
        timeOfDayPreferences: {},
        conversationTopics: [],
        emotionalTones: []
      },
      
      // [CUSTOMIZE] - Add your domain-specific profile fields
      domainSpecific: {
        // Add fields specific to your bot's purpose
        skillLevel: 'beginner',
        interests: [],
        preferences: {},
        customField1: null,
        customField2: null,
        lastDomainInteraction: null
      },
      
      // System metadata
      systemMetadata: {
        profileVersion: '1.0',
        createdBy: 'GenericMemoryManager',
        sessionCreated: this.memoryStats.sessionsActive,
        lastProfileUpdate: timestamp
      }
    };
  }

  /**
   * [CUSTOMIZE] - Update domain-specific interaction tracking
   */
  updateDomainSpecificTracking(userProfile, interactionType, additionalData) {
    const domainData = userProfile.domainSpecific;
    
    // Update last domain interaction
    domainData.lastDomainInteraction = new Date().toISOString();
    
    // [CUSTOMIZE] - Add your specific interaction tracking logic
    switch (interactionType) {
      case 'help_request':
        domainData.helpRequestsCount = (domainData.helpRequestsCount || 0) + 1;
        this.memoryStats.customMetric1++;
        break;
        
      case 'feature_usage':
        domainData.featuresUsed = domainData.featuresUsed || [];
        if (additionalData.feature) {
          domainData.featuresUsed.push({
            feature: additionalData.feature,
            timestamp: new Date().toISOString()
          });
        }
        this.memoryStats.customMetric2++;
        break;
        
      case 'feedback':
        domainData.feedbackCount = (domainData.feedbackCount || 0) + 1;
        if (additionalData.rating) {
          domainData.averageRating = this._updateAverageRating(
            domainData.averageRating || 0,
            domainData.feedbackCount,
            additionalData.rating
          );
        }
        break;
        
      case 'chat_message':
        userProfile.chatBehavior.totalMessages++;
        if (additionalData.messageLength) {
          const total = userProfile.chatBehavior.averageMessageLength * (userProfile.chatBehavior.totalMessages - 1);
          userProfile.chatBehavior.averageMessageLength = (total + additionalData.messageLength) / userProfile.chatBehavior.totalMessages;
        }
        break;
        
      // [CUSTOMIZE] - Add more interaction types specific to your bot
      default:
        this.memoryStats.domainSpecificCounter++;
    }
  }

  /**
   * Log chat message with context
   */
  async logChatMessage(user, message, timestamp, additionalContext = {}) {
    if (!this.config.enableChatLogging) return;
    
    const chatEntry = {
      user: user,
      message: message,
      timestamp: timestamp || new Date().toISOString(),
      context: additionalContext,
      id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    this.chatHistory.push(chatEntry);
    
    // Maintain chat history size
    if (this.chatHistory.length > this.config.maxChatHistory) {
      this.chatHistory = this.chatHistory.slice(-this.config.maxChatHistory);
    }
    
    this.memoryStats.chatMessagesLogged = this.chatHistory.length;
    
    // Also update user memory
    await this.rememberUser(user, 'chat_message', {
      messageLength: message.length,
      timestamp: timestamp,
      ...additionalContext
    });
  }

  /**
   * [CUSTOMIZE] - Update user preferences for your domain
   */
  async updateUserPreferences(username, preferenceType, value, context = {}) {
    const userKey = username.toLowerCase();
    let preferences = this.userPreferences.get(userKey);
    
    if (!preferences) {
      preferences = {
        username: username,
        preferences: {},
        lastUpdated: new Date().toISOString(),
        updateCount: 0
      };
    }
    
    // Update the specific preference
    preferences.preferences[preferenceType] = {
      value: value,
      timestamp: new Date().toISOString(),
      context: context
    };
    
    preferences.lastUpdated = new Date().toISOString();
    preferences.updateCount++;
    
    this.userPreferences.set(userKey, preferences);
    
    console.log(`🔧 Updated preference for ${username}: ${preferenceType} = ${value}`);
  }

  /**
   * Comprehensive save operation
   */
  async saveAllMemoriesToDisk() {
    if (this.isSaving) {
      console.log("💾 Save operation in progress - queueing request");
      return new Promise((resolve) => {
        this.saveOperationQueue.push(resolve);
      });
    }
    
    this.isSaving = true;
    
    try {
      console.log("💾 Saving comprehensive memory data...");
      
      await this.ensureAllDirectoriesExist();
      
      // Save user profiles
      const userProfileData = {
        users: Object.fromEntries(this.userMemory),
        metadata: {
          lastUpdate: new Date().toISOString(),
          userCount: this.userMemory.size,
          version: '1.0'
        }
      };
      
      await this.safeWriteJsonFile(this.memoryFiles.userProfiles, userProfileData);
      
      // Save nickname mappings
      const nicknameMappings = {
        nicknameToUsername: Object.fromEntries(this.nicknameToUsername),
        usernameToNickname: Object.fromEntries(this.usernameToNickname),
        lastUpdated: new Date().toISOString()
      };
      
      await this.safeWriteJsonFile(this.memoryFiles.nicknameMapping, nicknameMappings);
      
      // Save chat history
      if (this.config.enableChatLogging) {
        const chatData = {
          messages: this.chatHistory,
          metadata: {
            messageCount: this.chatHistory.length,
            lastUpdate: new Date().toISOString()
          }
        };
        
        await this.safeWriteJsonFile(this.memoryFiles.recentChatHistory, chatData);
      }
      
      // Save system state
      const systemState = {
        memoryStats: this.memoryStats,
        lastSave: new Date().toISOString(),
        systemHealth: {
          userMemorySize: this.userMemory.size,
          chatHistorySize: this.chatHistory.length,
          memoryIntegrity: this.memoryStats.memoryIntegrity
        }
      };
      
      await this.safeWriteJsonFile(this.memoryFiles.botState, systemState);
      
      // Save permission sets
      const permissionData = {
        // [CUSTOMIZE] - Save your bot's permission data
        specialUsers: this.bot.specialUsers || [],
        adminUsers: this.bot.adminUsers ? Array.from(this.bot.adminUsers) : [],
        lastUpdated: new Date().toISOString()
      };
      
      await this.safeWriteJsonFile(this.memoryFiles.permissionSets, permissionData);
      
      // [CUSTOMIZE] - Save domain-specific data
      await this.saveDomainSpecificData();
      
      // Update save statistics
      this.totalSavesSinceLastReport++;
      this.memoryStats.lastSaveTime = new Date().toISOString();
      
      // Periodic reporting
      const now = Date.now();
      if (now - this.lastSuccessfulSaveReport > this.config.saveReportInterval) {
        console.log(`📊 Memory save report: ${this.totalSavesSinceLastReport} saves completed`);
        console.log(`📈 Current status: ${this.userMemory.size} users, ${this.memoryStats.interactionsLogged} interactions`);
        this.lastSuccessfulSaveReport = now;
        this.totalSavesSinceLastReport = 0;
      }
      
      console.log("💾 Memory data saved successfully");
      return true;
      
    } catch (error) {
      console.error("💾 Memory save failed:", error.message);
      this.memoryStats.memoryIntegrity = false;
      
      // Emergency save
      try {
        const emergencyData = {
          users: Object.fromEntries(this.userMemory),
          emergency: true,
          timestamp: new Date().toISOString()
        };
        const emergencyFile = path.join(this.memoryDirectories.temp, `emergency_${Date.now()}.json`);
        await this.safeWriteJsonFile(emergencyFile, emergencyData);
        console.log(`🛡️ Emergency data saved: ${emergencyFile}`);
      } catch (emergencyError) {
        console.error("🛡️ Emergency save failed:", emergencyError.message);
      }
      
      return false;
    } finally {
      this.isSaving = false;
      
      // Process queued saves
      if (this.saveOperationQueue.length > 0) {
        const queuedCallbacks = this.saveOperationQueue.splice(0);
        queuedCallbacks.forEach(callback => callback());
      }
    }
  }

  /**
   * [CUSTOMIZE] - Save domain-specific data
   */
  async saveDomainSpecificData() {
    // Save user preferences
    const preferencesData = {
      preferences: Object.fromEntries(this.userPreferences),
      metadata: {
        lastUpdate: new Date().toISOString(),
        userCount: this.userPreferences.size
      }
    };
    
    await this.safeWriteJsonFile(this.memoryFiles.userPreferences, preferencesData);
    
    // Save domain-specific data
    const domainData = {
      data: Object.fromEntries(this.domainSpecificData),
      metadata: {
        lastUpdate: new Date().toISOString(),
        recordCount: this.domainSpecificData.size
      }
    };
    
    await this.safeWriteJsonFile(this.memoryFiles.domainSpecificData, domainData);
    
    // [CUSTOMIZE] - Save additional custom data files
    // await this.safeWriteJsonFile(this.memoryFiles.customData1, customData1);
    // await this.safeWriteJsonFile(this.memoryFiles.customData2, customData2);
  }

  /**
   * Safe file operations with atomic writes
   */
  async safeWriteJsonFile(filepath, data) {
    try {
      const jsonData = JSON.stringify(data, null, 2);
      const tempFilepath = `${filepath}.tmp`;
      
      await fs.writeFile(tempFilepath, jsonData, 'utf8');
      
      const verificationData = await fs.readFile(tempFilepath, 'utf8');
      JSON.parse(verificationData); // Verify JSON is valid
      
      if (fsSync.existsSync(filepath)) {
        const backupPath = `${filepath}.backup`;
        await fs.copyFile(filepath, backupPath);
      }
      
      await fs.rename(tempFilepath, filepath);
      
      console.log(`💾 File saved: ${path.basename(filepath)}`);
      return true;
      
    } catch (error) {
      console.error(`💾 File save failed for ${filepath}:`, error.message);
      
      const tempFilepath = `${filepath}.tmp`;
      try {
        if (fsSync.existsSync(tempFilepath)) {
          await fs.unlink(tempFilepath);
        }
      } catch (cleanupError) {
        // Silent cleanup failure
      }
      
      return false;
    }
  }

  async safeReadJsonFile(filepath) {
    try {
      if (!fsSync.existsSync(filepath)) {
        console.log(`📂 File not found: ${path.basename(filepath)}`);
        return null;
      }
      
      const data = await fs.readFile(filepath, 'utf8');
      const parsedData = JSON.parse(data);
      
      console.log(`📂 File loaded: ${path.basename(filepath)}`);
      return parsedData;
      
    } catch (error) {
      console.error(`📂 File read failed for ${filepath}:`, error.message);
      
      // Try backup
      const backupPath = `${filepath}.backup`;
      if (fsSync.existsSync(backupPath)) {
        try {
          console.log(`🛡️ Attempting backup recovery: ${path.basename(backupPath)}`);
          const backupData = await fs.readFile(backupPath, 'utf8');
          const parsedBackup = JSON.parse(backupData);
          
          console.log(`✅ Successfully recovered from backup`);
          return parsedBackup;
          
        } catch (backupError) {
          console.error(`🛡️ Backup recovery failed:`, backupError.message);
        }
      }
      
      return null;
    }
  }

  /**
   * Backup system initialization
   */
  initializeBackupSystem() {
    console.log("📄 Initializing automated backup system...");
    
    this.backupTimer = setInterval(async () => {
      try {
        console.log("📄 Creating automated backup...");
        const backupPath = await this.createMemoryBackup("automated");
        if (backupPath) {
          console.log("✅ Automated backup completed");
        }
      } catch (error) {
        console.log(`⚠️ Automated backup failed: ${error.message}`);
      }
    }, this.config.backupInterval);
    
    console.log(`📄 Automated backup system active: ${this.config.backupInterval / 60000} minute intervals`);
  }

  async createMemoryBackup(reason = "manual") {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupSubDir = path.join(this.memoryDirectories.backups, `${timestamp}_${reason}`);
      
      await fs.mkdir(backupSubDir, { recursive: true });
      
      // [CUSTOMIZE] - Define files to backup for your bot
      const filesToBackup = [
        { source: this.memoryFiles.userProfiles, name: 'user_profiles.json' },
        { source: this.memoryFiles.recentChatHistory, name: 'chat_history.json' },
        { source: this.memoryFiles.botState, name: 'system_state.json' },
        { source: this.memoryFiles.permissionSets, name: 'permissions.json' },
        { source: this.memoryFiles.nicknameMapping, name: 'nickname_mappings.json' },
        { source: this.memoryFiles.userPreferences, name: 'user_preferences.json' },
        { source: this.memoryFiles.domainSpecificData, name: 'domain_data.json' }
        // Add your custom data files here
      ];
      
      let backedUpFiles = 0;
      for (const file of filesToBackup) {
        try {
          if (fsSync.existsSync(file.source)) {
            const backupPath = path.join(backupSubDir, file.name);
            await fs.copyFile(file.source, backupPath);
            backedUpFiles++;
          }
        } catch (fileError) {
          console.log(`⚠️ Could not backup ${file.name}: ${fileError.message}`);
        }
      }
      
      // Create backup manifest
      const manifest = {
        timestamp: new Date().toISOString(),
        reason: reason,
        filesBackedUp: backedUpFiles,
        totalFilesAttempted: filesToBackup.length,
        memoryStats: { ...this.memoryStats },
        systemHealth: {
          usersRemembered: this.userMemory.size,
          chatHistory: this.chatHistory.length,
          memoryIntegrity: this.memoryStats.memoryIntegrity
        },
        version: "Generic MemoryManager v1.0"
      };
      
      await this.safeWriteJsonFile(path.join(backupSubDir, 'backup_manifest.json'), manifest);
      
      console.log(`💾 Backup created: ${backedUpFiles}/${filesToBackup.length} files preserved`);
      this.lastBackupTime = Date.now();
      this.memoryStats.lastBackupTime = new Date().toISOString();
      
      await this.cleanupOldBackups();
      
      return backupSubDir;
    } catch (error) {
      console.error("❌ Backup creation failed:", error.message);
      return null;
    }
  }

  async cleanupOldBackups() {
    try {
      const backupEntries = await fs.readdir(this.memoryDirectories.backups, { withFileTypes: true });
      const backupDirs = backupEntries
        .filter(entry => entry.isDirectory())
        .map(entry => ({
          name: entry.name,
          path: path.join(this.memoryDirectories.backups, entry.name),
          stats: fsSync.statSync(path.join(this.memoryDirectories.backups, entry.name))
        }))
        .sort((a, b) => b.stats.mtime - a.stats.mtime);
      
      if (backupDirs.length > this.config.maxBackupsToKeep) {
        const backupsToRemove = backupDirs.slice(this.config.maxBackupsToKeep);
        
        for (const backup of backupsToRemove) {
          try {
            await fs.rmdir(backup.path, { recursive: true });
            console.log(`🗑️ Removed old backup: ${backup.name}`);
          } catch (removeError) {
            console.log(`⚠️ Could not remove backup ${backup.name}: ${removeError.message}`);
          }
        }
        
        console.log(`🧹 Backup cleanup completed: removed ${backupsToRemove.length} old backups`);
      }
    } catch (error) {
      console.log("⚠️ Backup cleanup failed:", error.message);
    }
  }

  // Helper methods
  _assessInitialRelationshipLevel(username) {
    // [CUSTOMIZE] - Define initial relationship levels for your bot
    const lowerUser = username.toLowerCase();
    if (['owner', 'admin', 'creator'].includes(lowerUser)) return 1.0;
    if (this.bot.specialUsers?.includes(lowerUser)) return 0.8;
    return 0.5;
  }

  _isOwner(username) {
    // [CUSTOMIZE] - Define owner detection for your bot
    return ['owner', 'admin', 'creator'].includes(username.toLowerCase());
  }

  _isAdmin(username) {
    // [CUSTOMIZE] - Define admin detection for your bot
    return this.bot.adminUsers?.has(username.toLowerCase()) || false;
  }

  _updateAverageRating(currentAverage, count, newRating) {
    return ((currentAverage * (count - 1)) + newRating) / count;
  }

  verifyDataStructures() {
    console.log("🔍 Verifying data structure integrity...");
    
    if (!this.userMemory || !(this.userMemory instanceof Map)) {
      console.log("🔧 Repairing userMemory Map");
      this.userMemory = new Map();
    }
    
    if (!this.userPreferences || !(this.userPreferences instanceof Map)) {
      console.log("🔧 Repairing userPreferences Map");
      this.userPreferences = new Map();
    }
    
    if (!Array.isArray(this.chatHistory)) {
      console.log("🔧 Repairing chatHistory array");
      this.chatHistory = [];
    }
    
    console.log("✅ All data structures verified");
  }

  getMemorySystemStatus() {
    return {
      storage: {
        baseLocation: this.config.baseStoragePath,
        directories: this.memoryDirectories,
        organizationLevel: "Generic Organized Storage"
      },
      data: {
        usersRemembered: this.userMemory.size,
        userPreferences: this.userPreferences.size,
        chatHistory: this.chatHistory.length,
        totalInteractions: this.memoryStats.interactionsLogged,
        domainSpecificRecords: this.domainSpecificData.size
      },
      integrity: {
        memoryIntegrity: this.memoryStats.memoryIntegrity,
        lastSave: this.memoryStats.lastSaveTime,
        lastBackup: this.memoryStats.lastBackupTime,
        systemHealth: this.memoryStats.memoryIntegrity ? "Optimal" : "Issues Detected"
      },
      automation: {
        autoBackupEnabled: this.config.enableAutoBackup,
        backupInterval: this.config.backupInterval / 60000,
        maxBackupsKept: this.config.maxBackupsToKeep,
        chatLogging: this.config.enableChatLogging
      },
      performance: {
        saveOperationQueue: this.saveOperationQueue.length,
        isSaving: this.isSaving,
        totalSavesThisReport: this.totalSavesSinceLastReport
      }
    };
  }

  // Shutdown with final preservation
  async shutdown() {
    console.log("🧠 Shutting down memory systems with final save...");
    
    try {
      if (this.backupTimer) {
        clearInterval(this.backupTimer);
        console.log("📄 Automated backup system stopped");
      }
      
      console.log("💾 Creating final backup...");
      await this.createMemoryBackup("shutdown");
      
      console.log("💾 Final memory save...");
      await this.saveAllMemoriesToDisk();
      
      const finalReport = {
        shutdownTime: new Date().toISOString(),
        finalStats: this.getMemorySystemStatus(),
        integrityStatus: this.memoryStats.memoryIntegrity ? "PRESERVED" : "COMPROMISED"
      };
      
      const shutdownReportPath = path.join(this.memoryDirectories.analytics, `shutdown_report_${Date.now()}.json`);
      await this.safeWriteJsonFile(shutdownReportPath, finalReport);
      
      console.log("✅ Memory systems shutdown complete");
      console.log(`📊 Final status: ${this.userMemory.size} users, ${this.memoryStats.interactionsLogged} interactions`);
      
    } catch (error) {
      console.error("❌ Memory shutdown failed:", error.message);
    }
  }
}

module.exports = GenericMemoryManager;