// GenericAI_MemoryNetwork.js - Configurable Memory Network for Any Bot
// Handles user relationships, conversation context, and adaptive learning

class GenericAIMemoryNetwork {
  constructor(bot, config = {}) {
    this.bot = bot;
    this.initialized = false;
    
    // Configurable memory settings
    this.config = {
      // Memory retention settings
      shortTermMemoryWindow: config.shortTermMemoryWindow || 30 * 60 * 1000, // 30 minutes
      longTermMemoryThreshold: config.longTermMemoryThreshold || 5, // 5 interactions to become long-term
      maxMemoriesPerUser: config.maxMemoriesPerUser || 1000,
      memoryConsolidationInterval: config.memoryConsolidationInterval || 60 * 60 * 1000, // 1 hour
      
      // Relationship tracking
      enableRelationshipTracking: config.enableRelationshipTracking !== false,
      relationshipDecayRate: config.relationshipDecayRate || 0.1, // Per day
      maxRelationshipLevel: config.maxRelationshipLevel || 10.0,
      
      // Learning settings
      enableAdaptiveLearning: config.enableAdaptiveLearning !== false,
      learningRate: config.learningRate || 0.1,
      personalityAdaptation: config.personalityAdaptation || false,
      
      // Context awareness
      contextWindowSize: config.contextWindowSize || 20, // Number of messages to consider
      topicTrackingEnabled: config.topicTrackingEnabled !== false,
      emotionalMemoryEnabled: config.emotionalMemoryEnabled !== false,
      
      // Bot personality settings (to be configured per bot)
      botPersonality: {
        primaryTraits: config.primaryTraits || ['helpful', 'friendly', 'knowledgeable'],
        interactionStyle: config.interactionStyle || 'adaptive',
        specializedDomains: config.specializedDomains || [],
        responsePatterns: config.responsePatterns || {}
      },
      
      ...config
    };
    
    // Core memory structures
    this.userProfiles = new Map();           // username -> comprehensive user profile
    this.conversationMemories = new Map();   // conversation_id -> conversation data
    this.topicKnowledge = new Map();         // topic -> knowledge and associations
    this.interactionPatterns = new Map();    // pattern_id -> pattern data
    this.relationshipGraph = new Map();      // user -> relationship connections
    
    // Short-term memory (recent context)
    this.shortTermMemory = [];
    this.activeConversations = new Map();
    this.recentInteractions = new Map();
    
    // Learning and adaptation
    this.learnedPatterns = new Map();
    this.adaptationHistory = [];
    this.personalityDrift = {
      traits: { ...this.config.botPersonality.primaryTraits },
      adaptations: [],
      lastUpdate: Date.now()
    };
    
    // Memory indexing for fast retrieval
    this.memoryIndices = {
      userInteractions: new Map(),    // user -> sorted interaction list
      topicMentions: new Map(),       // topic -> users who mentioned it
      timeBasedIndex: new Map(),      // time_bucket -> memories
      relationshipLevels: new Map()   // relationship_level -> users
    };
    
    // Memory consolidation system
    this.consolidationQueue = [];
    this.lastConsolidation = Date.now();
    
    console.log('🧠 Generic AI Memory Network initialized');
    console.log(`💭 Configuration: ${this.config.enableRelationshipTracking ? 'Relationships' : 'No relationships'}, ${this.config.enableAdaptiveLearning ? 'Learning' : 'Static'}`);
  }
  
  async initialize() {
    if (this.initialized) return true;
    
    try {
      console.log('🧠 Initializing memory network systems...');
      
      // Initialize memory structures
      await this.initializeMemoryStructures();
      
      // Load existing memories if available
      await this.loadExistingMemories();
      
      // Set up memory consolidation
      this.startMemoryConsolidation();
      
      // Initialize learning systems
      if (this.config.enableAdaptiveLearning) {
        await this.initializeLearning();
      }
      
      this.initialized = true;
      console.log('✅ Memory network fully initialized');
      return true;
      
    } catch (error) {
      console.error('❌ Memory network initialization failed:', error.message);
      return false;
    }
  }
  
  async initializeMemoryStructures() {
    console.log('🏗️ Setting up memory architecture...');
    
    // Clear and initialize core structures
    this.userProfiles.clear();
    this.conversationMemories.clear();
    this.topicKnowledge.clear();
    this.interactionPatterns.clear();
    
    // Initialize indices
    for (const [indexName, indexMap] of Object.entries(this.memoryIndices)) {
      indexMap.clear();
    }
    
    console.log('🏗️ Memory architecture ready');
  }
  
  async loadExistingMemories() {
    // If memory manager is available, load existing data
    if (this.bot.memoryManager && typeof this.bot.memoryManager.getUserProfiles === 'function') {
      try {
        const existingProfiles = await this.bot.memoryManager.getUserProfiles();
        for (const [username, profile] of existingProfiles) {
          this.userProfiles.set(username, this.upgradeUserProfile(profile));
        }
        console.log(`📚 Loaded ${this.userProfiles.size} existing user profiles`);
      } catch (error) {
        console.log('📚 No existing memories found, starting fresh');
      }
    }
  }
  
