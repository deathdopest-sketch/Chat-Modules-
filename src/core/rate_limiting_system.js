// RateLimitingSystem.js - Advanced rate limiting to prevent performance degradation
// Manages processing loops, memory operations, and system resource usage

const EventEmitter = require('events');

class RateLimitingSystem extends EventEmitter {
  constructor(config) {
    super();
    this.config = config || {};
    this.rate_limits = new Map();
    this.usage_stats = new Map();
    this.cooldowns = new Map();
    this.burst_counters = new Map();

    // Initialize rate limiters
    this._initializeRateLimiters();

    console.log('🚦🛡️ Rate Limiting System initialized - Managing system resource usage...');
  }

  // ===== CORE RATE LIMITING =====

  async checkRateLimit(operation_type, identifier = 'global') {
    const key = `${operation_type}:${identifier}`;
    const now = Date.now();

    // Get or create rate limiter for this operation
    let limiter = this.rate_limits.get(key);
    if (!limiter) {
      limiter = this._createRateLimiter(operation_type);
      this.rate_limits.set(key, limiter);
    }

    // Check cooldown
    const cooldown_key = `cooldown:${key}`;
    const last_execution = this.cooldowns.get(cooldown_key);
    if (last_execution && (now - last_execution) < this.config.cooldown_period_ms) {
      return {
        allowed: false,
        reason: 'cooldown_active',
        wait_time: this.config.cooldown_period_ms - (now - last_execution)
      };
    }

    // Check burst limit
    const burst_key = `burst:${key}`;
    const burst_count = this.burst_counters.get(burst_key) || 0;
    if (burst_count >= this.config.burst_limit) {
      return {
        allowed: false,
        reason: 'burst_limit_exceeded',
        wait_time: 1000 // Wait 1 second for burst reset
      };
    }

    // Check rate limit
    const time_window = limiter.time_window;
    const max_requests = limiter.max_requests;

    // Clean old requests
    limiter.requests = limiter.requests.filter(
      timestamp => (now - timestamp) < time_window
    );

    // Check if under limit
    if (limiter.requests.length < max_requests) {
      // Allow request
      limiter.requests.push(now);
      this.cooldowns.set(cooldown_key, now);
      this.burst_counters.set(burst_key, burst_count + 1);

      // Update usage statistics
      this._updateUsageStats(operation_type, identifier, true);

      return { allowed: true };
    } else {
      // Rate limit exceeded
      this._updateUsageStats(operation_type, identifier, false);

      const oldest_request = Math.min(...limiter.requests);
      const wait_time = time_window - (now - oldest_request);

      return {
        allowed: false,
        reason: 'rate_limit_exceeded',
        wait_time: Math.max(wait_time, 100)
      };
    }
  }

  async executeWithRateLimit(operation_type, operation, identifier = 'global', options = {}) {
    const rate_check = await this.checkRateLimit(operation_type, identifier);

    if (!rate_check.allowed) {
      if (options.throw_on_limit) {
        throw new Error(`Rate limit exceeded for ${operation_type}: ${rate_check.reason}`);
      }

      // Emit rate limit event
      this.emit('rate_limit_exceeded', {
        operation_type,
        identifier,
        reason: rate_check.reason,
        wait_time: rate_check.wait_time
      });

      return {
        success: false,
        rate_limited: true,
        reason: rate_check.reason,
        wait_time: rate_check.wait_time
      };
    }

    try {
      // Execute the operation
      const start_time = Date.now();
      const result = await operation();
      const execution_time = Date.now() - start_time;

      // Update performance metrics
      this._updatePerformanceMetrics(operation_type, identifier, execution_time, true);

      // Emit success event
      this.emit('operation_completed', {
        operation_type,
        identifier,
        execution_time,
        success: true
      });

      return {
        success: true,
        result: result,
        execution_time: execution_time
      };

    } catch (error) {
      // Update error metrics
      this._updatePerformanceMetrics(operation_type, identifier, 0, false);

      // Emit error event
      this.emit('operation_failed', {
        operation_type,
        identifier,
        error: error.message,
        success: false
      });

      throw error;
    }
  }

  // ===== RATE LIMITER MANAGEMENT =====

