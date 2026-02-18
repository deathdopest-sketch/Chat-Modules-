// OwnerPrivilegeSystem.js - Advanced User Privilege Management
// Extracted from Dahlia Damnation bot for modular use
// Provides comprehensive owner privilege bypass and security logging

class OwnerPrivilegeSystem {
  constructor(bot, config = {}) {
    this.bot = bot;
    
    // Owner configuration with comprehensive security settings
    this.config = {
      // Primary owner identification
      primaryOwner: config.primaryOwner || "Death",
      additionalOwners: config.additionalOwners || ["dahlia", "damnation"],
      
      // Privilege bypass settings - these control what restrictions owners can transcend
      bypassDuplicateDetection: config.bypassDuplicateDetection !== false, // Default true
      bypassCommandCooldowns: config.bypassCommandCooldowns !== false,     // Default true
      bypassMessageCooldowns: config.bypassMessageCooldowns !== false,     // Default true
      enableDebugLogging: config.enableDebugLogging !== false,             // Default true
      
      // Advanced override settings for testing and administration
      allowCommandSpam: config.allowCommandSpam !== false,                 // Default true
      allowRapidResponses: config.allowRapidResponses !== false,           // Default true
      unlimitedCommandFrequency: config.unlimitedCommandFrequency !== false, // Default true
      
      // Security settings
      requireExactMatch: config.requireExactMatch || false,               // Allow case-insensitive matching
      logOwnerActivities: config.logOwnerActivities !== false,            // Default true
      enableSessionTracking: config.enableSessionTracking !== false,      // Default true
      
      ...config
    };
    
    // Activity tracking for security and debugging
    this.ownerActivityLog = new Map();     // owner -> array of activity entries
    this.lastOwnerActivity = new Map();    // owner -> timestamp of last activity
    this.ownerBypassCount = 0;             // Total privilege bypasses this session
    this.sessionStartTime = Date.now();    // When this system was initialized
    
    // Security audit trail
    this.securityEvents = [];              // Important security events
    this.maxAuditEntries = 1000;           // Maximum audit entries to keep in memory
    
    // Performance tracking
    this.privilegeChecks = 0;              // Total privilege checks performed
    this.bypassEvents = new Map();         // type -> count of bypass events
    
    console.log("🛡️ OwnerPrivilegeSystem initialized with comprehensive security and bypass capabilities");
    console.log(`🛡️ Primary owner: ${this.config.primaryOwner} | Additional owners: ${this.config.additionalOwners.length}`);
    
    this.logSecurityEvent('system_initialization', 'OwnerPrivilegeSystem', {
      primaryOwner: this.config.primaryOwner,
      additionalOwners: this.config.additionalOwners,
      bypassesEnabled: this.getBypassSummary()
    });
  }

  /**
   * Core owner identification method
   * This is the foundation that determines if a user should have unrestricted access
   * @param {string} nickname - The user's current nickname in chat
   * @returns {boolean} True if user is owner and should bypass all restrictions
   */
  isOwner(nickname) {
    this.privilegeChecks++;
    
    if (!nickname || typeof nickname !== 'string') {
      return false;
    }
    
    // Build comprehensive list of owner identifiers
    const ownerUsernames = [
      this.config.primaryOwner.toLowerCase(),
      ...this.config.additionalOwners.map(owner => owner.toLowerCase())
    ];
    
    // Perform the ownership check
    const checkName = this.config.requireExactMatch ? nickname : nickname.toLowerCase();
    const isOwnerUser = ownerUsernames.includes(checkName);
    
    // Log successful owner identification for security tracking
    if (isOwnerUser && this.config.logOwnerActivities) {
      this.logOwnerActivity('owner_check', nickname, { 
        result: true,
        checkType: this.config.requireExactMatch ? 'exact' : 'case_insensitive',
        timestamp: new Date().toISOString()
      });
    }
    
    return isOwnerUser;
  }

  /**
   * Check if a user should bypass duplicate detection
   * Owners get complete freedom from duplicate detection to allow rapid testing
   * @param {string} nickname - The user's current nickname
   * @returns {boolean} True if user should bypass duplicate detection
   */
  shouldBypassDuplicateDetection(nickname) {
    if (!this.config.bypassDuplicateDetection) {
      return false;
    }
    
    if (this.isOwner(nickname)) {
      this.recordBypass('duplicate_detection', nickname);
      console.log(`[OWNER BYPASS] ${nickname} bypassing duplicate detection - unlimited command spam allowed`);
      return true;
    }
    return false;
  }

