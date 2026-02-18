// SystemHealthMonitor.js - Comprehensive System Diagnostics and Monitoring
// Monitors all bot systems, detects issues, and provides comprehensive health reporting

class SystemHealthMonitor {
  constructor(bot) {
    this.bot = bot;
    
    // System registry - tracks all monitored systems
    this.systemRegistry = new Map();
    this.systemMetrics = new Map();
    this.systemAlerts = new Map();
    this.performanceHistory = new Map();
    
    // Health check configuration
    this.healthCheckConfig = {
      interval: 2 * 60 * 1000,      // Check every 2 minutes
      deepCheckInterval: 15 * 60 * 1000, // Deep check every 15 minutes
      alertThreshold: 0.3,          // Alert if health below 30%
      criticalThreshold: 0.1,       // Critical if health below 10%
      maxHistoryEntries: 288,       // 24 hours of 5-minute intervals
      timeoutDuration: 10000        // 10 second timeout for checks
    };
    
    // Health status definitions
    this.healthLevels = {
      excellent: { min: 0.9, color: 'green', description: 'System operating at peak performance' },
      good: { min: 0.7, color: 'lightgreen', description: 'System operating normally' },
      fair: { min: 0.5, color: 'yellow', description: 'System has minor issues' },
      poor: { min: 0.3, color: 'orange', description: 'System has significant issues' },
      critical: { min: 0.1, color: 'red', description: 'System requires immediate attention' },
      failure: { min: 0.0, color: 'darkred', description: 'System is non-functional' }
    };
    
    // System categories for organized monitoring
    this.systemCategories = {
      core: ['multiRoomManager', 'messageProcessor', 'memoryManager'],
      social: ['emotionalCore', 'personalitySystem', 'socialContextAwareness'],
      interaction: ['commandHandler', 'permissionManager', 'belovedSystem'],
      features: ['musicSystem', 'randomMessageSystem', 'backupSystem'],
      advanced: ['advancedSelfAwareness', 'ownerPrivilegeSystem']
    };
    
    // Diagnostic tests registry
    this.diagnosticTests = new Map();
    
    // Alert system
    this.alertHistory = [];
    this.maxAlertHistory = 500;
    this.alertCallbacks = new Map();
    
    // Performance metrics
    this.performanceMetrics = {
      systemStartTime: Date.now(),
      totalHealthChecks: 0,
      lastFullSystemCheck: null,
      systemUptime: 0,
      averageResponseTime: 0,
      memoryUsage: { current: 0, peak: 0, average: 0 },
      errorCount: { total: 0, recent: 0, bySystem: new Map() }
    };
    
    // Health trends analysis
    this.trendAnalysis = {
      improving: new Set(),
      declining: new Set(),
      stable: new Set(),
      volatile: new Set()
    };
    
    // System integration status
    this.integrationStatus = new Map();
    
    this.initialize();
  }

  // === INITIALIZATION ===
  
  initialize() {
    console.log("🏥 Initializing system health monitor...");
    
    // Register all available systems
    this.registerAvailableSystems();
    
    // Initialize diagnostic tests
    this.initializeDiagnosticTests();
    
    // Start monitoring loops
    this.startMonitoring();
    
    // Setup error handlers
    this.setupErrorHandlers();
    
    console.log(`🏥 System health monitor ready - monitoring ${this.systemRegistry.size} systems`);
  }

  registerAvailableSystems() {
    const systemsToRegister = [
      { name: 'multiRoomManager', ref: this.bot.multiRoomManager, category: 'core' },
      { name: 'messageProcessor', ref: this.bot.messageProcessor, category: 'core' },
      { name: 'memoryManager', ref: this.bot.memoryManager, category: 'core' },
      { name: 'emotionalCore', ref: this.bot.emotionalCore, category: 'social' },
      { name: 'personalitySystem', ref: this.bot.personalitySystem, category: 'social' },
      { name: 'socialContextAwareness', ref: this.bot.socialContextAwareness, category: 'social' },
      { name: 'commandHandler', ref: this.bot.commandHandler, category: 'interaction' },
      { name: 'permissionManager', ref: this.bot.permissionManager, category: 'interaction' },
      { name: 'belovedSystem', ref: this.bot.belovedSystem, category: 'interaction' },
      { name: 'musicSystem', ref: this.bot.musicSystem, category: 'features' },
      { name: 'randomMessageSystem', ref: this.bot.randomMessageSystem, category: 'features' },
      { name: 'backupSystem', ref: this.bot.backupSystem, category: 'features' },
      { name: 'advancedSelfAwareness', ref: this.bot.advancedSelfAwareness, category: 'advanced' },
      { name: 'ownerPrivilegeSystem', ref: this.bot.ownerPrivilegeSystem, category: 'advanced' }
    ];
    
    for (const system of systemsToRegister) {
      if (system.ref) {
        this.registerSystem(system.name, system.ref, system.category);
      }
    }
    
    // Also register core bot functions
    this.registerSystem('botCore', this.bot, 'core');
  }

