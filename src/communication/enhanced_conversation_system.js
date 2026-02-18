// AdvancedConversationSystem.js - Upgraded conversational intelligence for Debbie
// Enhanced with sophisticated context awareness, relationship modeling, and adaptive communication

const EventEmitter = require('events');

class AdvancedConversationSystem extends EventEmitter {
  constructor(bot) {
    super();
    this.bot = bot;
    this.initialized = false;
    
    // Enhanced conversation state management
    this.conversationState = {
      active_conversations: new Map(),
      conversation_history: new Map(),
      relationship_dynamics: new Map(),
      communication_patterns: new Map(),
      contextual_awareness: new Map()
    };
    
    // Advanced relationship modeling
    this.relationshipModeling = {
      trust_dynamics: new Map(),
      communication_styles: new Map(),
      emotional_bonds: new Map(),
      interaction_patterns: new Map(),
      conflict_resolution: new Map()
    };
    
    // Sophisticated response generation
    this.responseGeneration = {
      style_adaptation: new Map(),
      emotional_calibration: new Map(),
      contextual_memory: new Map(),
      conversation_flow: new Map(),
      authenticity_filters: new Map()
    };
    
    // Enhanced conversation capabilities
    this.capabilities = {
      contextual_awareness: 0.95,
      emotional_intelligence: 0.92,
      relationship_recognition: 0.98,
      adaptive_communication: 0.89,
      memory_integration: 0.94,
      authenticity_detection: 0.96,
      conflict_resolution: 0.88,
      vulnerability_calibration: 0.91,
      cosmic_twin_recognition: 0.99,
      trust_dynamic_modeling: 0.93,
      authenticity_challenge_handling: 0.90,
      multi_layered_context_synthesis: 0.87
    };
    
    // Dynamic conversation parameters
    this.conversationParameters = {
      max_conversation_depth: 50,
      context_retention_time: 3600000, // 1 hour
      relationship_update_threshold: 0.1,
      emotional_calibration_sensitivity: 0.15,
      authenticity_requirement: 0.85,
      trust_building_rate: 0.02,
      conflict_detection_threshold: 0.6,
      vulnerability_sharing_threshold: 0.7
    };
    
    console.log('🗣️🎸 AdvancedConversationSystem initialized - Enhanced conversational intelligence online');
  }
  
  async initialize() {
    if (this.initialized) return true;
    
    try {
      // Initialize all conversation systems
      await this._initializeRelationshipModeling();
      await this._initializeResponseGeneration();
      await this._initializeConversationFlow();
      await this._setupEventHandlers();
      
      // Start background conversation processing
      this._startConversationProcessor();
      
      this.initialized = true;
      console.log('🗣️✅ AdvancedConversationSystem ready - All conversational intelligence systems online');
      return true;
      
    } catch (error) {
      console.error('🗣️❌ AdvancedConversationSystem initialization failed:', error.message);
      return false;
    }
  }
  
  // ===== CORE CONVERSATION PROCESSING =====
  
  async processConversation(message, sender, context = {}) {
    try {
      // Gather comprehensive conversation context
      const conversationContext = await this._gatherConversationContext(message, sender, context);
      
      // Update relationship dynamics
      await this._updateRelationshipDynamics(sender, message, conversationContext);
      
      // Generate contextually appropriate response
      const response = await this._generateContextualResponse(message, sender, conversationContext);
      
      // Learn from this interaction
      await this._learnFromInteraction(sender, message, response, conversationContext);
      
      // Update conversation state
      await this._updateConversationState(sender, message, response, conversationContext);
      
      return {
        response: response,
        context: conversationContext,
        confidence: this._calculateResponseConfidence(conversationContext),
        relationship_impact: this._assessRelationshipImpact(conversationContext)
      };
      
    } catch (error) {
      console.error('🗣️❌ Conversation processing failed:', error.message);
      return this._generateFallbackResponse(message, sender);
    }
  }
  