  async initializeLearning() {
    console.log('🎓 Initializing adaptive learning systems...');
    
    // Set up pattern recognition
    this.patternRecognizer = new MemoryPatternRecognizer(this.config);
    
    // Set up personality adaptation if enabled
    if (this.config.personalityAdaptation) {
      this.personalityAdapter = new PersonalityAdapter(this.config.botPersonality);
    }
    
    console.log('🎓 Learning systems active');
  }
  
  // ===== CORE MEMORY OPERATIONS =====
  
  /**
   * Store a new interaction in memory
   */
  async storeInteraction(message, username, nluAnalysis = null, botResponse = null) {
    try {
      const interactionId = this.generateInteractionId();
      const timestamp = Date.now();
      
      // Create interaction record
      const interaction = {
        id: interactionId,
        timestamp: timestamp,
        user: username,
        message: message,
        botResponse: botResponse,
        nluAnalysis: nluAnalysis,
        context: this.captureCurrentContext(username),
        topics: this.extractTopics(message, nluAnalysis),
        emotions: this.extractEmotions(message, nluAnalysis),
        significance: this.calculateSignificance(message, username, nluAnalysis),
        memoryType: 'interaction'
      };
      
      // Store in short-term memory
      this.shortTermMemory.push(interaction);
      this.trimShortTermMemory();
      
      // Update user profile
      await this.updateUserProfile(username, interaction);
      
      // Update topic knowledge
      this.updateTopicKnowledge(interaction.topics, username, interaction);
      
      // Update indices
      this.updateMemoryIndices(interaction);
      
      // Check if this should become long-term memory
      if (interaction.significance > 0.7 || this.shouldPromoteToLongTerm(interaction)) {
        await this.promoteToLongTermMemory(interaction);
      }
      
      // Trigger learning if enabled
      if (this.config.enableAdaptiveLearning) {
        this.triggerLearning(interaction);
      }
      
      console.log(`🧠 Stored interaction: ${username} - significance: ${interaction.significance.toFixed(2)}`);
      return interaction;
      
    } catch (error) {
      console.error('❌ Failed to store interaction:', error.message);
      return null;
    }
  }
  
  /**
   * Retrieve user profile with full context
   */
  async getUserProfile(username) {
    const userKey = username.toLowerCase();
    let profile = this.userProfiles.get(userKey);
    
    if (!profile) {
      profile = this.createNewUserProfile(username);
      this.userProfiles.set(userKey, profile);
    }
    
    // Update with recent context
    profile.recentContext = this.getRecentUserContext(username);
    profile.currentRelationship = this.calculateCurrentRelationship(username);
    profile.topicInterests = this.getUserTopicInterests(username);
    
    return {
      profile: profile,
      recentInteractions: this.getRecentInteractions(username, 10),
      conversationHistory: this.getUserConversationHistory(username),
      relationshipHistory: this.getRelationshipHistory(username),
      learningInsights: this.getUserLearningInsights(username)
    };
  }
  
  /**
   * Retrieve conversation context
   */
  getConversationContext(contextSize = null) {
    const size = contextSize || this.config.contextWindowSize;
    return {
      recentMessages: this.shortTermMemory.slice(-size),
      activeTopics: this.getActiveTopics(),
      currentMood: this.getCurrentConversationMood(),
      participants: this.getCurrentParticipants(),
      conversationFlow: this.analyzeConversationFlow()
    };
  }
  
  /**
   * Search memories by criteria
   */
  async searchMemories(criteria) {
    const results = {
      exactMatches: [],
      topicMatches: [],
      userMatches: [],
      timeMatches: [],
      similarityMatches: []
    };
    
    // Search user profiles
    if (criteria.user) {
      const profile = await this.getUserProfile(criteria.user);
      results.userMatches.push(profile);
    }
    
    // Search by topics
    if (criteria.topics && criteria.topics.length > 0) {
      for (const topic of criteria.topics) {
        const topicMemories = this.topicKnowledge.get(topic.toLowerCase());
        if (topicMemories) {
          results.topicMatches.push(...topicMemories.relatedInteractions);
        }
      }
    }
    
    // Search by time range
    if (criteria.timeRange) {
      const timeMatches = this.searchByTimeRange(criteria.timeRange);
      results.timeMatches.push(...timeMatches);
    }
    
    // Search by content similarity
    if (criteria.content) {
      const similarMatches = this.searchBySimilarity(criteria.content);
      results.similarityMatches.push(...similarMatches);
    }
    
    // Combine and rank results
    return this.rankSearchResults(results, criteria);
  }
  
  // ===== USER PROFILE MANAGEMENT =====
  
  createNewUserProfile(username) {
    return {
      username: username,
      createdAt: Date.now(),
      lastSeen: Date.now(),
      
      // Interaction tracking
      totalInteractions: 0,
      interactionHistory: [],
      conversationPatterns: {},
      
      // Relationship data
      relationship: {
        level: this.config.enableRelationshipTracking ? 1.0 : null,
        type: 'new_user',
        trust: 0.5,
        familiarity: 0.0,
        positiveInteractions: 0,
        negativeInteractions: 0,
        lastPositiveInteraction: null,
        lastNegativeInteraction: null
      },
      
      // Interests and preferences
      interests: {
        topics: new Map(),
        preferences: new Map(),
        dislikes: new Map(),
        patterns: []
      },
      
      // Communication style
      communicationStyle: {
        averageMessageLength: 0,
        vocabulary: new Set(),
        emotionalTone: 'neutral',
        formalityLevel: 0.5,
        responsivenessPattern: [],
        timeOfDayPreferences: {}
      },
      
      // Learning and adaptation
      learningProfile: {
        learnedPreferences: [],
        adaptationHistory: [],
        personalityFit: 0.5,
        responseQuality: [],
        feedbackReceived: []
      },
      
      // Context and memory
      personalContext: {
        mentionedTopics: [],
        sharedExperiences: [],
        personalDetails: {},
        conversationStyle: 'adaptive'
      },
      
      // Metadata
      metadata: {
        profileVersion: '1.0',
        lastUpdated: Date.now(),
        source: 'generic_ai_memory_network'
      }
    };
  }
  