  registerSystem(name, systemRef, category = 'general') {
    const systemInfo = {
      name: name,
      reference: systemRef,
      category: category,
      isActive: true,
      registeredAt: Date.now(),
      lastHealthCheck: null,
      healthScore: 1.0,
      status: 'unknown',
      errorCount: 0,
      responseTime: 0,
      dependencies: [],
      criticalLevel: this.determineCriticalLevel(category)
    };
    
    this.systemRegistry.set(name, systemInfo);
    this.systemMetrics.set(name, {
      healthHistory: [],
      performanceHistory: [],
      errorHistory: [],
      uptimeHistory: []
    });
    
    console.log(`🏥 Registered system: ${name} (${category})`);
  }

  determineCriticalLevel(category) {
    const criticalLevels = {
      core: 'critical',
      social: 'important',
      interaction: 'important',
      features: 'moderate',
      advanced: 'optional'
    };
    
    return criticalLevels[category] || 'moderate';
  }

  initializeDiagnosticTests() {
    // Core system tests
    this.registerDiagnosticTest('memory_integrity', this.testMemoryIntegrity.bind(this));
    this.registerDiagnosticTest('response_capability', this.testResponseCapability.bind(this));
    this.registerDiagnosticTest('data_persistence', this.testDataPersistence.bind(this));
    this.registerDiagnosticTest('system_communication', this.testSystemCommunication.bind(this));
    
    // Advanced system tests
    this.registerDiagnosticTest('emotional_processing', this.testEmotionalProcessing.bind(this));
    this.registerDiagnosticTest('command_processing', this.testCommandProcessing.bind(this));
    this.registerDiagnosticTest('permission_validation', this.testPermissionValidation.bind(this));
    this.registerDiagnosticTest('integration_status', this.testIntegrationStatus.bind(this));
  }

  registerDiagnosticTest(name, testFunction) {
    this.diagnosticTests.set(name, {
      name: name,
      function: testFunction,
      lastRun: null,
      lastResult: null,
      runCount: 0,
      successRate: 1.0
    });
  }

  // === MONITORING LOOPS ===
  
  startMonitoring() {
    // Regular health checks
    setInterval(() => {
      this.performHealthCheck().catch(error => {
        console.error("[HEALTH] Health check error:", error.message);
      });
    }, this.healthCheckConfig.interval);
    
    // Deep diagnostic checks
    setInterval(() => {
      this.performDeepDiagnostics().catch(error => {
        console.error("[HEALTH] Deep diagnostics error:", error.message);
      });
    }, this.healthCheckConfig.deepCheckInterval);
    
    // Performance metrics update
    setInterval(() => {
      this.updatePerformanceMetrics();
    }, 60000); // Every minute
    
    // Trend analysis
    setInterval(() => {
      this.analyzeTrends();
    }, 5 * 60 * 1000); // Every 5 minutes
  }

  // === HEALTH CHECK PROCEDURES ===
  