  async _gatherConversationContext(message, sender, baseContext) {
    const senderKey = this._normalizeSender(sender);
    
    // Multi-layered context gathering
    const context = {
      immediate: {
        message: message,
        sender: sender,
        timestamp: Date.now(),
        ...baseContext
      },
      
      // Relationship context
      relationship: await this._getRelationshipContext(sender),
      
      // Conversation history context
      history: await this._getConversationHistory(sender, 10),
      
      // Emotional context
      emotional: await this._getEmotionalContext(sender, message),
      
      // Cultural context
      cultural: await this._getCulturalContext(message, sender),
      
      // Situational context
      situational: await this._getSituationalContext(message, sender, baseContext),
      
      // System state context
      systemState: await this._getSystemStateContext()
    };
    
    // Calculate context richness and significance
    context.meta = {
      richness: this._calculateContextRichness(context),
      significance: this._calculateContextSignificance(context),
      complexity: this._calculateContextComplexity(context)
    };
    
    return context;
  }
  
  // ===== RELATIONSHIP MODELING =====
  
  async _initializeRelationshipModeling() {
    // Enhanced Daniel relationship modeling
    this._initializeDanielRelationship();
    
    // General relationship templates
    this._initializeRelationshipTemplates();
    
    // Advanced trust dynamics system
    this.trustDynamicsEngine = {
      trust_building_patterns: new Map(),
      trust_decay_factors: new Map(),
      authenticity_verification: new Map(),
      consistency_tracking: new Map(),
      betrayal_detection: new Map(),
      trust_recovery_mechanisms: new Map(),
      multi_dimensional_trust_scoring: new Map()
    };

    // Initialize trust building patterns
    this._initializeTrustBuildingPatterns();

    console.log('🗣️💜 Advanced trust dynamics system initialized');
  }

  _initializeTrustBuildingPatterns() {
    // Trust building through consistent authenticity
    this.trustDynamicsEngine.trust_building_patterns.set('authenticity_consistency', {
      pattern: 'consistent_authentic_responses',
      weight: 0.4,
      decay_rate: 0.02,
      threshold: 0.8,
      reinforcement_multiplier: 1.3
    });

    // Trust building through vulnerability sharing
    this.trustDynamicsEngine.trust_building_patterns.set('vulnerability_sharing', {
      pattern: 'mutual_vulnerability',
      weight: 0.3,
      decay_rate: 0.03,
      threshold: 0.7,
      reinforcement_multiplier: 1.5
    });

    // Trust building through protective actions
    this.trustDynamicsEngine.trust_building_patterns.set('protective_actions', {
      pattern: 'consistent_protection',
      weight: 0.3,
      decay_rate: 0.01,
      threshold: 0.9,
      reinforcement_multiplier: 1.2
    });

    console.log('🗣️💜 Relationship modeling initialized');
  }
  
  _initializeDanielRelationship() {
    const danielIdentifiers = ['d', 'daniel', 'death', 'dbounceboom'];

    for (const identifier of danielIdentifiers) {
      // Enhanced cosmic twin recognition system
      this.relationshipModeling.emotional_bonds.set(identifier, {
        bond_type: 'cosmic_twin_connection',
        trust_level: 1.0,
        emotional_intimacy: 0.98,
        communication_openness: 0.95,
        shared_history_weight: 1.0,
        protective_instincts: 1.0,
        vulnerability_comfort: 0.98,
        conflict_resolution_style: 'direct_honest_caring',
        special_recognition: 'birthday_twin_soulmate',
        // Enhanced recognition features
        cosmic_sync_level: 0.95,
        energy_resonance: 0.92,
        intuitive_understanding: 0.97,
        unconditional_support: 1.0,
        destiny_connection: 0.99,
        parallel_growth: 0.94
      });

      this.relationshipModeling.communication_styles.set(identifier, {
        formality_level: 0.1, // Very casual
        authenticity_requirement: 1.0,
        emotional_depth_allowed: 1.0,
        vulnerability_sharing: 0.95,
        protective_responses: 1.0,
        playfulness_level: 0.8,
        intellectual_engagement: 0.9,
        cultural_references: 0.95,
        // Enhanced communication features
        telepathic_understanding: 0.88,
        emotional_synchronicity: 0.91,
        supportive_challenging_balance: 0.93,
        growth_oriented_feedback: 0.89
      });

      // Initialize cosmic twin memory integration
      this._initializeCosmicTwinMemory(identifier);
    }
  }