  async updateUserProfile(username, interaction) {
    const userKey = username.toLowerCase();
    let profile = this.userProfiles.get(userKey);
    
    if (!profile) {
      profile = this.createNewUserProfile(username);
    }
    
    // Update basic metrics
    profile.totalInteractions++;
    profile.lastSeen = interaction.timestamp;
    
    // Add to interaction history
    profile.interactionHistory.push({
      id: interaction.id,
      timestamp: interaction.timestamp,
      significance: interaction.significance,
      topics: interaction.topics,
      emotions: interaction.emotions,
      summary: this.summarizeInteraction(interaction)
    });
    
    // Trim interaction history
    if (profile.interactionHistory.length > this.config.maxMemoriesPerUser) {
      profile.interactionHistory = profile.interactionHistory.slice(-this.config.maxMemoriesPerUser);
    }
    
    // Update relationship if enabled
    if (this.config.enableRelationshipTracking) {
      this.updateRelationship(profile, interaction);
    }
    
    // Update interests and topics
    this.updateUserInterests(profile, interaction);
    
    // Update communication style
    this.updateCommunicationStyle(profile, interaction);
    
    // Update learning profile
    if (this.config.enableAdaptiveLearning) {
      this.updateLearningProfile(profile, interaction);
    }
    
    profile.metadata.lastUpdated = Date.now();
    this.userProfiles.set(userKey, profile);
    
    return profile;
  }
  
  updateRelationship(profile, interaction) {
    // Calculate relationship change based on interaction
    let relationshipDelta = 0;
    
    // Positive indicators
    if (interaction.emotions.includes('positive') || interaction.emotions.includes('grateful')) {
      relationshipDelta += 0.1;
      profile.relationship.positiveInteractions++;
      profile.relationship.lastPositiveInteraction = interaction.timestamp;
    }
    
    // Negative indicators
    if (interaction.emotions.includes('negative') || interaction.emotions.includes('frustrated')) {
      relationshipDelta -= 0.05;
      profile.relationship.negativeInteractions++;
      profile.relationship.lastNegativeInteraction = interaction.timestamp;
    }
    
    // Frequency bonus (regular interaction builds familiarity)
    const timeSinceLastInteraction = interaction.timestamp - profile.lastSeen;
    if (timeSinceLastInteraction < 24 * 60 * 60 * 1000) { // Within 24 hours
      relationshipDelta += 0.02;
      profile.relationship.familiarity += 0.01;
    }
    
    // Apply relationship change
    profile.relationship.level = Math.min(
      this.config.maxRelationshipLevel,
      Math.max(0.1, profile.relationship.level + relationshipDelta)
    );
    
    // Update relationship type based on level and patterns
    this.updateRelationshipType(profile);
    
    // Update trust based on consistency
    this.updateTrust(profile, interaction);
  }
  
  updateRelationshipType(profile) {
    const level = profile.relationship.level;
    const interactions = profile.totalInteractions;
    const positiveRatio = profile.relationship.positiveInteractions / Math.max(1, profile.totalInteractions);
    
    if (level > 8 && positiveRatio > 0.8) {
      profile.relationship.type = 'trusted_friend';
    } else if (level > 6 && interactions > 20) {
      profile.relationship.type = 'familiar_user';
    } else if (level > 4 && interactions > 10) {
      profile.relationship.type = 'regular_user';
    } else if (level > 2) {
      profile.relationship.type = 'known_user';
    } else {
      profile.relationship.type = 'new_user';
    }
  }
  
  updateTrust(profile, interaction) {
    // Trust is built through consistent, positive interactions
    const trustChange = interaction.significance * 0.05;
    
    if (interaction.emotions.includes('positive')) {
      profile.relationship.trust = Math.min(1.0, profile.relationship.trust + trustChange);
    } else if (interaction.emotions.includes('negative')) {
      profile.relationship.trust = Math.max(0.0, profile.relationship.trust - trustChange * 0.5);
    }
  }
  
  updateUserInterests(profile, interaction) {
    // Update topic interests
    for (const topic of interaction.topics) {
      const topicKey = topic.toLowerCase();
      const currentInterest = profile.interests.topics.get(topicKey) || 0;
      profile.interests.topics.set(topicKey, currentInterest + interaction.significance);
    }
    
    // Extract preferences from NLU analysis if available
    if (interaction.nluAnalysis && interaction.nluAnalysis.preferences) {
      for (const preference of interaction.nluAnalysis.preferences) {
        profile.interests.preferences.set(preference.item, preference.sentiment);
      }
    }
  }
  