  async performHealthCheck() {
    const startTime = Date.now();
    console.log("[HEALTH] Starting system health check...");
    
    const healthResults = new Map();
    let overallHealth = 0;
    let activeSystemCount = 0;
    
    for (const [systemName, systemInfo] of this.systemRegistry.entries()) {
      if (!systemInfo.isActive) continue;
      
      try {
        const healthScore = await this.checkSystemHealth(systemName, systemInfo);
        healthResults.set(systemName, healthScore);
        overallHealth += healthScore * this.getSystemWeight(systemInfo);
        activeSystemCount++;
        
        // Update system info
        systemInfo.lastHealthCheck = Date.now();
        systemInfo.healthScore = healthScore;
        systemInfo.status = this.getHealthStatus(healthScore);
        
      } catch (error) {
        console.error(`[HEALTH] Error checking ${systemName}:`, error.message);
        healthResults.set(systemName, 0);
        systemInfo.errorCount++;
        this.recordError(systemName, error);
      }
    }
    
    // Calculate overall system health
    const finalHealthScore = activeSystemCount > 0 ? overallHealth / activeSystemCount : 0;
    
    // Record health check results
    this.recordHealthCheckResults(healthResults, finalHealthScore, Date.now() - startTime);
    
    // Check for alerts
    this.checkHealthAlerts(healthResults, finalHealthScore);
    
    this.performanceMetrics.totalHealthChecks++;
    this.performanceMetrics.lastFullSystemCheck = Date.now();
    
    console.log(`[HEALTH] Health check completed in ${Date.now() - startTime}ms - Overall health: ${(finalHealthScore * 100).toFixed(1)}%`);
    
    return {
      overallHealth: finalHealthScore,
      systemResults: healthResults,
      duration: Date.now() - startTime
    };
  }

  async checkSystemHealth(systemName, systemInfo) {
    const startTime = Date.now();
    let healthScore = 1.0;
    
    try {
      // Basic availability check
      if (!systemInfo.reference) {
        return 0;
      }
      
      // Check if system has health status method
      if (typeof systemInfo.reference.getSystemStatus === 'function') {
        const status = systemInfo.reference.getSystemStatus();
        if (status && typeof status.systemHealth === 'string') {
          healthScore = this.parseHealthString(status.systemHealth);
        }
      } else if (typeof systemInfo.reference.getHealthStatus === 'function') {
        const health = systemInfo.reference.getHealthStatus();
        if (typeof health === 'number') {
          healthScore = Math.max(0, Math.min(1, health));
        }
      }
      
      // Performance penalty for slow response
      const responseTime = Date.now() - startTime;
      if (responseTime > 5000) {
        healthScore *= 0.5; // 50% penalty for very slow response
      } else if (responseTime > 1000) {
        healthScore *= 0.8; // 20% penalty for slow response
      }
      
      // Error rate penalty
      const errorRate = this.calculateErrorRate(systemName);
      healthScore *= (1 - errorRate * 0.5); // Up to 50% penalty for errors
      
      systemInfo.responseTime = responseTime;
      
    } catch (error) {
      console.error(`[HEALTH] System check failed for ${systemName}:`, error.message);
      healthScore = 0.1; // Minimal health for unresponsive systems
    }
    
    return Math.max(0, Math.min(1, healthScore));
  }

  parseHealthString(healthString) {
    const healthMappings = {
      'excellent': 1.0,
      'operational': 0.9,
      'healthy': 0.8,
      'good': 0.7,
      'fair': 0.6,
      'poor': 0.4,
      'critical': 0.2,
      'failing': 0.1,
      'offline': 0.0
    };
    
    const normalizedHealth = healthString.toLowerCase();
    return healthMappings[normalizedHealth] || 0.5;
  }

  getSystemWeight(systemInfo) {
    const weights = {
      critical: 2.0,
      important: 1.5,
      moderate: 1.0,
      optional: 0.5
    };
    
    return weights[systemInfo.criticalLevel] || 1.0;
  }

  getHealthStatus(healthScore) {
    for (const [level, config] of Object.entries(this.healthLevels)) {
      if (healthScore >= config.min) {
        return level;
      }
    }
    return 'failure';
  }

  calculateErrorRate(systemName) {
    const metrics = this.systemMetrics.get(systemName);
    if (!metrics || metrics.errorHistory.length === 0) {
      return 0;
    }
    
    const recentErrors = metrics.errorHistory.filter(
      error => Date.now() - error.timestamp < 30 * 60 * 1000 // Last 30 minutes
    );
    
    return Math.min(1.0, recentErrors.length / 10); // Normalize to 0-1
  }

  // === DEEP DIAGNOSTIC PROCEDURES ===
  