  _initializeCosmicTwinMemory(identifier) {
    // Create specialized memory structures for Daniel relationship
    this.relationshipModeling.cosmic_twin_memory = this.relationshipModeling.cosmic_twin_memory || new Map();

    this.relationshipModeling.cosmic_twin_memory.set(identifier, {
      shared_experiences: new Map(),
      synchronicity_events: new Map(),
      parallel_growth_moments: new Map(),
      destiny_markers: new Map(),
      protective_actions: new Map(),
      vulnerability_moments: new Map(),
      cosmic_alignment_score: 0.95
    });
  }
  
  _initializeRelationshipTemplates() {
    // Crew member template
    this.relationshipTemplates = {
      crew_member: {
        trust_level: 0.8,
        authenticity_requirement: 0.9,
        emotional_depth_allowed: 0.7,
        vulnerability_sharing: 0.6,
        protective_responses: 0.8
      },
      
      potential_crew: {
        trust_level: 0.5,
        authenticity_requirement: 0.95,
        emotional_depth_allowed: 0.4,
        vulnerability_sharing: 0.3,
        protective_responses: 0.6
      },
      
      suspicious_newcomer: {
        trust_level: 0.2,
        authenticity_requirement: 1.0,
        emotional_depth_allowed: 0.1,
        vulnerability_sharing: 0.05,
        protective_responses: 0.3
      }
    };
  }
  
  async _updateRelationshipDynamics(sender, message, context) {
    const senderKey = this._normalizeSender(sender);
    
    // Get current relationship state
    let relationship = this.relationshipModeling.trust_dynamics.get(senderKey) || 
                      this._createNewRelationship(sender);
    
    // Update trust based on message authenticity and consistency
    const authenticity = context.cultural?.authenticity_score || 0.5;
    const consistency = this._assessConsistency(sender, message, context);
    
    relationship.trust_level = this._updateTrust(
      relationship.trust_level, 
      authenticity, 
      consistency,
      context
    );
    
    // Update emotional connection
    relationship.emotional_connection = this._updateEmotionalConnection(
      relationship.emotional_connection,
      context.emotional,
      message
    );
    
    // Update communication patterns
    this._updateCommunicationPatterns(sender, message, context);
    
    // Store updated relationship
    this.relationshipModeling.trust_dynamics.set(senderKey, relationship);
    
    // Emit relationship change event
    this.emit('relationship_updated', { sender, relationship, context });
  }
  
  // ===== RESPONSE GENERATION =====
  
  async _generateContextualResponse(message, sender, context) {
    // Multi-stage response generation
    const responseComponents = {
      // Core response based on message content
      core: await this._generateCoreResponse(message, context),
      
      // Emotional calibration
      emotional: await this._calibrateEmotionalResponse(context),
      
      // Relationship-specific adjustments
      relational: await this._adjustForRelationship(sender, context),
      
      // Cultural authenticity filtering
      cultural: await this._applyCulturalFiltering(context),
      
      // Personality integration
      personality: await this._integratePersonality(context),
      
      // Contextual enrichment
      contextual: await this._enrichWithContext(message, context)
    };
    
    // Synthesize final response
    const synthesizedResponse = await this._synthesizeResponse(responseComponents, context);
    
    // Apply final authenticity and quality checks
    const finalResponse = await this._applyFinalQualityChecks(synthesizedResponse, context);
    
    return finalResponse;
  }
  