  /**
   * Check if a user should bypass command cooldowns
   * This allows owners to fire commands rapidly without waiting for cooldown periods
   * @param {string} nickname - The user's current nickname
   * @returns {boolean} True if user should bypass cooldowns
   */
  shouldBypassCommandCooldown(nickname) {
    if (!this.config.bypassCommandCooldowns) {
      return false;
    }
    
    if (this.isOwner(nickname)) {
      this.recordBypass('command_cooldown', nickname);
      console.log(`[OWNER BYPASS] ${nickname} bypassing command cooldown - unlimited frequency access`);
      return true;
    }
    return false;
  }

  /**
   * Check if a user should bypass message processing cooldowns
   * Owners get immediate message processing without waiting periods
   * @param {string} nickname - The user's current nickname
   * @returns {boolean} True if user should bypass processing cooldowns
   */
  shouldBypassMessageCooldown(nickname) {
    if (!this.config.bypassMessageCooldowns) {
      return false;
    }
    
    if (this.isOwner(nickname)) {
      this.recordBypass('message_cooldown', nickname);
      console.log(`[OWNER BYPASS] ${nickname} bypassing message cooldown - rapid responses enabled`);
      return true;
    }
    return false;
  }

  /**
   * Check if a user should bypass rate limiting entirely
   * This is the most powerful bypass - removes all rate limiting restrictions
   * @param {string} nickname - The user's current nickname
   * @returns {boolean} True if user should bypass all rate limiting
   */
  shouldBypassAllRateLimiting(nickname) {
    if (!this.config.unlimitedCommandFrequency) {
      return false;
    }
    
    if (this.isOwner(nickname)) {
      this.recordBypass('all_rate_limiting', nickname);
      console.log(`[OWNER BYPASS] ${nickname} bypassing ALL rate limiting - complete freedom enabled`);
      return true;
    }
    return false;
  }

  /**
   * Check if a user should bypass permission checks
   * Allows owners to execute any command regardless of permission requirements
   * @param {string} nickname - The user's current nickname
   * @returns {boolean} True if user should bypass permission checks
   */
  shouldBypassPermissionChecks(nickname) {
    if (this.isOwner(nickname)) {
      this.recordBypass('permission_checks', nickname);
      console.log(`[OWNER BYPASS] ${nickname} bypassing permission checks - unrestricted access`);
      return true;
    }
    return false;
  }