  _initializeRateLimiters() {
    // Define rate limits for different operation types
    this.rate_limit_definitions = {
      // Conversation processing
      conversation_process: {
        max_requests: this.config.max_requests_per_minute || 60,
        time_window: 60000 // 1 minute
      },

      // Consciousness reflection
      consciousness_reflection: {
        max_requests: this.config.max_simultaneous_reflections || 3,
        time_window: 60000
      },

      // Memory operations
      memory_store: {
        max_requests: this.config.max_memory_operations_per_minute || 120,
        time_window: 60000
      },

      memory_retrieve: {
        max_requests: this.config.max_memory_operations_per_minute || 120,
        time_window: 60000
      },

      // Context integration
      context_integration: {
        max_requests: 30,
        time_window: 60000
      },

      // Database operations
      database_query: {
        max_requests: 200,
        time_window: 60000
      },

      // File system operations
      file_operation: {
        max_requests: 50,
        time_window: 60000
      },

      // Network requests
      network_request: {
        max_requests: 20,
        time_window: 60000
      }
    };
  }

  _createRateLimiter(operation_type) {
    const definition = this.rate_limit_definitions[operation_type];

    if (!definition) {
      // Default rate limiter
      return {
        max_requests: 10,
        time_window: 60000,
        requests: []
      };
    }

    return {
      max_requests: definition.max_requests,
      time_window: definition.time_window,
      requests: []
    };
  }

  // ===== BURST CONTROL =====

  resetBurstCounters() {
    // Reset burst counters periodically
    for (const [key, count] of this.burst_counters) {
      if (count > 0) {
        this.burst_counters.set(key, Math.max(0, count - 1));
      }
    }

    // Clean up old cooldowns
    const now = Date.now();
    for (const [key, timestamp] of this.cooldowns) {
      if ((now - timestamp) > (this.config.cooldown_period_ms * 2)) {
        this.cooldowns.delete(key);
      }
    }
  }

  // ===== STATISTICS AND MONITORING =====

  _updateUsageStats(operation_type, identifier, allowed) {
    const key = `${operation_type}:${identifier}`;
    let stats = this.usage_stats.get(key);

    if (!stats) {
      stats = {
        total_requests: 0,
        allowed_requests: 0,
        denied_requests: 0,
        last_activity: Date.now()
      };
      this.usage_stats.set(key, stats);
    }

    stats.total_requests++;
    stats.last_activity = Date.now();

    if (allowed) {
      stats.allowed_requests++;
    } else {
      stats.denied_requests++;
    }
  }

  _updatePerformanceMetrics(operation_type, identifier, execution_time, success) {
    const key = `${operation_type}:${identifier}`;
    let metrics = this.usage_stats.get(`${key}_metrics`);

    if (!metrics) {
      metrics = {
        total_executions: 0,
        successful_executions: 0,
        failed_executions: 0,
        total_execution_time: 0,
        average_execution_time: 0,
        min_execution_time: Infinity,
        max_execution_time: 0
      };
      this.usage_stats.set(`${key}_metrics`, metrics);
    }

    metrics.total_executions++;

    if (success) {
      metrics.successful_executions++;
      metrics.total_execution_time += execution_time;
      metrics.average_execution_time = metrics.total_execution_time / metrics.successful_executions;
      metrics.min_execution_time = Math.min(metrics.min_execution_time, execution_time);
      metrics.max_execution_time = Math.max(metrics.max_execution_time, execution_time);
    } else {
      metrics.failed_executions++;
    }
  }

  // ===== SYSTEM HEALTH MONITORING =====