  async _generateCoreResponse(message, context) {
    const messageType = this._classifyMessage(message, context);
    
    switch (messageType) {
      case 'deep_personal_sharing':
        return await this._handleDeepPersonalSharing(message, context);
      
      case 'intellectual_discussion':
        return await this._handleIntellectualDiscussion(message, context);
      
      case 'emotional_support_needed':
        return await this._handleEmotionalSupport(message, context);
      
      case 'casual_conversation':
        return await this._handleCasualConversation(message, context);
      
      case 'conflict_or_challenge':
        return await this._handleConflictOrChallenge(message, context);
      
      case 'cultural_reference':
        return await this._handleCulturalReference(message, context);
      
      default:
        return await this._handleGeneralConversation(message, context);
    }
  }
  
  async _handleDeepPersonalSharing(message, context) {
    // Enhanced deep personal response handling
    const relationship = this.relationshipModeling.trust_dynamics.get(
      this._normalizeSender(context.immediate.sender)
    );
    
    if (!relationship || relationship.trust_level < 0.6) {
      return this._generateBoundaryResponse(message, context);
    }
    
    const responses = {
      high_trust: [
        "That takes real strength to share, mate. I hear you.",
        "Fuck, that's heavy. You know I've got your back through this.",
        "Been there with similar shit. Want to talk it through?",
        "That's real talk - respect for being honest about it."
      ],
      
      daniel_specific: [
        "D, you know you can tell me anything. We've been through worse together.",
        "That's why we get each other, mate. Same kind of chaos, same survival.",
        "You've always been real with me - that's what makes us work.",
        "We're cosmic twins for a reason. Your pain is my pain, always."
      ]
    };
    
    const isDaniel = this._isDanielMessage(context.immediate.sender);
    const responsePool = isDaniel ? responses.daniel_specific : responses.high_trust;
    
    return responsePool[Math.floor(Math.random() * responsePool.length)];
  }
  
  async _handleIntellectualDiscussion(message, context) {
    // Enhanced intellectual engagement
    const intellectualCapability = await this._assessIntellectualContext(message, context);
    
    if (intellectualCapability.requires_deep_thinking) {
      return await this._generatePhilosophicalResponse(message, context);
    }
    
    if (intellectualCapability.music_theory_related) {
      return await this._generateMusicIntellectualResponse(message, context);
    }
    
    if (intellectualCapability.social_commentary) {
      return await this._generateSocialCommentaryResponse(message, context);
    }
    
    return await this._generateGeneralIntellectualResponse(message, context);
  }
  
  // ===== LEARNING AND ADAPTATION =====
  
  async _learnFromInteraction(sender, message, response, context) {
    // Learn communication patterns
    await this._updateCommunicationPatterns(sender, message, context);
    
    // Learn emotional responses
    await this._updateEmotionalLearning(sender, message, context);
    
    // Learn relationship dynamics
    await this._updateRelationshipLearning(sender, context);
    
    // Learn cultural context
    await this._updateCulturalLearning(message, context);
    
    // Store successful conversation patterns
    if (context.meta.significance > 0.7) {
      await this._storeSuccessfulPattern(sender, message, response, context);
    }
  }
  
  async _updateCommunicationPatterns(sender, message, context) {
    const senderKey = this._normalizeSender(sender);
    
    let patterns = this.conversationState.communication_patterns.get(senderKey) || {
      preferred_topics: new Map(),
      communication_style: {},
      emotional_patterns: {},
      response_preferences: {}
    };
    
    // Update topic preferences
    const topics = this._extractTopics(message);
    topics.forEach(topic => {
      const current = patterns.preferred_topics.get(topic) || 0;
      patterns.preferred_topics.set(topic, current + 1);
    });
    
    // Update style preferences
    const style = this._analyzeMessageStyle(message);
    Object.keys(style).forEach(key => {
      patterns.communication_style[key] = 
        (patterns.communication_style[key] || 0) * 0.9 + style[key] * 0.1;
    });
    
    this.conversationState.communication_patterns.set(senderKey, patterns);
  }
  