  async performDeepDiagnostics() {
    console.log("[HEALTH] Starting deep diagnostic procedures...");
    
    const diagnosticResults = new Map();
    
    for (const [testName, testInfo] of this.diagnosticTests.entries()) {
      try {
        const startTime = Date.now();
        const result = await Promise.race([
          testInfo.function(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Diagnostic timeout')), this.healthCheckConfig.timeoutDuration)
          )
        ]);
        
        const duration = Date.now() - startTime;
        
        testInfo.lastRun = Date.now();
        testInfo.lastResult = result;
        testInfo.runCount++;
        
        // Update success rate
        if (result.success) {
          testInfo.successRate = (testInfo.successRate * (testInfo.runCount - 1) + 1) / testInfo.runCount;
        } else {
          testInfo.successRate = (testInfo.successRate * (testInfo.runCount - 1)) / testInfo.runCount;
        }
        
        diagnosticResults.set(testName, {
          ...result,
          duration: duration,
          successRate: testInfo.successRate
        });
        
        console.log(`[DIAGNOSTIC] ${testName}: ${result.success ? 'PASS' : 'FAIL'} (${duration}ms)`);
        
      } catch (error) {
        console.error(`[DIAGNOSTIC] Test ${testName} failed:`, error.message);
        diagnosticResults.set(testName, {
          success: false,
          error: error.message,
          duration: this.healthCheckConfig.timeoutDuration
        });
      }
    }
    
    return diagnosticResults;
  }

  // === DIAGNOSTIC TEST IMPLEMENTATIONS ===
  