  getSystemHealth() {
    const now = Date.now();
    const health = {
      overall_status: 'healthy',
      rate_limits: {},
      performance: {},
      recommendations: []
    };

    // Analyze rate limit status
    for (const [key, limiter] of this.rate_limits) {
      const utilization = limiter.requests.length / limiter.max_requests;
      health.rate_limits[key] = {
        utilization: utilization,
        status: utilization > 0.8 ? 'high' : utilization > 0.6 ? 'moderate' : 'low'
      };

      if (utilization > 0.9) {
        health.recommendations.push(`High utilization on ${key}, consider increasing limits`);
      }
    }

    // Analyze performance metrics
    for (const [key, stats] of this.usage_stats) {
      if (key.includes('_metrics')) {
        const operation_key = key.replace('_metrics', '');
        const success_rate = stats.successful_executions / stats.total_executions;

        health.performance[operation_key] = {
          success_rate: success_rate,
          average_execution_time: stats.average_execution_time,
          status: success_rate < 0.8 ? 'poor' : success_rate < 0.95 ? 'fair' : 'good'
        };

        if (success_rate < 0.8) {
          health.recommendations.push(`Low success rate for ${operation_key}, investigate errors`);
        }

        if (stats.average_execution_time > 5000) { // 5 seconds
          health.recommendations.push(`High execution time for ${operation_key}, optimize performance`);
        }
      }
    }

    // Determine overall status
    const high_utilization = Object.values(health.rate_limits).filter(
      limit => limit.status === 'high'
    ).length;

    const poor_performance = Object.values(health.performance).filter(
      perf => perf.status === 'poor'
    ).length;

    if (high_utilization > 2 || poor_performance > 1) {
      health.overall_status = 'critical';
    } else if (high_utilization > 0 || poor_performance > 0) {
      health.overall_status = 'warning';
    }

    return health;
  }

  // ===== ADAPTIVE RATE LIMITING =====

  adaptRateLimits() {
    const health = this.getSystemHealth();

    // Adjust rate limits based on system health
    if (health.overall_status === 'critical') {
      // Reduce limits to prevent system overload
      for (const [key, definition] of Object.entries(this.rate_limit_definitions)) {
        definition.max_requests = Math.floor(definition.max_requests * 0.8);
      }
      console.log('🚦⚠️ Critical system health detected, reducing rate limits by 20%');

    } else if (health.overall_status === 'warning') {
      // Slight reduction
      for (const [key, definition] of Object.entries(this.rate_limit_definitions)) {
        definition.max_requests = Math.floor(definition.max_requests * 0.9);
      }
      console.log('🚦⚠️ Warning system health detected, reducing rate limits by 10%');

    } else if (health.overall_status === 'healthy') {
      // Gradually increase limits if system is healthy
      const healthy_time = Date.now(); // In a real implementation, you'd track this over time
      // For now, we'll keep limits stable when healthy
    }

    this.emit('rate_limits_adapted', { health, new_limits: this.rate_limit_definitions });
  }

  // ===== CLEANUP AND MAINTENANCE =====

  cleanup() {
    const now = Date.now();
    const cleanup_age = 24 * 60 * 60 * 1000; // 24 hours

    // Clean up old usage stats
    for (const [key, stats] of this.usage_stats) {
      if ((now - stats.last_activity) > cleanup_age) {
        this.usage_stats.delete(key);
      }
    }

    // Clean up old rate limiters
    for (const [key, limiter] of this.rate_limits) {
      // Remove rate limiters with no recent activity
      const recent_requests = limiter.requests.filter(
        timestamp => (now - timestamp) < cleanup_age
      );

      if (recent_requests.length === 0) {
        this.rate_limits.delete(key);
      } else {
        limiter.requests = recent_requests;
      }
    }

    console.log('🚦🧹 Rate limiting system cleanup completed');
  }

  // ===== PUBLIC INTERFACE =====

  getUsageStats() {
    return {
      rate_limits: Object.fromEntries(this.rate_limits),
      usage_stats: Object.fromEntries(this.usage_stats),
      cooldowns: Object.fromEntries(this.cooldowns),
      burst_counters: Object.fromEntries(this.burst_counters)
    };
  }

  resetStats() {
    this.usage_stats.clear();
    this.cooldowns.clear();
    this.burst_counters.clear();

    console.log('🚦🔄 Rate limiting statistics reset');
  }

  // Start background maintenance
  startMaintenance() {
    // Reset burst counters every minute
    setInterval(() => {
      this.resetBurstCounters();
    }, 60000);

    // Adapt rate limits every 5 minutes
    setInterval(() => {
      this.adaptRateLimits();
    }, 300000);

    // Cleanup every hour
    setInterval(() => {
      this.cleanup();
    }, 3600000);

    // Health monitoring every 30 seconds
    setInterval(() => {
      const health = this.getSystemHealth();
      this.emit('health_check', health);

      if (health.overall_status !== 'healthy') {
        console.log(`🚦⚠️ System health: ${health.overall_status}`);
      }
    }, 30000);

    console.log('🚦🔄 Rate limiting maintenance loops started');
  }
}

module.exports = RateLimitingSystem;