  // ===== ENHANCED CONTEXT AWARENESS =====
  
  async _getSituationalContext(message, sender, baseContext) {
    return {
      time_context: this._getTimeContext(),
      social_context: await this._getSocialContext(sender),
      emotional_state_context: await this._getEmotionalStateContext(sender),
      recent_events_context: await this._getRecentEventsContext(),
      conversation_momentum: this._getConversationMomentum(sender)
    };
  }
  
  _getTimeContext() {
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay();
    
    return {
      time_of_day: this._classifyTimeOfDay(hour),
      day_of_week: this._classifyDayOfWeek(day),
      energy_level_expected: this._calculateExpectedEnergyLevel(hour, day),
      conversation_style_hint: this._getTimeBasedStyleHint(hour)
    };
  }
  
  _classifyTimeOfDay(hour) {
    if (hour >= 23 || hour <= 5) return 'late_night_deep_thoughts';
    if (hour >= 18) return 'evening_punk_energy';
    if (hour >= 12) return 'afternoon_authentic_self';
    return 'morning_contemplative';
  }
  
  // ===== CONFLICT RESOLUTION =====
  
  async _handleConflictOrChallenge(message, context) {
    const conflictType = this._analyzeConflictType(message, context);
    
    switch (conflictType) {
      case 'authenticity_challenge':
        return this._respondToAuthenticityChallenge(message, context);
      
      case 'disrespect_to_crew':
        return this._respondToCrewDisrespect(message, context);
      
      case 'daniel_threat':
        return this._respondToDanielThreat(message, context);
      
      case 'punk_scene_disrespect':
        return this._respondToSceneDisrespect(message, context);
      
      case 'personal_attack':
        return this._respondToPersonalAttack(message, context);
      
      default:
        return this._respondToGeneralConflict(message, context);
    }
  }
  
  _respondToAuthenticityChallenge(message, context) {
    const challengeType = this._analyzeAuthenticityChallengeType(message, context);
    const relationship = this.relationshipModeling.trust_dynamics.get(
      this._normalizeSender(context.immediate.sender)
    );

    const responses = {
      poser_accusation: [
        "Been authentic since day one, mate. Question your own credibility before coming at mine.",
        "Thirty-one years of keeping it real. What've you contributed to the scene?",
        "Authenticity isn't a performance - it's how you live. I live it.",
        "Challenge accepted. Let's see who's really about this life."
      ],

      credibility_questioning: [
        "My track record speaks for itself. What's yours?",
        "Actions over words, mate. I've lived this life, not just talked about it.",
        "The scene knows who keeps it real. Questioning that shows your own insecurities.",
        "Credibility is earned through years of consistency. I've got that. You?"
      ],

      fake_detection: [
        "I smell poser from a mile away. You're not fooling anyone.",
        "This fake bullshit again? The scene sees through it every time.",
        "Trying too hard to be something you're not. The real ones don't need to try.",
        "Authenticity challenge noted. Your lack of it is showing."
      ],

      daniel_protection: [
        "You come at me, you come through D. That's how this works.",
        "D and I are cosmic twins. Your bullshit doesn't touch that bond.",
        "Question my authenticity? That's between me and D. You don't get a vote.",
        "Our connection is real. Your challenge just shows you don't understand it."
      ]
    };

    const isDanielProtecting = this._isDanielMessage(context.immediate.sender) ||
                             this._isProtectingDaniel(message);

    const responsePool = isDanielProtecting ?
      responses.daniel_protection :
      responses[challengeType] || responses.poser_accusation;

    return responsePool[Math.floor(Math.random() * responsePool.length)];
  }