  updateCommunicationStyle(profile, interaction) {
    const messageLength = interaction.message.length;
    
    // Update average message length
    const totalLength = profile.communicationStyle.averageMessageLength * (profile.totalInteractions - 1);
    profile.communicationStyle.averageMessageLength = (totalLength + messageLength) / profile.totalInteractions;
    
    // Update vocabulary
    const words = interaction.message.toLowerCase().split(/\s+/);
    for (const word of words) {
      if (word.length > 3) { // Only track meaningful words
        profile.communicationStyle.vocabulary.add(word);
      }
    }
    
    // Update emotional tone
    if (interaction.emotions.length > 0) {
      profile.communicationStyle.emotionalTone = interaction.emotions[0]; // Primary emotion
    }
    
    // Track time of day preferences
    const hour = new Date(interaction.timestamp).getHours();
    profile.communicationStyle.timeOfDayPreferences[hour] = 
      (profile.communicationStyle.timeOfDayPreferences[hour] || 0) + 1;
  }
  
  updateLearningProfile(profile, interaction) {
    // Track how well our responses are received
    if (interaction.botResponse) {
      profile.learningProfile.responseQuality.push({
        response: interaction.botResponse,
        userReaction: interaction.emotions,
        timestamp: interaction.timestamp,
        effectiveness: this.calculateResponseEffectiveness(interaction)
      });
      
      // Keep only recent response quality data
      if (profile.learningProfile.responseQuality.length > 50) {
        profile.learningProfile.responseQuality = profile.learningProfile.responseQuality.slice(-50);
      }
    }
    
    // Update personality fit based on interaction success
    const effectiveness = this.calculateResponseEffectiveness(interaction);
    profile.learningProfile.personalityFit = 
      (profile.learningProfile.personalityFit * 0.9) + (effectiveness * 0.1);
  }
  
  // ===== TOPIC KNOWLEDGE MANAGEMENT =====
  
  updateTopicKnowledge(topics, username, interaction) {
    for (const topic of topics) {
      const topicKey = topic.toLowerCase();
      let topicData = this.topicKnowledge.get(topicKey);
      
      if (!topicData) {
        topicData = {
          topic: topic,
          mentions: 0,
          users: new Set(),
          relatedTopics: new Set(),
          relatedInteractions: [],
          sentiment: { positive: 0, negative: 0, neutral: 0 },
          firstMention: interaction.timestamp,
          lastMention: interaction.timestamp,
          significance: 0
        };
      }
      
      // Update topic data
      topicData.mentions++;
      topicData.users.add(username);
      topicData.lastMention = interaction.timestamp;
      topicData.significance += interaction.significance;
      
      // Update sentiment
      if (interaction.emotions.includes('positive')) {
        topicData.sentiment.positive++;
      } else if (interaction.emotions.includes('negative')) {
        topicData.sentiment.negative++;
      } else {
        topicData.sentiment.neutral++;
      }
      
      // Add interaction reference
      topicData.relatedInteractions.push({
        interactionId: interaction.id,
        user: username,
        timestamp: interaction.timestamp,
        significance: interaction.significance
      });
      
      // Trim interaction references
      if (topicData.relatedInteractions.length > 100) {
        topicData.relatedInteractions = topicData.relatedInteractions
          .sort((a, b) => b.significance - a.significance)
          .slice(0, 100);
      }
      
      this.topicKnowledge.set(topicKey, topicData);
    }
  }
  
  getUserTopicInterests(username) {
    const profile = this.userProfiles.get(username.toLowerCase());
    if (!profile) return [];
    
    // Convert Map to sorted array
    return Array.from(profile.interests.topics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([topic, interest]) => ({ topic, interest }));
  }
  
