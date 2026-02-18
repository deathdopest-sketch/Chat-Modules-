// PermissionManager.js - User Permission and Access Control
// Handles user permissions, access levels, and authorization for bot commands and features

class PermissionManager {
  constructor(bot) {
    this.bot = bot;
    
    // Permission levels hierarchy (higher number = more permissions)
    this.permissionLevels = {
      BANNED: -1,
      RESTRICTED: 0,
      GUEST: 1,
      USER: 2,
      TRUSTED: 3,
      UNDEAD: 4,
      BELOVED: 5,
      MODERATOR: 6,
      ADMIN: 7,
      OWNER: 10
    };
    
    // Permission groups with their capabilities
    this.permissionGroups = {
      banned: {
        level: this.permissionLevels.BANNED,
        description: "Banned users - no access",
        capabilities: [],
        restrictions: ["all_commands", "responses", "interactions"]
      },
      
      restricted: {
        level: this.permissionLevels.RESTRICTED,
        description: "Restricted access - limited interactions",
        capabilities: ["view_messages"],
        restrictions: ["commands", "music", "special_responses"]
      },
      
      guest: {
        level: this.permissionLevels.GUEST,
        description: "Guest users - basic viewing",
        capabilities: ["view_messages", "basic_info"],
        restrictions: ["commands", "music", "memory_access"]
      },
      
      user: {
        level: this.permissionLevels.USER,
        description: "Regular users - standard access",
        capabilities: ["view_messages", "basic_info", "help_commands"],
        restrictions: ["admin_commands", "user_management", "system_control"]
      },
      
      trusted: {
        level: this.permissionLevels.TRUSTED,
        description: "Trusted users - enhanced access",
        capabilities: ["view_messages", "basic_commands", "music_requests", "memory_interactions"],
        restrictions: ["admin_commands", "user_management", "system_control"]
      },
      
      undead: {
        level: this.permissionLevels.UNDEAD,
        description: "Undead users - bot interaction privileges",
        capabilities: ["all_user_commands", "music_control", "memory_access", "trigger_responses"],
        restrictions: ["user_management", "system_control", "beloved_commands"]
      },
      
      beloved: {
        level: this.permissionLevels.BELOVED,
        description: "Beloved users - emotional bond privileges",
        capabilities: ["all_user_commands", "beloved_commands", "emotional_access", "priority_responses"],
        restrictions: ["user_management", "system_control"]
      },
      
      moderator: {
        level: this.permissionLevels.MODERATOR,
        description: "Moderators - user management access",
        capabilities: ["all_user_commands", "user_management", "basic_admin", "room_control"],
        restrictions: ["system_control", "owner_commands"]
      },
      
      admin: {
        level: this.permissionLevels.ADMIN,
        description: "Administrators - system management access",
        capabilities: ["all_commands", "system_control", "user_management", "backup_control"],
        restrictions: ["owner_commands"]
      },
      
      owner: {
        level: this.permissionLevels.OWNER,
        description: "Owners - unlimited access",
        capabilities: ["all_commands", "system_control", "user_management", "owner_commands", "bypass_all"],
        restrictions: []
      }
    };
    
    // Command permission requirements
    this.commandPermissions = {
      // Basic commands - available to most users
      ping: this.permissionLevels.USER,
      status: this.permissionLevels.USER,
      help: this.permissionLevels.USER,
      
      // User commands - require undead status or higher
      curse: this.permissionLevels.UNDEAD,
      rawr: this.permissionLevels.UNDEAD,
      glomp: this.permissionLevels.UNDEAD,
      emo: this.permissionLevels.UNDEAD,
      scene: this.permissionLevels.UNDEAD,
      
      // Beloved commands - require beloved status
      forever: this.permissionLevels.BELOVED,
      attach: this.permissionLevels.BELOVED,
      vulnerable: this.permissionLevels.BELOVED,
      defend: this.permissionLevels.BELOVED,
      devotion: this.permissionLevels.BELOVED,
      
      // Music commands - require trusted or higher
      song: this.permissionLevels.TRUSTED,
      playlist: this.permissionLevels.MODERATOR,
      stopmusic: this.permissionLevels.MODERATOR,
      
      // Admin commands - require admin or owner
      shoot: this.permissionLevels.OWNER,
      lychee: this.permissionLevels.OWNER,
      burn: this.permissionLevels.OWNER,
      backup: this.permissionLevels.ADMIN,
      
      // System commands - owner only
      shutdown: this.permissionLevels.OWNER,
      restart: this.permissionLevels.OWNER,
      debug: this.permissionLevels.OWNER
    };
    
    // User permission cache for performance
    this.userPermissionCache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    
    // Permission change logging
    this.permissionChanges = [];
    this.maxLogEntries = 1000;
  }