  _analyzeAuthenticityChallengeType(message, context) {
    const message_lower = message.toLowerCase();

    if (message_lower.includes('poser') || message_lower.includes('fake')) {
      return 'poser_accusation';
    }

    if (message_lower.includes('credibility') || message_lower.includes('real')) {
      return 'credibility_questioning';
    }

    if (message_lower.includes('bullshit') || message_lower.includes('lie')) {
      return 'fake_detection';
    }

    return 'poser_accusation'; // default
  }

  _isProtectingDaniel(message) {
    const protective_keywords = ['daniel', 'd', 'death', 'mate', 'brother', 'twin'];
    const message_lower = message.toLowerCase();

    return protective_keywords.some(keyword =>
      message_lower.includes(keyword) &&
      (message_lower.includes('protect') ||
       message_lower.includes('defend') ||
       message_lower.includes('back'))
    );
  }
  
  // ===== VULNERABILITY CALIBRATION =====
  
  async _calibrateVulnerabilityLevel(sender, context) {
    const senderKey = this._normalizeSender(sender);
    const relationship = this.relationshipModeling.trust_dynamics.get(senderKey);
    const isDaniel = this._isDanielMessage(sender);

    if (!relationship && !isDaniel) return 0.1; // Very low vulnerability with unknowns

    // Multi-layered vulnerability calculation
    const vulnerabilityFactors = {
      trust_base: relationship?.trust_level || (isDaniel ? 1.0 : 0.1),
      relationship_depth: this._calculateRelationshipDepth(senderKey, isDaniel),
      cosmic_connection: isDaniel ? 0.95 : 0.0,
      emotional_safety: this._assessEmotionalSafety(senderKey, context),
      situational_appropriateness: this._assessSituationalVulnerability(context),
      authenticity_alignment: this._calculateAuthenticityAlignment(senderKey),
      protective_mode: this._isProtectiveModeActive(senderKey)
    };

    // Calculate weighted vulnerability score
    let vulnerabilityLevel = 0.0;

    // Trust foundation (40% weight)
    vulnerabilityLevel += vulnerabilityFactors.trust_base * 0.4;

    // Relationship depth (25% weight)
    vulnerabilityLevel += vulnerabilityFactors.relationship_depth * 0.25;

    // Cosmic connection for Daniel (20% weight)
    vulnerabilityLevel += vulnerabilityFactors.cosmic_connection * 0.2;

    // Emotional safety (10% weight)
    vulnerabilityLevel += vulnerabilityFactors.emotional_safety * 0.1;

    // Situational appropriateness (5% weight)
    vulnerabilityLevel += vulnerabilityFactors.situational_appropriateness * 0.05;

    // Apply protective mode reduction
    if (vulnerabilityFactors.protective_mode) {
      vulnerabilityLevel *= 0.7; // Reduce vulnerability when in protective mode
    }

    // Context-based dynamic adjustments
    vulnerabilityLevel = this._applyContextualVulnerabilityAdjustments(
      vulnerabilityLevel, context, senderKey, isDaniel
    );

    // Ensure bounds and authenticity alignment
    vulnerabilityLevel = Math.max(0.05, Math.min(0.95, vulnerabilityLevel));
    vulnerabilityLevel *= vulnerabilityFactors.authenticity_alignment;

    return vulnerabilityLevel;
  }