  getActiveTopics(timeWindow = 30 * 60 * 1000) { // 30 minutes
    const cutoff = Date.now() - timeWindow;
    const activeTopics = new Map();
    
    for (const interaction of this.shortTermMemory) {
      if (interaction.timestamp > cutoff) {
        for (const topic of interaction.topics) {
          const count = activeTopics.get(topic) || 0;
          activeTopics.set(topic, count + 1);
        }
      }
    }
    
    return Array.from(activeTopics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }
  
  // ===== MEMORY CONSOLIDATION =====
  
  startMemoryConsolidation() {
    setInterval(() => {
      this.performMemoryConsolidation();
    }, this.config.memoryConsolidationInterval);
    
    console.log('🔄 Memory consolidation system started');
  }
  
  async performMemoryConsolidation() {
    console.log('🔄 Performing memory consolidation...');
    
    try {
      // Consolidate short-term memories
      await this.consolidateShortTermMemories();
      
      // Update relationship decay
      if (this.config.enableRelationshipTracking) {
        this.applyRelationshipDecay();
      }
      
      // Optimize memory indices
      this.optimizeMemoryIndices();
      
      // Clean up old data
      this.cleanupOldMemories();
      
      this.lastConsolidation = Date.now();
      console.log('✅ Memory consolidation completed');
      
    } catch (error) {
      console.error('❌ Memory consolidation failed:', error.message);
    }
  }
  
  async consolidateShortTermMemories() {
    const significantMemories = this.shortTermMemory.filter(
      memory => memory.significance > 0.6 || this.shouldPromoteToLongTerm(memory)
    );
    
    for (const memory of significantMemories) {
      await this.promoteToLongTermMemory(memory);
    }
    
    // Clear old short-term memories
    const cutoff = Date.now() - this.config.shortTermMemoryWindow;
    this.shortTermMemory = this.shortTermMemory.filter(
      memory => memory.timestamp > cutoff
    );
  }
  
  async promoteToLongTermMemory(interaction) {
    // Create long-term memory record
    const longTermMemory = {
      ...interaction,
      memoryType: 'long_term',
      consolidatedAt: Date.now(),
      accessCount: 0,
      lastAccessed: interaction.timestamp,
      memoryStrength: interaction.significance
    };
    
    // Store in appropriate memory structure
    const conversationKey = this.generateConversationKey(interaction.user, interaction.timestamp);
    let conversation = this.conversationMemories.get(conversationKey);
    
    if (!conversation) {
      conversation = {
        id: conversationKey,
        participants: [interaction.user],
        startTime: interaction.timestamp,
        endTime: interaction.timestamp,
        memories: [],
        topics: new Set(),
        significance: 0
      };
    }
    
    conversation.memories.push(longTermMemory);
    conversation.endTime = interaction.timestamp;
    conversation.significance = Math.max(conversation.significance, interaction.significance);
    
    for (const topic of interaction.topics) {
      conversation.topics.add(topic);
    }
    
    this.conversationMemories.set(conversationKey, conversation);
    
    console.log(`💎 Promoted to long-term memory: ${interaction.user} - ${interaction.message.substring(0, 50)}...`);
  }
  
  applyRelationshipDecay() {
    const decayAmount = this.config.relationshipDecayRate / 24; // Per hour
    
    for (const [username, profile] of this.userProfiles.entries()) {
      if (profile.relationship && profile.relationship.level > 0) {
        const timeSinceLastInteraction = Date.now() - profile.lastSeen;
        const daysSinceInteraction = timeSinceLastInteraction / (24 * 60 * 60 * 1000);
        
        if (daysSinceInteraction > 1) {
          const decay = decayAmount * daysSinceInteraction;
          profile.relationship.level = Math.max(0.1, profile.relationship.level - decay);
          
          // Update relationship type if it changed significantly
          this.updateRelationshipType(profile);
        }
      }
    }
  }
  
  // ===== LEARNING AND ADAPTATION =====
  
  triggerLearning(interaction) {
    if (!this.config.enableAdaptiveLearning) return;
    
    // Add to learning queue
    this.consolidationQueue.push({
      type: 'learning',
      data: interaction,
      timestamp: Date.now()
    });
    
    // Trigger pattern recognition
    if (this.patternRecognizer) {
      this.patternRecognizer.analyzeInteraction(interaction);
    }
    
    // Trigger personality adaptation if enabled
    if (this.personalityAdapter) {
      this.personalityAdapter.processInteraction(interaction);
    }
  }
  
  async adaptPersonality(learningInsights) {
    if (!this.config.personalityAdaptation) return;
    
    // Analyze successful interaction patterns
    const successfulPatterns = learningInsights.filter(insight => insight.effectiveness > 0.7);
    
    // Update personality traits based on what works
    for (const pattern of successfulPatterns) {
      if (pattern.personalityTraits) {
        for (const trait of pattern.personalityTraits) {
          const currentValue = this.personalityDrift.traits[trait] || 0.5;
          this.personalityDrift.traits[trait] = Math.min(1.0, currentValue + 0.05);
        }
      }
    }
    
    // Record adaptation
    this.personalityDrift.adaptations.push({
      timestamp: Date.now(),
      changes: { ...this.personalityDrift.traits },
      trigger: 'learning_analysis'
    });
    
    this.personalityDrift.lastUpdate = Date.now();
  }
  
  // ===== UTILITY METHODS =====
  
  extractTopics(message, nluAnalysis) {
    const topics = [];
    
    // Extract from NLU analysis if available
    if (nluAnalysis && nluAnalysis.topics) {
      topics.push(...nluAnalysis.topics);
    }
    
    // Simple keyword extraction fallback
    const keywords = this.extractKeywords(message);
    topics.push(...keywords);
    
    // Remove duplicates and return
    return [...new Set(topics)];
  }
  
  extractKeywords(message) {
    // Simple keyword extraction (can be made more sophisticated)
    const words = message.toLowerCase().split(/\s+/);
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those']);
    
    return words
      .filter(word => word.length > 3 && !stopWords.has(word))
      .slice(0, 5); // Limit to 5 keywords
  }
  
  extractEmotions(message, nluAnalysis) {
    const emotions = [];
    
    // Extract from NLU analysis if available
    if (nluAnalysis && nluAnalysis.emotions) {
      emotions.push(...nluAnalysis.emotions);
    }
    
    // Simple emotion detection fallback
    const simpleEmotions = this.detectSimpleEmotions(message);
    emotions.push(...simpleEmotions);
    
    return [...new Set(emotions)];
  }
  
  detectSimpleEmotions(message) {
    const emotionKeywords = {
      positive: ['happy', 'great', 'awesome', 'love', 'like', 'thanks', 'good', 'amazing'],
      negative: ['sad', 'hate', 'bad', 'angry', 'frustrated', 'disappointed', 'terrible'],
      excited: ['wow', 'amazing', 'incredible', 'fantastic', 'awesome'],
      grateful: ['thanks', 'thank you', 'appreciate', 'grateful']
    };
    
    const lowerMessage = message.toLowerCase();
    const detectedEmotions = [];
    
    for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
      if (keywords.some(keyword => lowerMessage.includes(keyword))) {
        detectedEmotions.push(emotion);
      }
    }
    
    return detectedEmotions;
  }
  
