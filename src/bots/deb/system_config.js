// SystemConfig.js - Comprehensive configuration system with validation and hot-reloading
// Manages all system parameters with real-time updates and validation

const fs = require('fs').promises;
const path = require('path');
const EventEmitter = require('events');

class SystemConfig extends EventEmitter {
  constructor(config_path = './config/system_config.json') {
    super();
    this.config_path = path.resolve(config_path);
    this.config = {};
    this.defaults = {};
    this.validators = new Map();
    this.watch_enabled = true;
    this.last_modified = null;

    this._initializeDefaults();
    this._initializeValidators();

    console.log('⚙️🔧 System Configuration initialized - Loading configuration parameters...');
  }

  async initialize() {
    try {
      // Load configuration from file
      await this._loadConfig();

      // Validate configuration
      const validation_result = await this._validateConfig();
      if (!validation_result.valid) {
        console.warn('⚙️⚠️ Configuration validation warnings:', validation_result.warnings);
      }

      // Start file watching for hot-reloading
      if (this.watch_enabled) {
        this._startFileWatching();
      }

      console.log('⚙️✅ System Configuration loaded - All parameters validated and ready');
      return true;

    } catch (error) {
      console.error('⚙️❌ Configuration initialization failed:', error.message);
      // Fall back to defaults
      this.config = { ...this.defaults };
      console.log('⚙️🔄 Using default configuration');
      return false;
    }
  }

  // ===== CONFIGURATION LOADING AND SAVING =====

  async _loadConfig() {
    try {
      const config_data = await fs.readFile(this.config_path, 'utf8');
      const loaded_config = JSON.parse(config_data);

      // Merge with defaults
      this.config = this._deepMerge(this.defaults, loaded_config);

      // Get file modification time
      const stats = await fs.stat(this.config_path);
      this.last_modified = stats.mtime.getTime();

      console.log(`⚙️📁 Configuration loaded from ${this.config_path}`);

    } catch (error) {
      if (error.code === 'ENOENT') {
        // File doesn't exist, create with defaults
        console.log('⚙️📝 Configuration file not found, creating with defaults');
        this.config = { ...this.defaults };
        await this._saveConfig();
      } else {
        throw error;
      }
    }
  }

  async _saveConfig() {
    try {
      // Ensure config directory exists
      await this._ensureConfigDirectory();

      // Save configuration
      const config_data = JSON.stringify(this.config, null, 2);
      await fs.writeFile(this.config_path, config_data, 'utf8');

      console.log(`⚙️💾 Configuration saved to ${this.config_path}`);

    } catch (error) {
      console.error('⚙️❌ Configuration save failed:', error.message);
      throw error;
    }
  }

  // ===== CONFIGURATION ACCESS =====