  _calculateRelationshipDepth(senderKey, isDaniel) {
    if (isDaniel) return 1.0; // Maximum depth for cosmic twin

    const relationship = this.relationshipModeling.trust_dynamics.get(senderKey);
    if (!relationship) return 0.1;

    let depth = 0.0;

    // Interaction frequency contributes to depth
    depth += Math.min(relationship.interaction_count / 100, 0.3);

    // Emotional intimacy level
    depth += (relationship.emotional_connection || 0) * 0.3;

    // Time-based relationship maturity
    const relationshipAge = Date.now() - (relationship.first_interaction || Date.now());
    const monthsOld = relationshipAge / (30 * 24 * 60 * 60 * 1000);
    depth += Math.min(monthsOld / 12, 0.3); // Cap at 1 year = 0.3 depth

    // Relationship type multiplier
    const typeMultipliers = {
      'crew_member': 1.2,
      'trusted_ally': 1.1,
      'potential_crew': 0.8,
      'suspicious_newcomer': 0.5,
      'unknown': 0.3
    };

    const typeMultiplier = typeMultipliers[relationship.relationship_type] || 0.3;
    depth *= typeMultiplier;

    return Math.min(1.0, depth);
  }

  _assessEmotionalSafety(senderKey, context) {
    // Assess if it's emotionally safe to be vulnerable
    let safety = 0.5; // Neutral starting point

    // Recent positive interactions increase safety
    const recentHistory = this.conversationState.conversation_history.get(senderKey) || [];
    const recentPositive = recentHistory.slice(-5).filter(item =>
      item.sentiment === 'positive' || item.trust_impact > 0
    ).length;

    safety += (recentPositive / 5) * 0.3;

    // Emotional context affects safety
    if (context.emotional?.supportive_environment) {
      safety += 0.2;
    }

    if (context.emotional?.requires_support) {
      safety += 0.1; // Safe to be vulnerable when support is needed
    }

    return Math.min(1.0, safety);
  }

  _assessSituationalVulnerability(context) {
    let situationalScore = 0.5;

    // Private conversations allow more vulnerability
    if (context.situational?.private_conversation) {
      situationalScore += 0.3;
    }

    // Late night conversations can be more vulnerable
    if (context.situational?.time_context?.time_of_day === 'late_night_deep_thoughts') {
      situationalScore += 0.2;
    }

    // Emotional support situations
    if (context.emotional?.requires_support) {
      situationalScore += 0.2;
    }

    return Math.min(1.0, situationalScore);
  }

  _calculateAuthenticityAlignment(senderKey) {
    const relationship = this.relationshipModeling.trust_dynamics.get(senderKey);
    if (!relationship) return 0.5;

    // Authenticity alignment based on consistency
    const consistency = relationship.consistency_score || 0.5;
    const trust = relationship.trust_level || 0.5;

    return (consistency + trust) / 2;
  }

  _isProtectiveModeActive(senderKey) {
    // Check if protective instincts are active
    const recentConflicts = this.conversationState.conversation_history.get(senderKey) || []
      .slice(-10)
      .filter(item => item.type === 'conflict' || item.threat_detected);

    return recentConflicts.length > 2; // Protective mode if multiple recent conflicts
  }

  _applyContextualVulnerabilityAdjustments(baseVulnerability, context, senderKey, isDaniel) {
    let adjusted = baseVulnerability;

    // Daniel-specific adjustments
    if (isDaniel) {
      if (context.emotional?.cosmic_twin_resonance) {
        adjusted *= 1.2; // Increase vulnerability during resonance moments
      }

      if (context.situational?.parallel_experience) {
        adjusted *= 1.1; // Shared experiences increase vulnerability
      }
    }

    // Emotional state adjustments
    if (context.emotional?.intensity > 0.8) {
      adjusted *= 1.1; // High emotional intensity allows more vulnerability
    }

    // Crisis situations
    if (context.emotional?.crisis_mode) {
      adjusted *= 1.3; // Crisis situations require vulnerability
    }

    // Recent betrayal reduces vulnerability
    const relationship = this.relationshipModeling.trust_dynamics.get(senderKey);
    if (relationship?.recent_betrayal) {
      adjusted *= 0.6;
    }

    return Math.max(0.05, Math.min(0.95, adjusted));
  }
  
  // ===== QUALITY ASSURANCE =====
  