  /**
   * Record a bypass event for tracking and analysis
   * @param {string} bypassType - Type of bypass that occurred
   * @param {string} nickname - Owner who performed the bypass
   */
  recordBypass(bypassType, nickname) {
    this.ownerBypassCount++;
    
    // Track bypass types for analysis
    if (!this.bypassEvents.has(bypassType)) {
      this.bypassEvents.set(bypassType, 0);
    }
    this.bypassEvents.set(bypassType, this.bypassEvents.get(bypassType) + 1);
    
    // Log the bypass event
    this.logOwnerActivity('privilege_bypass', nickname, {
      bypassType: bypassType,
      totalBypasses: this.ownerBypassCount,
      typeCount: this.bypassEvents.get(bypassType),
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Log owner activity with enhanced detail for debugging and security
   * This creates a comprehensive audit trail of all owner actions
   * @param {string} action - The action being performed
   * @param {string} nick - Owner's nickname
   * @param {object} details - Additional details about the action
   */
  logOwnerActivity(action, nick, details = {}) {
    if (!this.config.logOwnerActivities) {
      return;
    }
    
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      action,
      nickname: nick,
      details,
      sessionBypassCount: this.ownerBypassCount,
      sessionUptime: Date.now() - this.sessionStartTime
    };
    
    // Store in memory for session tracking
    const userKey = nick.toLowerCase();
    if (!this.ownerActivityLog.has(userKey)) {
      this.ownerActivityLog.set(userKey, []);
    }
    this.ownerActivityLog.get(userKey).push(logEntry);
    
    // Update last activity time for session management
    this.lastOwnerActivity.set(userKey, Date.now());
    
    // Maintain reasonable log size to prevent memory issues
    const userLog = this.ownerActivityLog.get(userKey);
    if (userLog.length > 100) {
      userLog.splice(0, userLog.length - 100); // Keep last 100 entries per user
    }
    
    // Enhanced console logging for real-time debugging
    if (this.config.enableDebugLogging) {
      console.log(`[OWNER ACTIVITY] ${timestamp} - ${nick}: ${action}`);
      if (details && Object.keys(details).length > 0) {
        console.log(`[OWNER DETAILS]`, JSON.stringify(details, null, 2));
      }
    }
    
    // Log significant security events
    if (['owner_check', 'privilege_bypass', 'unauthorized_attempt'].includes(action)) {
      this.logSecurityEvent(action, nick, details);
    }
  }

  /**
   * Log security events for audit trail
   * @param {string} eventType - Type of security event
   * @param {string} actor - Who performed the action
   * @param {object} details - Event details
   */
  logSecurityEvent(eventType, actor, details) {
    const securityEvent = {
      timestamp: new Date().toISOString(),
      eventType,
      actor,
      details,
      sessionUptime: Date.now() - this.sessionStartTime
    };
    
    this.securityEvents.push(securityEvent);
    
    // Maintain audit trail size
    if (this.securityEvents.length > this.maxAuditEntries) {
      this.securityEvents.splice(0, this.securityEvents.length - this.maxAuditEntries);
    }
    
    console.log(`[SECURITY EVENT] ${eventType} by ${actor}`);
  }

  /**
   * Get comprehensive status of owner privilege system
   * @returns {object} Detailed status report
   */
  getPrivilegeStatus() {
    const sessionUptimeMs = Date.now() - this.sessionStartTime;
    const sessionUptimeMinutes = Math.floor(sessionUptimeMs / 60000);
    
    return {
      system: {
        isActive: true,
        sessionUptime: sessionUptimeMinutes,
        privilegeChecks: this.privilegeChecks,
        totalBypasses: this.ownerBypassCount
      },
      owners: {
        primary: this.config.primaryOwner,
        additional: this.config.additionalOwners,
        activeThisSession: this.lastOwnerActivity.size,
        lastActivity: this.getLastActivity()
      },
      bypasses: {
        enabled: this.getBypassSummary(),
        eventCounts: Object.fromEntries(this.bypassEvents),
        sessionsStats: this.getBypassStats()
      },
      security: {
        auditEntries: this.securityEvents.length,
        loggingEnabled: this.config.logOwnerActivities,
        exactMatchRequired: this.config.requireExactMatch,
        recentEvents: this.securityEvents.slice(-5) // Last 5 events
      },
      config: this.config
    };
  }

  /**
   * Get summary of enabled bypass capabilities
   * @returns {object} Summary of what bypasses are enabled
   */
  getBypassSummary() {
    return {
      duplicateDetection: this.config.bypassDuplicateDetection,
      commandCooldowns: this.config.bypassCommandCooldowns,
      messageCooldowns: this.config.bypassMessageCooldowns,
      commandSpam: this.config.allowCommandSpam,
      rapidResponses: this.config.allowRapidResponses,
      unlimitedFrequency: this.config.unlimitedCommandFrequency
    };
  }

  /**
   * Get bypass statistics for analysis
   * @returns {object} Statistical analysis of bypass usage
   */
  getBypassStats() {
    const totalBypasses = this.ownerBypassCount;
    const sessionMinutes = Math.floor((Date.now() - this.sessionStartTime) / 60000);
    const bypassesPerMinute = sessionMinutes > 0 ? (totalBypasses / sessionMinutes).toFixed(2) : 0;
    
    return {
      total: totalBypasses,
      perMinute: bypassesPerMinute,
      mostUsedType: this.getMostUsedBypassType(),
      activeOwners: this.lastOwnerActivity.size
    };
  }

  /**
   * Get the most frequently used bypass type
   * @returns {string} The bypass type used most often
   */
  getMostUsedBypassType() {
    let maxCount = 0;
    let mostUsed = 'none';
    
    for (const [type, count] of this.bypassEvents.entries()) {
      if (count > maxCount) {
        maxCount = count;
        mostUsed = type;
      }
    }
    
    return mostUsed;
  }

  /**
   * Get timestamp of last owner activity
   * @returns {number} Timestamp of most recent owner activity
   */
  getLastActivity() {
    const activities = Array.from(this.lastOwnerActivity.values());
    return activities.length > 0 ? Math.max(...activities) : 0;
  }

  /**
   * Check if an owner has been active recently
   * @param {string} nickname - Owner's nickname
   * @param {number} timeWindow - Time window in milliseconds (default 1 hour)
   * @returns {boolean} True if owner was active in the time window
   */
  isOwnerActiveRecently(nickname, timeWindow = 60 * 60 * 1000) {
    const userKey = nickname.toLowerCase();
    const lastActivity = this.lastOwnerActivity.get(userKey);
    
    if (!lastActivity) return false;
    
    return (Date.now() - lastActivity) < timeWindow;
  }

  /**
   * Get detailed activity log for a specific owner
   * @param {string} nickname - Owner's nickname
   * @param {number} limit - Maximum number of entries to return
   * @returns {Array} Array of activity log entries
   */
  getOwnerActivityLog(nickname, limit = 50) {
    const userKey = nickname.toLowerCase();
    const log = this.ownerActivityLog.get(userKey) || [];
    
    return log.slice(-limit); // Return most recent entries
  }

  /**
   * Validate owner configuration for security
   * @returns {object} Validation results
   */
  validateConfiguration() {
    const issues = [];
    const warnings = [];
    
    // Check for potential security issues
    if (!this.config.primaryOwner) {
      issues.push("No primary owner configured");
    }
    
    if (this.config.additionalOwners.length === 0) {
      warnings.push("No additional owners configured - all privileges depend on primary owner");
    }
    
    if (!this.config.logOwnerActivities) {
      warnings.push("Owner activity logging is disabled - security audit trail unavailable");
    }
    
    if (!this.config.requireExactMatch) {
      warnings.push("Case-insensitive owner matching enabled - slightly less secure");
    }
    
    return {
      isValid: issues.length === 0,
      issues,
      warnings,
      securityLevel: this.calculateSecurityLevel()
    };
  }

  /**
   * Calculate overall security level based on configuration
   * @returns {string} Security level assessment
   */
  calculateSecurityLevel() {
    let score = 100;
    
    if (!this.config.logOwnerActivities) score -= 20;
    if (!this.config.requireExactMatch) score -= 10;
    if (this.config.additionalOwners.length === 0) score -= 15;
    if (!this.config.enableSessionTracking) score -= 10;
    
    if (score >= 90) return 'HIGH';
    if (score >= 70) return 'MEDIUM';
    if (score >= 50) return 'LOW';
    return 'CRITICAL';
  }

  /**
   * Export activity data for external analysis
   * @param {boolean} includeDetails - Whether to include detailed logs
   * @returns {object} Exportable activity data
   */
  exportActivityData(includeDetails = false) {
    const exportData = {
      metadata: {
        exportTime: new Date().toISOString(),
        sessionStart: new Date(this.sessionStartTime).toISOString(),
        systemVersion: '1.0.0'
      },
      statistics: this.getPrivilegeStatus(),
      validation: this.validateConfiguration()
    };
    
    if (includeDetails) {
      exportData.activityLogs = Object.fromEntries(this.ownerActivityLog);
      exportData.securityEvents = this.securityEvents;
    }
    
    return exportData;
  }

  /**
   * Reset statistics for new session
   */
  resetSessionStats() {
    this.ownerBypassCount = 0;
    this.privilegeChecks = 0;
    this.bypassEvents.clear();
    this.sessionStartTime = Date.now();
    
    this.logSecurityEvent('session_reset', 'system', {
      reason: 'manual_reset',
      timestamp: new Date().toISOString()
    });
    
    console.log("🛡️ OwnerPrivilegeSystem session statistics reset");
  }

  /**
   * Cleanup and shutdown
   */
  shutdown() {
    this.logSecurityEvent('system_shutdown', 'system', {
      sessionDuration: Date.now() - this.sessionStartTime,
      totalBypasses: this.ownerBypassCount,
      totalChecks: this.privilegeChecks
    });
    
    console.log("🛡️ OwnerPrivilegeSystem shutdown complete");
    console.log(`🛡️ Session summary: ${this.ownerBypassCount} bypasses, ${this.privilegeChecks} checks`);
  }
}

module.exports = OwnerPrivilegeSystem;