  // === CORE PERMISSION CHECKING ===
  getUserPermissionLevel(username) {
    const userKey = username.toLowerCase();
    
    // Check cache first
    const cached = this.userPermissionCache.get(userKey);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.level;
    }
    
    let permissionLevel = this.permissionLevels.GUEST;
    
    // Check if owner (highest priority)
    if (this.bot.isOwner && this.bot.isOwner(username)) {
      permissionLevel = this.permissionLevels.OWNER;
    } else {
      // Get user profile from memory
      const userProfile = this.bot.userMemory?.get(userKey);
      
      if (userProfile && userProfile.permissions) {
        // Check specific permission flags
        if (userProfile.permissions.isBeloved) {
          permissionLevel = this.permissionLevels.BELOVED;
        } else if (userProfile.permissions.isUndead) {
          permissionLevel = this.permissionLevels.UNDEAD;
        } else if (userProfile.permissions.isEnemy) {
          permissionLevel = this.permissionLevels.BANNED;
        } else if (userProfile.permissions.isTrusted) {
          permissionLevel = this.permissionLevels.TRUSTED;
        } else {
          permissionLevel = this.permissionLevels.USER;
        }
        
        // Check for special admin flags
        if (userProfile.permissions.isAdmin) {
          permissionLevel = this.permissionLevels.ADMIN;
        }
        if (userProfile.permissions.isModerator) {
          permissionLevel = Math.max(permissionLevel, this.permissionLevels.MODERATOR);
        }
      }
    }
    
    // Cache the result
    this.userPermissionCache.set(userKey, {
      level: permissionLevel,
      timestamp: Date.now()
    });
    