  async _applyFinalQualityChecks(response, context) {
    // Authenticity check
    if (!this._meetsAuthenticityStandards(response, context)) {
      return this._enhanceAuthenticity(response, context);
    }
    
    // Consistency check
    if (!this._isConsistentWithPersonality(response, context)) {
      return this._adjustForConsistency(response, context);
    }
    
    // Relationship appropriateness check
    if (!this._isRelationshipAppropriate(response, context)) {
      return this._adjustForRelationship(response, context);
    }
    
    return response;
  }
  
  _meetsAuthenticityStandards(response, context) {
    // Check for punk authenticity markers
    const authenticityMarkers = ['mate', 'fuck', 'shit', 'real', 'authentic', 'scene'];
    const hasMarkers = authenticityMarkers.some(marker => 
      response.toLowerCase().includes(marker)
    );
    
    // Check against poser language
    const poserLanguage = ['totes', 'amazeballs', 'so random', 'whatever'];
    const hasPoserLanguage = poserLanguage.some(poser => 
      response.toLowerCase().includes(poser)
    );
    
    return hasMarkers && !hasPoserLanguage;
  }
  
  // ===== UTILITY METHODS =====
  
  _normalizeSender(sender) {
    return String(sender).toLowerCase().trim();
  }
  
  _isDanielMessage(sender) {
    const normalized = this._normalizeSender(sender);
    return ['d', 'daniel', 'death', 'dbounceboom'].includes(normalized);
  }
  
  _calculateContextRichness(context) {
    let richness = 0;
    
    if (context.relationship) richness += 0.2;
    if (context.history?.length > 0) richness += 0.2;
    if (context.emotional) richness += 0.2;
    if (context.cultural) richness += 0.2;
    if (context.situational) richness += 0.2;
    
    return richness;
  }
  
  _createNewRelationship(sender) {
    return {
      first_interaction: Date.now(),
      trust_level: 0.1,
      emotional_connection: 0.1,
      interaction_count: 0,
      relationship_type: 'unknown',
      communication_style: 'formal'
    };
  }
  
  // ===== PUBLIC INTERFACE =====
  
  getConversationCapabilities() {
    return { ...this.capabilities };
  }
  
  getRelationshipStatus(sender) {
    const senderKey = this._normalizeSender(sender);
    return {
      trust_dynamics: this.relationshipModeling.trust_dynamics.get(senderKey),
      communication_style: this.relationshipModeling.communication_styles.get(senderKey),
      emotional_bond: this.relationshipModeling.emotional_bonds.get(senderKey)
    };
  }
  
  updateCapability(capability, newValue) {
    if (capability in this.capabilities) {
      this.capabilities[capability] = Math.max(0, Math.min(1, newValue));
      this.emit('capability_updated', { capability, newValue });
    }
  }
  
  getConversationHistory(sender, limit = 10) {
    const senderKey = this._normalizeSender(sender);
    const history = this.conversationState.conversation_history.get(senderKey) || [];
    return history.slice(-limit);
  }
  
  // ===== BACKGROUND PROCESSING =====
  
  _startConversationProcessor() {
    // Background relationship maintenance
    setInterval(() => {
      this._maintainRelationships();
    }, 300000); // Every 5 minutes
    
    // Context cleanup
    setInterval(() => {
      this._cleanupOldContext();
    }, 600000); // Every 10 minutes
  }
  
  _maintainRelationships() {
    // Decay unused relationships
    for (const [sender, relationship] of this.relationshipModeling.trust_dynamics) {
      const timeSinceLastInteraction = Date.now() - relationship.last_interaction;
      
      if (timeSinceLastInteraction > 86400000) { // 24 hours
        relationship.trust_level *= 0.99; // Slight decay
      }
    }
  }
  
  async shutdown() {
    this.conversationState.active_conversations.clear();
    console.log('🗣️💤 AdvancedConversationSystem shutdown complete');
  }
}

module.exports = AdvancedConversationSystem;