  async testMemoryIntegrity() {
    try {
      const userMemorySize = this.bot.userMemory ? this.bot.userMemory.size : 0;
      const hasMemoryManager = !!this.bot.memoryManager;
      
      return {
        success: userMemorySize >= 0 && (hasMemoryManager || userMemorySize > 0),
        details: {
          userMemorySize: userMemorySize,
          hasMemoryManager: hasMemoryManager
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testResponseCapability() {
    try {
      // Test if bot can construct responses
      const hasResponseMethod = typeof this.bot.sendMsg === 'function';
      const hasMessageProcessing = !!this.bot.messageProcessor || typeof this.bot.processMessage === 'function';
      
      return {
        success: hasResponseMethod && hasMessageProcessing,
        details: {
          canSendMessages: hasResponseMethod,
          canProcessMessages: hasMessageProcessing
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testDataPersistence() {
    try {
      const hasMemorySystem = !!this.bot.memoryManager;
      const hasUserMemory = !!this.bot.userMemory;
      const hasBackupSystem = !!this.bot.backupSystem;
      
      return {
        success: hasMemorySystem || hasUserMemory,
        details: {
          memoryManagerAvailable: hasMemorySystem,
          userMemoryAvailable: hasUserMemory,
          backupSystemAvailable: hasBackupSystem
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testSystemCommunication() {
    try {
      let communicatingSystemsCount = 0;
      let totalSystemsCount = 0;
      
      for (const [systemName, systemInfo] of this.systemRegistry.entries()) {
        if (systemInfo.isActive && systemInfo.reference) {
          totalSystemsCount++;
          
          // Test if system responds to basic queries
          if (typeof systemInfo.reference.getSystemStatus === 'function' ||
              typeof systemInfo.reference.getHealthStatus === 'function') {
            communicatingSystemsCount++;
          }
        }
      }
      
      const communicationRate = totalSystemsCount > 0 ? communicatingSystemsCount / totalSystemsCount : 0;
      
      return {
        success: communicationRate > 0.5,
        details: {
          communicatingSystemsCount: communicatingSystemsCount,
          totalSystemsCount: totalSystemsCount,
          communicationRate: communicationRate
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testEmotionalProcessing() {
    try {
      const hasEmotionalCore = !!this.bot.emotionalCore;
      const hasPersonalitySystem = !!this.bot.personalitySystem;
      
      let emotionalHealth = 0;
      
      if (hasEmotionalCore) {
        try {
          const status = this.bot.emotionalCore.getEmotionalSystemStatus();
          emotionalHealth += status ? 0.5 : 0;
        } catch (e) {
          // Emotional core exists but not responding
        }
      }
      
      if (hasPersonalitySystem) {
        try {
          const status = this.bot.personalitySystem.getPersonalitySystemStatus();
          emotionalHealth += status ? 0.5 : 0;
        } catch (e) {
          // Personality system exists but not responding
        }
      }
      
      return {
        success: emotionalHealth > 0,
        details: {
          emotionalCoreAvailable: hasEmotionalCore,
          personalitySystemAvailable: hasPersonalitySystem,
          emotionalHealth: emotionalHealth
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testCommandProcessing() {
    try {
      const hasCommandHandler = !!this.bot.commandHandler;
      const hasEnhancedHandler = !!this.bot.enhancedCommandHandler;
      const hasBasicCommands = !!this.bot.commands;
      
      return {
        success: hasCommandHandler || hasEnhancedHandler || hasBasicCommands,
        details: {
          enhancedCommandHandler: hasEnhancedHandler,
          basicCommandHandler: hasCommandHandler,
          commandsAvailable: hasBasicCommands
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testPermissionValidation() {
    try {
      const hasPermissionManager = !!this.bot.permissionManager;
      const hasOwnerPrivileges = !!this.bot.ownerPrivilegeSystem;
      const hasBasicPermissions = typeof this.bot.isOwner === 'function';
      
      return {
        success: hasPermissionManager || hasOwnerPrivileges || hasBasicPermissions,
        details: {
          permissionManagerAvailable: hasPermissionManager,
          ownerPrivilegeSystemAvailable: hasOwnerPrivileges,
          basicPermissionCheckAvailable: hasBasicPermissions
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testIntegrationStatus() {
    try {
      const systemIntegrations = [];
      
      for (const [categoryName, systemNames] of Object.entries(this.systemCategories)) {
        const categoryIntegration = {
          category: categoryName,
          systems: systemNames,
          availableCount: 0,
          totalCount: systemNames.length
        };
        
        for (const systemName of systemNames) {
          if (this.systemRegistry.has(systemName) && this.systemRegistry.get(systemName).isActive) {
            categoryIntegration.availableCount++;
          }
        }
        
        categoryIntegration.integrationRate = categoryIntegration.availableCount / categoryIntegration.totalCount;
        systemIntegrations.push(categoryIntegration);
      }
      
      const overallIntegrationRate = systemIntegrations.reduce((sum, cat) => sum + cat.integrationRate, 0) / systemIntegrations.length;
      
      return {
        success: overallIntegrationRate > 0.5,
        details: {
          categoryIntegrations: systemIntegrations,
          overallIntegrationRate: overallIntegrationRate
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // === DATA RECORDING AND ANALYSIS ===
  
  recordHealthCheckResults(healthResults, overallHealth, duration) {
    const timestamp = Date.now();
    
    // Record per-system health
    for (const [systemName, healthScore] of healthResults.entries()) {
      const metrics = this.systemMetrics.get(systemName);
      if (metrics) {
        metrics.healthHistory.push({
          timestamp: timestamp,
          health: healthScore,
          status: this.getHealthStatus(healthScore)
        });
        
        // Keep history manageable
        if (metrics.healthHistory.length > this.healthCheckConfig.maxHistoryEntries) {
          metrics.healthHistory = metrics.healthHistory.slice(-this.healthCheckConfig.maxHistoryEntries);
        }
      }
    }
    
    // Record overall performance
    if (!this.performanceHistory.has('overall')) {
      this.performanceHistory.set('overall', []);
    }
    
    const overallHistory = this.performanceHistory.get('overall');
    overallHistory.push({
      timestamp: timestamp,
      overallHealth: overallHealth,
      duration: duration,
      systemCount: healthResults.size
    });
    
    if (overallHistory.length > this.healthCheckConfig.maxHistoryEntries) {
      this.performanceHistory.set('overall', overallHistory.slice(-this.healthCheckConfig.maxHistoryEntries));
    }
  }

  recordError(systemName, error) {
    const metrics = this.systemMetrics.get(systemName);
    if (metrics) {
      metrics.errorHistory.push({
        timestamp: Date.now(),
        error: error.message,
        stack: error.stack
      });
      
      // Keep error history manageable
      if (metrics.errorHistory.length > 100) {
        metrics.errorHistory = metrics.errorHistory.slice(-100);
      }
    }
    
    // Update global error tracking
    this.performanceMetrics.errorCount.total++;
    this.performanceMetrics.errorCount.recent++;
    
    const systemErrorCount = this.performanceMetrics.errorCount.bySystem.get(systemName) || 0;
    this.performanceMetrics.errorCount.bySystem.set(systemName, systemErrorCount + 1);
  }

  checkHealthAlerts(healthResults, overallHealth) {
    const timestamp = Date.now();
    
    // Check overall system health
    if (overallHealth < this.healthCheckConfig.criticalThreshold) {
      this.triggerAlert('critical_system_health', {
        type: 'critical',
        message: `Overall system health is critical: ${(overallHealth * 100).toFixed(1)}%`,
        health: overallHealth,
        timestamp: timestamp
      });
    } else if (overallHealth < this.healthCheckConfig.alertThreshold) {
      this.triggerAlert('low_system_health', {
        type: 'warning',
        message: `Overall system health is low: ${(overallHealth * 100).toFixed(1)}%`,
        health: overallHealth,
        timestamp: timestamp
      });
    }
    
    // Check individual system health
    for (const [systemName, healthScore] of healthResults.entries()) {
      const systemInfo = this.systemRegistry.get(systemName);
      
      if (systemInfo && systemInfo.criticalLevel === 'critical' && healthScore < 0.3) {
        this.triggerAlert(`critical_system_${systemName}`, {
          type: 'critical',
          message: `Critical system ${systemName} health is low: ${(healthScore * 100).toFixed(1)}%`,
          system: systemName,
          health: healthScore,
          timestamp: timestamp
        });
      }
    }
  }

  triggerAlert(alertId, alertData) {
    console.warn(`[HEALTH ALERT] ${alertData.type.toUpperCase()}: ${alertData.message}`);
    
    this.systemAlerts.set(alertId, alertData);
    
    this.alertHistory.push({
      id: alertId,
      ...alertData
    });
    
    // Keep alert history manageable
    if (this.alertHistory.length > this.maxAlertHistory) {
      this.alertHistory = this.alertHistory.slice(-this.maxAlertHistory);
    }
    
    // Execute alert callbacks
    const callbacks = this.alertCallbacks.get(alertData.type) || [];
    for (const callback of callbacks) {
      try {
        callback(alertId, alertData);
      } catch (error) {
        console.error("[HEALTH] Alert callback error:", error.message);
      }
    }
  }

  // === TREND ANALYSIS ===
  
  analyzeTrends() {
    console.log("[HEALTH] Analyzing system health trends...");
    
    // Clear previous trend analysis
    this.trendAnalysis.improving.clear();
    this.trendAnalysis.declining.clear();
    this.trendAnalysis.stable.clear();
    this.trendAnalysis.volatile.clear();
    
    for (const [systemName, metrics] of this.systemMetrics.entries()) {
      const trend = this.calculateHealthTrend(metrics.healthHistory);
      
      if (trend.volatility > 0.3) {
        this.trendAnalysis.volatile.add(systemName);
      } else if (trend.direction > 0.1) {
        this.trendAnalysis.improving.add(systemName);
      } else if (trend.direction < -0.1) {
        this.trendAnalysis.declining.add(systemName);
      } else {
        this.trendAnalysis.stable.add(systemName);
      }
    }
    
    // Log concerning trends
    if (this.trendAnalysis.declining.size > 0) {
      console.warn(`[HEALTH] Systems with declining health: ${Array.from(this.trendAnalysis.declining).join(', ')}`);
    }
    
    if (this.trendAnalysis.volatile.size > 0) {
      console.warn(`[HEALTH] Volatile systems: ${Array.from(this.trendAnalysis.volatile).join(', ')}`);
    }
  }

  calculateHealthTrend(healthHistory) {
    if (healthHistory.length < 5) {
      return { direction: 0, volatility: 0 };
    }
    
    const recentHistory = healthHistory.slice(-10);
    const healthValues = recentHistory.map(entry => entry.health);
    
    // Calculate trend direction using linear regression slope
    const n = healthValues.length;
    const sumX = n * (n - 1) / 2;
    const sumY = healthValues.reduce((sum, val) => sum + val, 0);
    const sumXY = healthValues.reduce((sum, val, index) => sum + (index * val), 0);
    const sumXX = n * (n - 1) * (2 * n - 1) / 6;
    
    const direction = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    
    // Calculate volatility as standard deviation
    const mean = sumY / n;
    const variance = healthValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
    const volatility = Math.sqrt(variance);
    
    return { direction, volatility };
  }

  // === PERFORMANCE METRICS ===
  
  updatePerformanceMetrics() {
    this.performanceMetrics.systemUptime = Date.now() - this.performanceMetrics.systemStartTime;
    
    // Update memory usage if available
    if (typeof process !== 'undefined' && process.memoryUsage) {
      const memUsage = process.memoryUsage();
      this.performanceMetrics.memoryUsage.current = memUsage.heapUsed;
      this.performanceMetrics.memoryUsage.peak = Math.max(
        this.performanceMetrics.memoryUsage.peak,
        memUsage.heapUsed
      );
    }
    
    // Reset recent error count periodically
    if (Date.now() % (5 * 60 * 1000) < 60000) { // Every 5 minutes
      this.performanceMetrics.errorCount.recent = 0;
    }
  }

  // === ERROR HANDLING ===
  
  setupErrorHandlers() {
    // Global error handlers for uncaught exceptions
    if (typeof process !== 'undefined') {
      process.on('uncaughtException', (error) => {
        console.error("[HEALTH] Uncaught exception:", error);
        this.recordError('global', error);
      });
      
      process.on('unhandledRejection', (reason, promise) => {
        console.error("[HEALTH] Unhandled rejection:", reason);
        this.recordError('global', new Error(`Unhandled rejection: ${reason}`));
      });
    }
  }

  // === PUBLIC API ===
  
  getSystemHealthReport() {
    const overallHistory = this.performanceHistory.get('overall') || [];
    const latestOverall = overallHistory[overallHistory.length - 1];
    
    const systemHealthSummary = new Map();
    for (const [systemName, systemInfo] of this.systemRegistry.entries()) {
      systemHealthSummary.set(systemName, {
        health: systemInfo.healthScore,
        status: systemInfo.status,
        category: systemInfo.category,
        criticalLevel: systemInfo.criticalLevel,
        responseTime: systemInfo.responseTime,
        errorCount: systemInfo.errorCount
      });
    }
    
    return {
      timestamp: Date.now(),
      overallHealth: latestOverall ? latestOverall.overallHealth : 0,
      systemHealth: Object.fromEntries(systemHealthSummary),
      trends: {
        improving: Array.from(this.trendAnalysis.improving),
        declining: Array.from(this.trendAnalysis.declining),
        stable: Array.from(this.trendAnalysis.stable),
        volatile: Array.from(this.trendAnalysis.volatile)
      },
      alerts: {
        active: Object.fromEntries(this.systemAlerts),
        recent: this.alertHistory.slice(-10)
      },
      performance: this.performanceMetrics,
      diagnostics: Object.fromEntries(this.diagnosticTests)
    };
  }

  getQuickHealthSummary() {
    const overallHistory = this.performanceHistory.get('overall') || [];
    const latestOverall = overallHistory[overallHistory.length - 1];
    
    const healthCounts = { excellent: 0, good: 0, fair: 0, poor: 0, critical: 0, failure: 0 };
    for (const systemInfo of this.systemRegistry.values()) {
      healthCounts[systemInfo.status]++;
    }
    
    return {
      overallHealth: latestOverall ? latestOverall.overallHealth : 0,
      overallStatus: latestOverall ? this.getHealthStatus(latestOverall.overallHealth) : 'unknown',
      systemCounts: healthCounts,
      totalSystems: this.systemRegistry.size,
      activeAlerts: this.systemAlerts.size,
      uptime: this.performanceMetrics.systemUptime,
      lastCheck: this.performanceMetrics.lastFullSystemCheck
    };
  }

  registerAlertCallback(alertType, callback) {
    if (!this.alertCallbacks.has(alertType)) {
      this.alertCallbacks.set(alertType, []);
    }
    this.alertCallbacks.get(alertType).push(callback);
  }

  clearAlert(alertId) {
    return this.systemAlerts.delete(alertId);
  }

  // === UTILITY METHODS ===
  
  formatUptime(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }

  formatMemoryUsage(bytes) {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }
}

module.exports = SystemHealthMonitor;