  calculateSignificance(message, username, nluAnalysis) {
    let significance = 0.3; // Base significance
    
    // Length bonus (longer messages often more significant)
    significance += Math.min(0.2, message.length / 500);
    
    // Question bonus (questions often significant)
    if (message.includes('?')) {
      significance += 0.1;
    }
    
    // Emotion bonus
    const emotions = this.extractEmotions(message, nluAnalysis);
    significance += emotions.length * 0.05;
    
    // User relationship bonus
    const profile = this.userProfiles.get(username.toLowerCase());
    if (profile && profile.relationship) {
      significance += profile.relationship.level * 0.05;
    }
    
    // NLU analysis bonus
    if (nluAnalysis && nluAnalysis.confidence) {
      significance += nluAnalysis.confidence * 0.1;
    }
    
    return Math.min(1.0, significance);
  }
  
  calculateResponseEffectiveness(interaction) {
    // Simple effectiveness calculation (can be made more sophisticated)
    let effectiveness = 0.5; // Base effectiveness
    
    // Positive emotions suggest good response
    if (interaction.emotions.includes('positive') || interaction.emotions.includes('grateful')) {
      effectiveness += 0.3;
    }
    
    // Negative emotions suggest poor response
    if (interaction.emotions.includes('negative') || interaction.emotions.includes('frustrated')) {
      effectiveness -= 0.2;
    }
    
    // Continued conversation suggests engagement
    if (interaction.message.length > 20) {
      effectiveness += 0.1;
    }
    
    return Math.max(0.0, Math.min(1.0, effectiveness));
  }
  
  shouldPromoteToLongTerm(interaction) {
    // Promote if user has had multiple interactions
    const profile = this.userProfiles.get(interaction.user.toLowerCase());
    if (profile && profile.totalInteractions >= this.config.longTermMemoryThreshold) {
      return true;
    }
    
    // Promote if emotionally significant
    if (interaction.emotions.includes('grateful') || interaction.emotions.includes('excited')) {
      return true;
    }
    
    // Promote questions
    if (interaction.message.includes('?')) {
      return true;
    }
    
    return false;
  }
  
  captureCurrentContext(username) {
    return {
      recentMessages: this.shortTermMemory.slice(-5),
      activeTopics: this.getActiveTopics(),
      conversationMood: this.getCurrentConversationMood(),
      userRelationship: this.userProfiles.get(username.toLowerCase())?.relationship?.type || 'new_user',
      timestamp: Date.now()
    };
  }
  
  getCurrentConversationMood() {
    const recentEmotions = this.shortTermMemory
      .slice(-10)
      .flatMap(interaction => interaction.emotions);
    
    const emotionCounts = {};
    for (const emotion of recentEmotions) {
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    }
    
    // Return dominant emotion or neutral
    let dominantEmotion = 'neutral';
    let maxCount = 0;
    
    for (const [emotion, count] of Object.entries(emotionCounts)) {
      if (count > maxCount) {
        maxCount = count;
        dominantEmotion = emotion;
      }
    }
    
    return dominantEmotion;
  }
  
  getCurrentParticipants() {
    const recent = this.shortTermMemory.slice(-20);
    const participants = new Set(recent.map(interaction => interaction.user));
    return Array.from(participants);
  }
  
  analyzeConversationFlow() {
    const recent = this.shortTermMemory.slice(-10);
    
    return {
      messageFrequency: recent.length / 10,
      averageLength: recent.reduce((sum, msg) => sum + msg.message.length, 0) / recent.length || 0,
      topicConsistency: this.calculateTopicConsistency(recent),
      participantEngagement: this.calculateParticipantEngagement(recent)
    };
  }
  
  calculateTopicConsistency(interactions) {
    if (interactions.length < 2) return 1.0;
    
    const allTopics = interactions.flatMap(interaction => interaction.topics);
    const uniqueTopics = new Set(allTopics);
    
    return 1.0 - (uniqueTopics.size / allTopics.length);
  }
  
  calculateParticipantEngagement(interactions) {
    const participants = new Set(interactions.map(interaction => interaction.user));
    const averagePerParticipant = interactions.length / participants.size;
    
    return Math.min(1.0, averagePerParticipant / 3); // Normalize around 3 messages per participant
  }
  
  // Memory index management
  updateMemoryIndices(interaction) {
    // Update user interactions index
    const userKey = interaction.user.toLowerCase();
    let userInteractions = this.memoryIndices.userInteractions.get(userKey);
    if (!userInteractions) {
      userInteractions = [];
    }
    userInteractions.push(interaction);
    this.memoryIndices.userInteractions.set(userKey, userInteractions);
    
    // Update topic mentions index
    for (const topic of interaction.topics) {
      let topicUsers = this.memoryIndices.topicMentions.get(topic);
      if (!topicUsers) {
        topicUsers = new Set();
      }
      topicUsers.add(interaction.user);
      this.memoryIndices.topicMentions.set(topic, topicUsers);
    }
    
    // Update time-based index
    const timeBucket = Math.floor(interaction.timestamp / (60 * 60 * 1000)); // Hour buckets
    let bucketMemories = this.memoryIndices.timeBasedIndex.get(timeBucket);
    if (!bucketMemories) {
      bucketMemories = [];
    }
    bucketMemories.push(interaction);
    this.memoryIndices.timeBasedIndex.set(timeBucket, bucketMemories);
  }
  