    return permissionLevel;
  }

  getPermissionGroupName(level) {
    for (const [groupName, groupData] of Object.entries(this.permissionGroups)) {
      if (groupData.level === level) {
        return groupName;
      }
    }
    return 'unknown';
  }

  // === COMMAND AUTHORIZATION ===
  canExecuteCommand(username, command) {
    const userLevel = this.getUserPermissionLevel(username);
    const requiredLevel = this.commandPermissions[command.toLowerCase()];
    
    if (requiredLevel === undefined) {
      // Unknown command - allow for basic users but log it
      console.log(`[PERMISSION] Unknown command permission check: ${command}`);
      return userLevel >= this.permissionLevels.USER;
    }
    
    const hasPermission = userLevel >= requiredLevel;
    
    console.log(`[PERMISSION] ${username} (${this.getPermissionGroupName(userLevel)}) -> .${command} (requires ${this.getPermissionGroupName(requiredLevel)}): ${hasPermission ? 'ALLOWED' : 'DENIED'}`);
    
    return hasPermission;
  }

  getAccessDeniedMessage(username, command) {
    const userLevel = this.getUserPermissionLevel(username);
    const requiredLevel = this.commandPermissions[command.toLowerCase()];
    const userGroup = this.getPermissionGroupName(userLevel);
    const requiredGroup = this.getPermissionGroupName(requiredLevel);
    
    const messages = {
      [this.permissionLevels.BANNED]: `${username} - You are BANNED. No commands for you.`,
      [this.permissionLevels.RESTRICTED]: `${username} - Access restricted. Contact an admin.`,
      [this.permissionLevels.GUEST]: `${username} - Guests cannot use commands. Try .help for info.`,
      [this.permissionLevels.USER]: `${username} - Command '.${command}' requires ${requiredGroup} status or higher.`,
      [this.permissionLevels.TRUSTED]: `${username} - Command '.${command}' requires ${requiredGroup} status or higher.`,
      [this.permissionLevels.UNDEAD]: `${username} - Command '.${command}' requires ${requiredGroup} status. Ask owner for promotion.`,
      [this.permissionLevels.BELOVED]: `${username} - Command '.${command}' is ${requiredGroup}-only. Ask ${this.bot.CONFIG?.OWNER_NICK || 'Death'} for .lychee.`,
      [this.permissionLevels.MODERATOR]: `${username} - Command '.${command}' requires admin privileges.`,
      [this.permissionLevels.ADMIN]: `${username} - Command '.${command}' is owner-only.`
    };
    
    return messages[userLevel] || `${username} - Insufficient permissions for '.${command}'.`;
  }

  // === PERMISSION MANAGEMENT ===
  async updateUserPermissions(username, permissionType, granted) {
    const userKey = username.toLowerCase();
    const timestamp = new Date().toISOString();
    
    // Get or create user profile
    let userProfile = this.bot.userMemory?.get(userKey);
    if (!userProfile) {
      userProfile = this.bot.createNewUserProfile ? 
        this.bot.createNewUserProfile(username, timestamp) : 
        this.createBasicUserProfile(username, timestamp);
    }
    
    const oldLevel = this.getUserPermissionLevel(username);
    
    // Update specific permission
    if (permissionType === "undead") {
      userProfile.permissions.isUndead = granted;
      if (granted) {
        this.bot.undead?.add(userKey);
        // Remove enemy status if granting undead
        userProfile.permissions.isEnemy = false;
        this.bot.enemies?.delete(userKey);
      } else {
        this.bot.undead?.delete(userKey);
      }
    } else if (permissionType === "beloved") {
      userProfile.permissions.isBeloved = granted;
      if (granted) {
        // Beloved users are automatically undead and not enemies
        userProfile.permissions.isUndead = true;
        userProfile.permissions.isEnemy = false;
        this.bot.undead?.add(userKey);
        this.bot.enemies?.delete(userKey);
        
        // Initialize beloved system if available
        if (this.bot.belovedSystem && typeof this.bot.belovedSystem.initializeBelovedUser === 'function') {
          await this.bot.belovedSystem.initializeBelovedUser(username);
        }
      } else {
        // Remove from beloved system
        if (this.bot.belovedSystem && typeof this.bot.belovedSystem.removeBelovedStatus === 'function') {
          await this.bot.belovedSystem.removeBelovedStatus(username);
        }
      }
    } else if (permissionType === "enemy") {
      userProfile.permissions.isEnemy = granted;
      if (granted) {
        this.bot.enemies?.add(userKey);
        // Enemies cannot be undead or beloved
        userProfile.permissions.isUndead = false;
        userProfile.permissions.isBeloved = false;
        this.bot.undead?.delete(userKey);
      } else {
        this.bot.enemies?.delete(userKey);
      }
    } else if (permissionType === "trusted") {
      userProfile.permissions.isTrusted = granted;
    } else if (permissionType === "admin") {
      userProfile.permissions.isAdmin = granted;
    } else if (permissionType === "moderator") {
      userProfile.permissions.isModerator = granted;
    }
    
    userProfile.permissions.permissionGrantedDate = granted ? timestamp : null;
    userProfile.permissions.lastModified = timestamp;
    
    // Update memory
    if (this.bot.userMemory?.set) {
      this.bot.userMemory.set(userKey, userProfile);
    }
    
    // Clear permission cache for this user
    this.userPermissionCache.delete(userKey);
    
    const newLevel = this.getUserPermissionLevel(username);
    
    // Log permission change
    this.logPermissionChange(username, permissionType, granted, oldLevel, newLevel);
    
    // Save to disk if method available
    if (this.bot.saveUserMemoriesToDisk) {
      await this.bot.saveUserMemoriesToDisk();
    }
    
    console.log(`✅ Permission updated: ${username} ${permissionType} = ${granted} (${this.getPermissionGroupName(oldLevel)} -> ${this.getPermissionGroupName(newLevel)})`);
    
    return {
      success: true,
      oldLevel: oldLevel,
      newLevel: newLevel,
      permissionType: permissionType,
      granted: granted
    };
  }

  createBasicUserProfile(username, timestamp) {
    return {
      username: username,
      firstSeen: timestamp,
      lastSeen: timestamp,
      totalInteractions: 0,
      permissions: {
        isUndead: false,
        isEnemy: false,
        isBeloved: false,
        isTrusted: false,
        isAdmin: false,
        isModerator: false,
        permissionGrantedDate: null,
        lastModified: timestamp
      },
      behaviorTracking: {
        interactionTypes: {},
        unauthorizedAttempts: 0,
        lastUnauthorizedAttempt: null
      },
      customData: {}
    };
  }

  // === PERMISSION CHANGE LOGGING ===
  logPermissionChange(username, permissionType, granted, oldLevel, newLevel) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      username: username,
      permissionType: permissionType,
      granted: granted,
      oldLevel: oldLevel,
      newLevel: newLevel,
      oldGroup: this.getPermissionGroupName(oldLevel),
      newGroup: this.getPermissionGroupName(newLevel)
    };
    
    this.permissionChanges.push(logEntry);
    
    // Keep log size manageable
    if (this.permissionChanges.length > this.maxLogEntries) {
      this.permissionChanges = this.permissionChanges.slice(-this.maxLogEntries);
    }
    
    console.log(`[PERMISSION CHANGE] ${username}: ${permissionType}=${granted} (${logEntry.oldGroup} -> ${logEntry.newGroup})`);
  }

  getRecentPermissionChanges(limit = 20) {
    return this.permissionChanges.slice(-limit);
  }

  // === BATCH OPERATIONS ===
  async promoteUser(username, targetGroup) {
    const targetLevel = this.permissionGroups[targetGroup]?.level;
    if (targetLevel === undefined) {
      throw new Error(`Unknown permission group: ${targetGroup}`);
    }
    
    const currentLevel = this.getUserPermissionLevel(username);
    if (currentLevel >= targetLevel) {
      return { success: false, message: `User ${username} already has ${targetGroup} permissions or higher` };
    }
    
    // Apply appropriate permissions for target group
    const updates = [];
    
    if (targetLevel >= this.permissionLevels.TRUSTED) {
      updates.push(this.updateUserPermissions(username, "trusted", true));
    }
    if (targetLevel >= this.permissionLevels.UNDEAD) {
      updates.push(this.updateUserPermissions(username, "undead", true));
    }
    if (targetLevel >= this.permissionLevels.BELOVED) {
      updates.push(this.updateUserPermissions(username, "beloved", true));
    }
    if (targetLevel >= this.permissionLevels.MODERATOR) {
      updates.push(this.updateUserPermissions(username, "moderator", true));
    }
    if (targetLevel >= this.permissionLevels.ADMIN) {
      updates.push(this.updateUserPermissions(username, "admin", true));
    }
    
    await Promise.all(updates);
    
    return { 
      success: true, 
      message: `User ${username} promoted to ${targetGroup}`,
      newLevel: this.getUserPermissionLevel(username)
    };
  }

  async demoteUser(username, targetGroup = "user") {
    const targetLevel = this.permissionGroups[targetGroup]?.level || this.permissionLevels.USER;
    const currentLevel = this.getUserPermissionLevel(username);
    
    if (currentLevel <= targetLevel) {
      return { success: false, message: `User ${username} already at ${targetGroup} level or lower` };
    }
    
    // Remove permissions above target level
    const updates = [];
    
    if (currentLevel >= this.permissionLevels.ADMIN && targetLevel < this.permissionLevels.ADMIN) {
      updates.push(this.updateUserPermissions(username, "admin", false));
    }
    if (currentLevel >= this.permissionLevels.MODERATOR && targetLevel < this.permissionLevels.MODERATOR) {
      updates.push(this.updateUserPermissions(username, "moderator", false));
    }
    if (currentLevel >= this.permissionLevels.BELOVED && targetLevel < this.permissionLevels.BELOVED) {
      updates.push(this.updateUserPermissions(username, "beloved", false));
    }
    if (currentLevel >= this.permissionLevels.UNDEAD && targetLevel < this.permissionLevels.UNDEAD) {
      updates.push(this.updateUserPermissions(username, "undead", false));
    }
    if (currentLevel >= this.permissionLevels.TRUSTED && targetLevel < this.permissionLevels.TRUSTED) {
      updates.push(this.updateUserPermissions(username, "trusted", false));
    }
    
    await Promise.all(updates);
    
    return { 
      success: true, 
      message: `User ${username} demoted to ${targetGroup}`,
      newLevel: this.getUserPermissionLevel(username)
    };
  }

  // === SYSTEM STATUS AND UTILITIES ===
  getPermissionSystemStatus() {
    const usersByLevel = new Map();
    
    // Count users by permission level
    if (this.bot.userMemory) {
      for (const [username, profile] of this.bot.userMemory.entries()) {
        const level = this.getUserPermissionLevel(profile.username || username);
        const group = this.getPermissionGroupName(level);
        usersByLevel.set(group, (usersByLevel.get(group) || 0) + 1);
      }
    }
    
    return {
      totalUsers: this.bot.userMemory?.size || 0,
      usersByLevel: Object.fromEntries(usersByLevel),
      cachedPermissions: this.userPermissionCache.size,
      recentChanges: this.permissionChanges.length,
      availableGroups: Object.keys(this.permissionGroups),
      systemHealth: "Operational"
    };
  }

  clearPermissionCache() {
    this.userPermissionCache.clear();
    console.log("[PERMISSION] Permission cache cleared");
  }

  // === INITIALIZATION ===
  initialize() {
    console.log("🔐 Initializing permission management system...");
    
    // Clear caches
    this.userPermissionCache.clear();
    this.permissionChanges = [];
    
    console.log("🔐 Permission system ready");
    console.log(`🔐 ${Object.keys(this.permissionGroups).length} permission groups defined`);
    console.log(`🔐 ${Object.keys(this.commandPermissions).length} commands have permission requirements`);
    
    return true;
  }
}

module.exports = PermissionManager;