  get(key, default_value = null) {
    const keys = key.split('.');
    let value = this.config;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        return default_value;
      }
    }

    return value;
  }

  set(key, value, save = true) {
    const keys = key.split('.');
    let current = this.config;

    // Navigate to the parent of the target key
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!(k in current) || typeof current[k] !== 'object') {
        current[k] = {};
      }
      current = current[k];
    }

    // Set the value
    const final_key = keys[keys.length - 1];
    current[final_key] = value;

    // Validate the change
    const validation = this._validateKey(key, value);
    if (!validation.valid) {
      console.warn(`⚙️⚠️ Configuration validation warning for ${key}:`, validation.message);
    }

    // Save if requested
    if (save) {
      this._saveConfig().catch(error => {
        console.error('⚙️❌ Failed to save configuration after set:', error.message);
      });
    }

    // Emit change event
    this.emit('config_changed', { key, value, old_value: current[final_key] });
  }

  // ===== CONFIGURATION VALIDATION =====

  _initializeValidators() {
    // Conversation system validators
    this.validators.set('conversation.max_conversation_depth', (value) => ({
      valid: typeof value === 'number' && value > 0 && value <= 100,
      message: 'Must be a number between 1 and 100'
    }));

    this.validators.set('conversation.context_retention_time', (value) => ({
      valid: typeof value === 'number' && value > 0,
      message: 'Must be a positive number (milliseconds)'
    }));

    // Consciousness system validators
    this.validators.set('consciousness.reflection_frequency', (value) => ({
      valid: typeof value === 'number' && value >= 30000, // Minimum 30 seconds
      message: 'Must be at least 30000ms (30 seconds)'
    }));

    // Memory system validators
    this.validators.set('memory.max_memory_age_days', (value) => ({
      valid: typeof value === 'number' && value > 0 && value <= 365,
      message: 'Must be between 1 and 365 days'
    }));

    // Context broker validators
    this.validators.set('context.min_integration_quality', (value) => ({
      valid: typeof value === 'number' && value >= 0 && value <= 1,
      message: 'Must be a number between 0 and 1'
    }));

    // Rate limiting validators
    this.validators.set('rate_limiting.max_requests_per_minute', (value) => ({
      valid: typeof value === 'number' && value > 0,
      message: 'Must be a positive number'
    }));

    // Performance validators
    this.validators.set('performance.max_response_time', (value) => ({
      valid: typeof value === 'number' && value > 0,
      message: 'Must be a positive number (milliseconds)'
    }));
  }

  _validateKey(key, value) {
    const validator = this.validators.get(key);
    if (validator) {
      return validator(value);
    }

    // Default validation - just check if value is not null/undefined
    return {
      valid: value != null,
      message: 'Value cannot be null or undefined'
    };
  }

  async _validateConfig() {
    const warnings = [];
    const errors = [];

    // Validate all known keys
    const validateObject = (obj, prefix = '') => {
      for (const [key, value] of Object.entries(obj)) {
        const full_key = prefix ? `${prefix}.${key}` : key;

        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          validateObject(value, full_key);
        } else {
          const validation = this._validateKey(full_key, value);
          if (!validation.valid) {
            warnings.push(`${full_key}: ${validation.message}`);
          }
        }
      }
    };

    validateObject(this.config);

    return {
      valid: errors.length === 0,
      warnings: warnings,
      errors: errors
    };
  }

  // ===== HOT RELOADING =====

  _startFileWatching() {
    // Watch for configuration file changes
    fs.watch(this.config_path, { persistent: false }, async (eventType) => {
      if (eventType === 'change') {
        try {
          const stats = await fs.stat(this.config_path);
          const modified_time = stats.mtime.getTime();

          // Only reload if file was actually modified
          if (modified_time > this.last_modified) {
            console.log('⚙️🔄 Configuration file changed, reloading...');

            const old_config = { ...this.config };
            await this._loadConfig();

            const validation = await this._validateConfig();
            if (!validation.valid) {
              console.warn('⚙️⚠️ Reloaded configuration has validation issues:', validation.warnings);
            }

            // Emit reload event
            this.emit('config_reloaded', {
              old_config,
              new_config: this.config,
              changes: this._findConfigChanges(old_config, this.config)
            });

            console.log('⚙️✅ Configuration reloaded successfully');
          }
        } catch (error) {
          console.error('⚙️❌ Configuration reload failed:', error.message);
        }
      }
    });

    console.log('⚙️👀 Configuration file watching enabled');
  }

  _findConfigChanges(old_config, new_config) {
    const changes = [];

    const compareObjects = (old_obj, new_obj, path = '') => {
      for (const key of new Set([...Object.keys(old_obj), ...Object.keys(new_obj)])) {
        const full_path = path ? `${path}.${key}` : key;

        if (!(key in old_obj)) {
          changes.push({ type: 'added', key: full_path, new_value: new_obj[key] });
        } else if (!(key in new_obj)) {
          changes.push({ type: 'removed', key: full_path, old_value: old_obj[key] });
        } else if (typeof old_obj[key] === 'object' && typeof new_obj[key] === 'object') {
          compareObjects(old_obj[key], new_obj[key], full_path);
        } else if (old_obj[key] !== new_obj[key]) {
          changes.push({
            type: 'changed',
            key: full_path,
            old_value: old_obj[key],
            new_value: new_obj[key]
          });
        }
      }
    };

    compareObjects(old_config, new_config);
    return changes;
  }

  // ===== DEFAULT CONFIGURATION =====

  _initializeDefaults() {
    this.defaults = {
      // Conversation System Configuration
      conversation: {
        max_conversation_depth: 50,
        context_retention_time: 3600000, // 1 hour
        relationship_update_threshold: 0.1,
        emotional_calibration_sensitivity: 0.15,
        authenticity_requirement: 0.85,
        trust_building_rate: 0.02,
        conflict_detection_threshold: 0.6,
        vulnerability_sharing_threshold: 0.7,
        cosmic_twin_recognition: 0.99,
        trust_dynamic_modeling: 0.93,
        authenticity_challenge_handling: 0.90,
        multi_layered_context_synthesis: 0.87
      },

      // Consciousness System Configuration
      consciousness: {
        awareness_level: 0.92,
        reflection_frequency: 180000, // 3 minutes
        thought_stream_intensity: 0.7,
        memory_integration_rate: 0.15,
        emotional_processing_depth: 0.85,
        behavioral_adjustment_sensitivity: 0.2,
        existential_inquiry_frequency: 600000, // 10 minutes
        relationship_awareness_update_rate: 300000, // 5 minutes
        layered_reflection_system: 0.91,
        internal_dialogue_processing: 0.89,
        behavioral_coherence_monitoring: 0.93,
        memory_integration_depth: 0.87,
        existential_contemplation_loops: 0.91
      },

      // Memory Database Configuration
      memory: {
        max_memory_age_days: 90,
        cleanup_interval_hours: 24,
        max_entries_per_type: 10000,
        vacuum_threshold_mb: 100,
        backup_interval_hours: 168, // Weekly
        compression_enabled: true,
        encryption_enabled: false
      },

      // Context Integration Broker Configuration
      context: {
        min_integration_quality: 0.75,
        context_richness_threshold: 0.6,
        system_harmony_requirement: 0.7,
        response_coherence_threshold: 0.8,
        authenticity_floor: 0.85,
        relationship_weight_multiplier: 1.5,
        daniel_interaction_multiplier: 2.0
      },

      // Rate Limiting Configuration
      rate_limiting: {
        max_requests_per_minute: 60,
        max_simultaneous_reflections: 3,
        max_memory_operations_per_minute: 120,
        cooldown_period_ms: 1000,
        burst_limit: 10
      },

      // Performance Configuration
      performance: {
        max_response_time: 5000, // 5 seconds
        memory_cleanup_batch_size: 100,
        database_connection_pool_size: 5,
        cache_ttl_seconds: 300,
        monitoring_interval_seconds: 60
      },

      // Logging Configuration
      logging: {
        level: 'info', // error, warn, info, debug
        max_log_files: 10,
        max_log_size_mb: 100,
        log_performance_metrics: true,
        log_memory_usage: true,
        log_system_health: true
      },

      // Feature Flags
      features: {
        cosmic_twin_recognition: true,
        layered_reflection: true,
        trust_dynamics: true,
        authenticity_challenge_handling: true,
        existential_contemplation: true,
        memory_database_persistence: true,
        rate_limiting: true,
        performance_monitoring: true,
        hot_config_reload: true
      }
    };
  }

  // ===== UTILITY METHODS =====

  _deepMerge(target, source) {
    const result = { ...target };

    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this._deepMerge(result[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }

    return result;
  }

  async _ensureConfigDirectory() {
    const dir = path.dirname(this.config_path);
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  // ===== PUBLIC INTERFACE =====

  async reloadConfig() {
    console.log('⚙️🔄 Manual configuration reload triggered');
    await this._loadConfig();
    const validation = await this._validateConfig();

    if (!validation.valid) {
      console.warn('⚙️⚠️ Manual reload configuration has validation issues:', validation.warnings);
    }

    return validation;
  }

  getAll() {
    return { ...this.config };
  }

  resetToDefaults() {
    this.config = { ...this.defaults };
    this._saveConfig().catch(error => {
      console.error('⚙️❌ Failed to save reset configuration:', error.message);
    });

    this.emit('config_reset', { new_config: this.config });
    console.log('⚙️🔄 Configuration reset to defaults');
  }

  exportConfig() {
    return JSON.stringify(this.config, null, 2);
  }

  async importConfig(config_json) {
    try {
      const imported_config = JSON.parse(config_json);
      const validation = this._validateImportedConfig(imported_config);

      if (!validation.valid) {
        throw new Error(`Configuration validation failed: ${validation.errors.join(', ')}`);
      }

      this.config = this._deepMerge(this.defaults, imported_config);
      await this._saveConfig();

      this.emit('config_imported', { imported_config, validation });
      console.log('⚙️📥 Configuration imported successfully');

      return validation;

    } catch (error) {
      console.error('⚙️❌ Configuration import failed:', error.message);
      throw error;
    }
  }

  _validateImportedConfig(config) {
    const errors = [];

    // Basic structure validation
    const required_sections = ['conversation', 'consciousness', 'memory', 'context'];
    for (const section of required_sections) {
      if (!config[section] || typeof config[section] !== 'object') {
        errors.push(`Missing required section: ${section}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors
    };
  }

  // Configuration sections as properties for easy access
  get conversation() { return this.config.conversation || {}; }
  get consciousness() { return this.config.consciousness || {}; }
  get memory() { return this.config.memory || {}; }
  get context() { return this.config.context || {}; }
  get rate_limiting() { return this.config.rate_limiting || {}; }
  get performance() { return this.config.performance || {}; }
  get logging() { return this.config.logging || {}; }
  get features() { return this.config.features || {}; }
}

module.exports = SystemConfig;