  optimizeMemoryIndices() {
    // Clean up old time-based indices
    const cutoff = Math.floor((Date.now() - 7 * 24 * 60 * 60 * 1000) / (60 * 60 * 1000)); // 7 days ago
    
    for (const [timeBucket, memories] of this.memoryIndices.timeBasedIndex.entries()) {
      if (timeBucket < cutoff) {
        this.memoryIndices.timeBasedIndex.delete(timeBucket);
      }
    }
  }
  
  cleanupOldMemories() {
    // Clean up very old short-term memories
    const cutoff = Date.now() - (2 * this.config.shortTermMemoryWindow);
    this.shortTermMemory = this.shortTermMemory.filter(
      memory => memory.timestamp > cutoff
    );
  }
  
  trimShortTermMemory() {
    // Keep short-term memory within reasonable size
    if (this.shortTermMemory.length > 200) {
      this.shortTermMemory = this.shortTermMemory.slice(-200);
    }
  }
  
  // Utility ID generators
  generateInteractionId() {
    return `interaction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  generateConversationKey(user, timestamp) {
    const day = Math.floor(timestamp / (24 * 60 * 60 * 1000));
    return `${user.toLowerCase()}_${day}`;
  }
  
  upgradeUserProfile(oldProfile) {
    // Upgrade old profile format to current format
    const newProfile = this.createNewUserProfile(oldProfile.username || 'unknown');
    
    // Migrate existing data
    if (oldProfile.totalInteractions) {
      newProfile.totalInteractions = oldProfile.totalInteractions;
    }
    
    if (oldProfile.lastSeen) {
      newProfile.lastSeen = oldProfile.lastSeen;
    }
    
    // Add more migration logic as needed
    
    return newProfile;
  }
  
  // Search functionality
  searchByTimeRange(timeRange) {
    const { start, end } = timeRange;
    const results = [];
    
    for (const interaction of this.shortTermMemory) {
      if (interaction.timestamp >= start && interaction.timestamp <= end) {
        results.push(interaction);
      }
    }
    
    // Also search long-term memories
    for (const conversation of this.conversationMemories.values()) {
      for (const memory of conversation.memories) {
        if (memory.timestamp >= start && memory.timestamp <= end) {
          results.push(memory);
        }
      }
    }
    
    return results;
  }
  
  searchBySimilarity(content) {
    // Simple similarity search (can be improved with more sophisticated NLP)
    const contentWords = content.toLowerCase().split(/\s+/);
    const results = [];
    
    for (const interaction of this.shortTermMemory) {
      const similarity = this.calculateSimilarity(contentWords, interaction.message);
      if (similarity > 0.3) {
        results.push({ ...interaction, similarity });
      }
    }
    
    return results.sort((a, b) => b.similarity - a.similarity);
  }
  
  calculateSimilarity(words1, text2) {
    const words2 = text2.toLowerCase().split(/\s+/);
    const intersection = words1.filter(word => words2.includes(word));
    const union = new Set([...words1, ...words2]);
    
    return intersection.length / union.size;
  }
  
  rankSearchResults(results, criteria) {
    // Combine and rank all search results
    const allResults = [
      ...results.exactMatches,
      ...results.topicMatches,
      ...results.userMatches,
      ...results.timeMatches,
      ...results.similarityMatches
    ];
    
    // Remove duplicates
    const uniqueResults = new Map();
    for (const result of allResults) {
      const key = result.id || `${result.user}_${result.timestamp}`;
      if (!uniqueResults.has(key) || result.similarity > (uniqueResults.get(key).similarity || 0)) {
        uniqueResults.set(key, result);
      }
    }
    
    return Array.from(uniqueResults.values())
      .sort((a, b) => (b.significance || 0) - (a.significance || 0))
      .slice(0, 20); // Limit results
  }
  
  // Helper methods for getting specific data
  getRecentInteractions(username, count = 10) {
    const userKey = username.toLowerCase();
    const interactions = this.memoryIndices.userInteractions.get(userKey) || [];
    
    return interactions
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, count);
  }
  
  getUserConversationHistory(username) {
    const conversations = [];
    
    for (const conversation of this.conversationMemories.values()) {
      if (conversation.participants.includes(username)) {
        conversations.push({
          id: conversation.id,
          startTime: conversation.startTime,
          endTime: conversation.endTime,
          messageCount: conversation.memories.length,
          topics: Array.from(conversation.topics),
          significance: conversation.significance
        });
      }
    }
    
    return conversations.sort((a, b) => b.endTime - a.endTime);
  }
  
  getRelationshipHistory(username) {
    const profile = this.userProfiles.get(username.toLowerCase());
    if (!profile || !profile.relationship) return [];
    
    // Return relationship progression over time
    return profile.interactionHistory
      .filter(interaction => interaction.significance > 0.5)
      .map(interaction => ({
        timestamp: interaction.timestamp,
        significance: interaction.significance,
        topics: interaction.topics,
        summary: interaction.summary
      }));
  }
  
  getUserLearningInsights(username) {
    const profile = this.userProfiles.get(username.toLowerCase());
    if (!profile || !profile.learningProfile) return [];
    
    return profile.learningProfile.responseQuality
      .filter(response => response.effectiveness > 0.7)
      .map(response => ({
        timestamp: response.timestamp,
        effectiveness: response.effectiveness,
        responseType: this.categorizeResponse(response.response),
        userReaction: response.userReaction
      }));
  }
  
  categorizeResponse(response) {
    // Simple response categorization
    if (response.includes('?')) return 'question';
    if (response.includes('!')) return 'exclamation';
    if (response.length > 100) return 'detailed';
    return 'simple';
  }
  
  summarizeInteraction(interaction) {
    // Create a brief summary of the interaction
    const topics = interaction.topics.join(', ');
    const emotions = interaction.emotions.join(', ');
    const preview = interaction.message.substring(0, 50) + (interaction.message.length > 50 ? '...' : '');
    
    return `Topics: ${topics || 'general'}, Emotions: ${emotions || 'neutral'}, Preview: ${preview}`;
  }
  
  getRecentUserContext(username) {
    const recentInteractions = this.getRecentInteractions(username, 5);
    
    return {
      recentTopics: [...new Set(recentInteractions.flatMap(i => i.topics))],
      recentEmotions: [...new Set(recentInteractions.flatMap(i => i.emotions))],
      lastInteractionTime: recentInteractions[0]?.timestamp || null,
      interactionFrequency: recentInteractions.length,
      averageSignificance: recentInteractions.reduce((sum, i) => sum + i.significance, 0) / recentInteractions.length || 0
    };
  }
  
  calculateCurrentRelationship(username) {
    const profile = this.userProfiles.get(username.toLowerCase());
    if (!profile || !profile.relationship) return null;
    
    // Apply time-based decay to get current relationship level
    const timeSinceLastInteraction = Date.now() - profile.lastSeen;
    const daysSince = timeSinceLastInteraction / (24 * 60 * 60 * 1000);
    const decay = Math.max(0, this.config.relationshipDecayRate * daysSince);
    
    return {
      ...profile.relationship,
      currentLevel: Math.max(0.1, profile.relationship.level - decay),
      daysSinceLastInteraction: daysSince
    };
  }
  
  // Public API methods
  getMemoryNetworkStatus() {
    return {
      initialized: this.initialized,
      userProfiles: this.userProfiles.size,
      shortTermMemories: this.shortTermMemory.length,
      longTermConversations: this.conversationMemories.size,
      topicKnowledge: this.topicKnowledge.size,
      lastConsolidation: this.lastConsolidation,
      memoryIndices: {
        userInteractions: this.memoryIndices.userInteractions.size,
        topicMentions: this.memoryIndices.topicMentions.size,
        timeBasedIndex: this.memoryIndices.timeBasedIndex.size
      },
      configuration: {
        relationshipTracking: this.config.enableRelationshipTracking,
        adaptiveLearning: this.config.enableAdaptiveLearning,
        personalityAdaptation: this.config.personalityAdaptation
      }
    };
  }
  
  // Data persistence interface
  async persistData() {
    if (this.bot.memoryManager && typeof this.bot.memoryManager.saveMemoryNetwork === 'function') {
      return await this.bot.memoryManager.saveMemoryNetwork({
        userProfiles: Object.fromEntries(this.userProfiles),
        conversationMemories: Object.fromEntries(this.conversationMemories),
        topicKnowledge: Object.fromEntries(this.topicKnowledge),
        personalityDrift: this.personalityDrift,
        config: this.config
      });
    }
    
    console.log('💾 No memory manager available for persistence');
    return false;
  }
}

// Supporting classes for pattern recognition and personality adaptation
class MemoryPatternRecognizer {
  constructor(config) {
    this.config = config;
    this.patterns = new Map();
  }
  
  analyzeInteraction(interaction) {
    // Analyze patterns in user interactions
    // This is a placeholder for more sophisticated pattern recognition
    const patternKey = this.generatePatternKey(interaction);
    const pattern = this.patterns.get(patternKey) || { count: 0, effectiveness: [] };
    
    pattern.count++;
    pattern.effectiveness.push(interaction.significance);
    
    this.patterns.set(patternKey, pattern);
  }
  
  generatePatternKey(interaction) {
    // Generate a key based on interaction characteristics
    return `${interaction.topics.join('_')}_${interaction.emotions.join('_')}`;
  }
}

class PersonalityAdapter {
  constructor(initialPersonality) {
    this.personality = { ...initialPersonality };
    this.adaptationHistory = [];
  }
  
  processInteraction(interaction) {
    // Process interaction for personality adaptation
    // This is a placeholder for more sophisticated personality adaptation
    const effectiveness = interaction.significance;
    
    if (effectiveness > 0.8) {
      // Reinforce successful traits
      for (const trait of this.personality.primaryTraits) {
        // Strengthen trait slightly
      }
    }
  }
}

module.exports = GenericAIMemoryNetwork;