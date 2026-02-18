// GenericAI_SocialContext.js - Configurable Social Context Awareness for Any Bot
// Analyzes conversation dynamics, emotional states, and social interactions across domains

class GenericAISocialContext {
  constructor(bot, config = {}) {
    this.bot = bot;
    
    // Configurable social awareness settings
    this.config = {
      // Core functionality toggles
      enableEmotionalAnalysis: config.enableEmotionalAnalysis !== false,
      enableRelationshipTracking: config.enableRelationshipTracking !== false,
      enableConversationFlow: config.enableConversationFlow !== false,
      enableGroupDynamics: config.enableGroupDynamics !== false,
      enableContextualMemory: config.enableContextualMemory !== false,
      
      // Analysis depth and performance
      maxConversationHistory: config.maxConversationHistory || 50,
      maxParticipantTracking: config.maxParticipantTracking || 20,
      contextWindowSize: config.contextWindowSize || 15,
      analysisDepth: config.analysisDepth || 'moderate', // light, moderate, deep
      
      // Domain and personality configuration
      primaryDomain: config.primaryDomain || 'general',
      specializedDomains: config.specializedDomains || [],
      botPersonality: config.botPersonality || 'helpful',
      interactionStyle: config.interactionStyle || 'adaptive',
      
      // Response timing and behavior
      responseTimingStyle: config.responseTimingStyle || 'natural', // immediate, natural, contemplative
      socialProtocols: {
        basePoliteness: config.basePoliteness || 0.7,
        responseFrequency: config.responseFrequency || 0.5,
        interruptionTolerance: config.interruptionTolerance || 0.3,
        silenceComfort: config.silenceComfort || 0.6,
        groupParticipation: config.groupParticipation || 0.5,
        ...config.socialProtocols
      },
      
      // Customizable interaction patterns
      contextTypes: config.contextTypes || {},
      emotionalPatterns: config.emotionalPatterns || {},
      conversationPatterns: config.conversationPatterns || {},
      
      // Learning and adaptation
      enableSocialLearning: config.enableSocialLearning !== false,
      adaptToUserStyles: config.adaptToUserStyles !== false,
      trackSuccessPatterns: config.trackSuccessPatterns !== false,
      
      ...config
    };
    
    // Initialize context types with defaults and custom additions
    this.contextTypes = this.initializeContextTypes();
    
    // Initialize emotional analysis patterns
    this.emotionalPatterns = this.initializeEmotionalPatterns();
    
    // Initialize conversation flow patterns
    this.conversationPatterns = this.initializeConversationPatterns();
    
    // Response timing configurations
    this.timingConfigs = this.initializeTimingConfigs();
    
    // Active conversation state tracking
    this.conversationStates = new Map();         // room/context -> conversation state
    this.participantProfiles = new Map();        // room -> participant data
    this.conversationHistory = new Map();        // room -> message history
    this.groupDynamics = new Map();              // room -> group interaction data
    
    // Social analysis cache and performance
    this.analysisCache = new Map();
    this.cacheTimeout = 90 * 1000; // 90 seconds
    this.performanceMetrics = {
      analysesPerformed: 0,
      averageAnalysisTime: 0,
      cacheHitRate: 0,
      successfulPredictions: 0
    };
    
    // Social learning and pattern recognition
    this.socialPatterns = new Map();
    this.successfulInteractions = [];
    this.interactionOutcomes = new Map();
    
    console.log(`🤝 Generic AI Social Context initialized`);
    console.log(`📊 Domain: ${this.config.primaryDomain}, Style: ${this.config.interactionStyle}`);
    console.log(`🎭 Personality: ${this.config.botPersonality}, Analysis: ${this.config.analysisDepth}`);
  }
  
  initialize() {
    console.log('🤝 Initializing social context awareness systems...');
    
    // Clear caches and reset states
    this.conversationStates.clear();
    this.participantProfiles.clear();
    this.conversationHistory.clear();
    this.groupDynamics.clear();
    this.analysisCache.clear();
    
    // Start periodic maintenance
    this.startMaintenanceTasks();
    
    console.log('✅ Social context awareness systems active');
  }
  
  initializeContextTypes() {
    // Default context types that can be customized per domain
    const defaultTypes = {
      greeting: {
        keywords: ['hello', 'hi', 'hey', 'greetings', 'sup', 'yo'],
        patterns: [/^(hi|hello|hey)\b/i],
        responseStyle: 'immediate',
        socialWeight: 0.7,
        requiresPersonalization: true,
        expectedFollowup: true
      },
      
      question: {
        keywords: ['what', 'how', 'why', 'when', 'where', 'who', 'which'],
        patterns: [/\?$/, /^(what|how|why|when|where|who|which)\b/i],
        responseStyle: 'natural',
        socialWeight: 0.9,
        requiresKnowledge: true,
        expectedFollowup: false
      },
      
      request: {
        keywords: ['please', 'can you', 'would you', 'could you', 'help'],
        patterns: [/^(please|can you|would you|could you)\b/i],
        responseStyle: 'natural',
        socialWeight: 0.8,
        requiresAction: true,
        expectedFollowup: true
      },
      
      complaint: {
        keywords: ['wrong', 'bad', 'terrible', 'hate', 'stupid', 'useless'],
        patterns: [/\b(wrong|bad|terrible|hate|stupid|useless)\b/i],
        responseStyle: 'contemplative',
        socialWeight: 1.0,
        requiresEmpathy: true,
        requiresResolution: true
      },
      
      compliment: {
        keywords: ['good', 'great', 'awesome', 'amazing', 'perfect', 'love', 'excellent'],
        patterns: [/\b(good|great|awesome|amazing|perfect|excellent)\b/i],
        responseStyle: 'immediate',
        socialWeight: 0.6,
        requiresGratitude: true,
        boostsRelationship: true
      },
      
      farewell: {
        keywords: ['bye', 'goodbye', 'see you', 'later', 'farewell', 'take care'],
        patterns: [/^(bye|goodbye|see you|later)\b/i],
        responseStyle: 'natural',
        socialWeight: 0.8,
        requiresClosing: true,
        expectedFollowup: false
      },
      
      casual_chat: {
        keywords: ['lol', 'haha', 'btw', 'anyway', 'so', 'well'],
        patterns: [/^(lol|haha|btw|anyway|so|well)\b/i],
        responseStyle: 'natural',
        socialWeight: 0.4,
        requiresEngagement: true,
        casualResponse: true
      },
      
      emotional_support: {
        keywords: ['sad', 'upset', 'worried', 'scared', 'anxious', 'depressed', 'hurt'],
        patterns: [/\b(sad|upset|worried|scared|anxious|depressed|hurt)\b/i],
        responseStyle: 'contemplative',
        socialWeight: 1.0,
        requiresEmpathy: true,
        requiresCare: true
      },
      
      technical_discussion: {
        keywords: ['code', 'program', 'algorithm', 'debug', 'error', 'function'],
        patterns: [/\b(code|program|algorithm|debug|error|function)\b/i],
        responseStyle: 'natural',
        socialWeight: 0.7,
        requiresPrecision: true,
        technicalContext: true
      },
      
      creative_collaboration: {
        keywords: ['idea', 'creative', 'design', 'imagine', 'story', 'art'],
        patterns: [/\b(idea|creative|design|imagine|story|art)\b/i],
        responseStyle: 'natural',
        socialWeight: 0.6,
        requiresImagination: true,
        collaborativeContext: true
      }
    };
    
    // Merge with custom context types
    return { ...defaultTypes, ...this.config.contextTypes };
  }
  
  initializeEmotionalPatterns() {
    const defaultPatterns = {
      positive: {
        keywords: ['happy', 'excited', 'great', 'wonderful', 'amazing', 'love', 'fantastic'],
        intensity_modifiers: ['very', 'so', 'really', 'extremely', '!', 'totally'],
        response_approach: 'encourage_and_match',
        contagion_factor: 0.3
      },
      
      negative: {
        keywords: ['sad', 'angry', 'frustrated', 'disappointed', 'upset', 'mad', 'annoyed'],
        intensity_modifiers: ['very', 'so', 'really', 'extremely', '!', 'totally'],
        response_approach: 'empathize_and_support',
        contagion_factor: 0.1
      },
      
      neutral: {
        keywords: ['okay', 'fine', 'sure', 'whatever', 'alright', 'normal'],
        intensity_modifiers: ['pretty', 'fairly', 'somewhat'],
        response_approach: 'maintain_balance',
        contagion_factor: 0.0
      },
      
      curious: {
        keywords: ['interesting', 'wonder', 'curious', 'intriguing', 'fascinating'],
        intensity_modifiers: ['quite', 'very', 'really'],
        response_approach: 'encourage_exploration',
        contagion_factor: 0.2
      },
      
      confused: {
        keywords: ['confused', 'unclear', 'puzzled', 'lost', 'don\'t understand'],
        intensity_modifiers: ['very', 'really', 'completely', 'totally'],
        response_approach: 'clarify_and_guide',
        contagion_factor: 0.0
      },
      
      grateful: {
        keywords: ['thanks', 'thank you', 'appreciate', 'grateful', 'helpful'],
        intensity_modifiers: ['so', 'really', 'very', 'truly'],
        response_approach: 'acknowledge_gracefully',
        contagion_factor: 0.4
      }
    };
    
    return { ...defaultPatterns, ...this.config.emotionalPatterns };
  }
  
  initializeConversationPatterns() {
    const defaultPatterns = {
      opening: {
        indicators: ['first_message', 'greeting', 'introduction'],
        typical_duration: 2, // messages
        expected_elements: ['greeting', 'purpose_statement'],
        success_metrics: ['engagement', 'clarity']
      },
      
      information_exchange: {
        indicators: ['questions', 'explanations', 'factual_content'],
        typical_duration: 5, // messages
        expected_elements: ['question', 'answer', 'followup'],
        success_metrics: ['understanding', 'satisfaction']
      },
      
      problem_solving: {
        indicators: ['problem_statement', 'solution_seeking', 'troubleshooting'],
        typical_duration: 8, // messages
        expected_elements: ['problem_definition', 'solution_attempt', 'verification'],
        success_metrics: ['resolution', 'learning']
      },
      
      casual_conversation: {
        indicators: ['social_chat', 'personal_sharing', 'humor'],
        typical_duration: 10, // messages
        expected_elements: ['engagement', 'reciprocity', 'interest'],
        success_metrics: ['enjoyment', 'connection']
      },
      
      collaborative_work: {
        indicators: ['planning', 'creating', 'iterating'],
        typical_duration: 15, // messages
        expected_elements: ['idea_generation', 'refinement', 'implementation'],
        success_metrics: ['progress', 'creativity', 'satisfaction']
      },
      
      closing: {
        indicators: ['farewell', 'summary', 'conclusion'],
        typical_duration: 2, // messages
        expected_elements: ['summary', 'farewell', 'future_reference'],
        success_metrics: ['closure', 'satisfaction']
      }
    };
    
    return { ...defaultPatterns, ...this.config.conversationPatterns };
  }
  
  initializeTimingConfigs() {
    return {
      immediate: {
        baseDelay: { min: 500, max: 1500 },
        variabilityFactor: 0.2,
        contextModifiers: {
          urgent: 0.5,
          casual: 1.2,
          emotional: 0.8
        }
      },
      
      natural: {
        baseDelay: { min: 1500, max: 4000 },
        variabilityFactor: 0.4,
        contextModifiers: {
          complex_question: 1.5,
          simple_question: 0.8,
          emotional_support: 1.3,
          casual_chat: 0.9
        }
      },
      
      contemplative: {
        baseDelay: { min: 3000, max: 8000 },
        variabilityFactor: 0.5,
        contextModifiers: {
          deep_question: 1.2,
          emotional_crisis: 1.0,
          philosophical: 1.4,
          technical: 0.8
        }
      }
    };
  }
  
  /**
   * Main message analysis for social context
   */
  analyzeMessage(messageData, roomContext) {
    const startTime = Date.now();
    this.performanceMetrics.analysesPerformed++;
    
    const { user, message, timestamp, metadata } = messageData;
    const room = roomContext || 'default';
    
    // Check cache first
    const cacheKey = this.generateCacheKey(messageData, room);
    if (this.analysisCache.has(cacheKey)) {
      const cached = this.analysisCache.get(cacheKey);
      this.performanceMetrics.cacheHitRate = (this.performanceMetrics.cacheHitRate * 0.9) + (0.1 * 1);
      return { ...cached, fromCache: true };
    }
    
    // Perform comprehensive analysis
    const analysis = {
      // Basic message analysis
      messageAnalysis: this.analyzeMessageContent(message, user),
      
      // Emotional analysis
      emotionalAnalysis: this.config.enableEmotionalAnalysis ? 
        this.analyzeEmotionalContent(message, user) : null,
      
      // Context type detection
      contextType: this.detectContextType(message, user, room),
      
      // Conversation state analysis
      conversationAnalysis: this.config.enableConversationFlow ? 
        this.analyzeConversationFlow(messageData, room) : null,
      
      // Relationship analysis
      relationshipAnalysis: this.config.enableRelationshipTracking ? 
        this.analyzeRelationship(user, message, room) : null,
      
      // Group dynamics (if applicable)
      groupAnalysis: this.config.enableGroupDynamics ? 
        this.analyzeGroupDynamics(messageData, room) : null,
      
      // Response recommendation
      responseRecommendation: null,
      
      // Metadata
      analysisTimestamp: Date.now(),
      confidence: 0.5,
      processingTime: 0
    };
    
    // Generate response recommendation
    analysis.responseRecommendation = this.generateResponseRecommendation(analysis, room);
    
    // Calculate overall confidence
    analysis.confidence = this.calculateAnalysisConfidence(analysis);
    
    // Update conversation state
    this.updateConversationState(room, messageData, analysis);
    
    // Update participant tracking
    this.updateParticipantProfile(room, user, messageData, analysis);
    
    // Store in conversation history
    this.addToConversationHistory(room, messageData, analysis);
    
    // Cache the result
    analysis.processingTime = Date.now() - startTime;
    this.analysisCache.set(cacheKey, analysis);
    this.cleanupCache();
    
    // Update performance metrics
    this.updatePerformanceMetrics(analysis);
    
    // Trigger learning if enabled
    if (this.config.enableSocialLearning) {
      this.learnFromInteraction(messageData, analysis);
    }
    
    return analysis;
  }
  
  /**
   * Message content analysis
   */
  analyzeMessageContent(message, user) {
    const analysis = {
      length: message.length,
      wordCount: message.split(/\s+/).length,
      complexity: this.calculateMessageComplexity(message),
      urgency: this.detectUrgency(message),
      formality: this.detectFormality(message),
      directedness: this.analyzeDirectedness(message, user),
      topicHints: this.extractTopicHints(message),
      questionType: this.classifyQuestion(message),
      sentimentIndicators: this.extractSentimentIndicators(message)
    };
    
    return analysis;
  }
  
  calculateMessageComplexity(message) {
    let complexity = 0;
    
    // Length complexity
    complexity += Math.min(0.3, message.length / 200);
    
    // Vocabulary complexity
    const words = message.toLowerCase().split(/\s+/);
    const uniqueWords = new Set(words);
    complexity += (uniqueWords.size / words.length) * 0.2;
    
    // Sentence structure complexity
    const sentences = message.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = words.length / sentences.length;
    complexity += Math.min(0.2, avgSentenceLength / 20);
    
    // Question complexity
    const questionCount = (message.match(/\?/g) || []).length;
    complexity += questionCount * 0.1;
    
    return Math.min(1.0, complexity);
  }
  
  detectUrgency(message) {
    const urgencyKeywords = ['urgent', 'emergency', 'immediately', 'asap', 'quickly', 'hurry', 'fast'];
    const messageWords = message.toLowerCase().split(/\s+/);
    
    let urgency = 0;
    
    // Keyword detection
    for (const keyword of urgencyKeywords) {
      if (messageWords.includes(keyword)) {
        urgency += 0.3;
      }
    }
    
    // Punctuation indicators
    const exclamationCount = (message.match(/!/g) || []).length;
    urgency += exclamationCount * 0.1;
    
    // Capitalization indicators
    const capsWords = (message.match(/\b[A-Z]{2,}\b/g) || []).length;
    urgency += capsWords * 0.05;
    
    return Math.min(1.0, urgency);
  }
  
  detectFormality(message) {
    const formalWords = ['please', 'thank you', 'kindly', 'respectfully', 'sincerely'];
    const informalWords = ['hey', 'yo', 'lol', 'haha', 'gonna', 'wanna', 'yeah'];
    
    const messageWords = message.toLowerCase().split(/\s+/);
    
    let formalCount = 0;
    let informalCount = 0;
    
    for (const word of messageWords) {
      if (formalWords.includes(word)) formalCount++;
      if (informalWords.includes(word)) informalCount++;
    }
    
    const totalWords = messageWords.length;
    const formalRatio = formalCount / totalWords;
    const informalRatio = informalCount / totalWords;
    
    // Return formality score (-1 = very informal, 0 = neutral, 1 = very formal)
    return Math.max(-1, Math.min(1, (formalRatio - informalRatio) * 5));
  }
  
  analyzeDirectedness(message, user) {
    const botMentions = this.getBotMentionPatterns();
    const directQuestions = /^.*\?$/.test(message.trim());
    const imperatives = /^(please |can you |would you |could you |help me)/i.test(message);
    
    let directnessScore = 0;
    
    // Check for bot mentions
    for (const pattern of botMentions) {
      if (pattern.test(message.toLowerCase())) {
        directnessScore = 1.0;
        break;
      }
    }
    
    // Check for indirect directedness
    if (directnessScore === 0) {
      if (directQuestions) directnessScore = 0.7;
      else if (imperatives) directnessScore = 0.6;
      else directnessScore = 0.2;
    }
    
    return {
      score: directnessScore,
      isDirectlyAddressed: directnessScore >= 0.8,
      isIndirectlyAddressed: directnessScore >= 0.5,
      indicators: this.getDirectnessIndicators(message)
    };
  }
  
  getBotMentionPatterns() {
    // Default patterns - should be customized per bot
    return [
      /\bbot\b/i,
      /\bai\b/i,
      /\bassistant\b/i,
      /\bhelper\b/i
    ];
  }
  
  getDirectnessIndicators(message) {
    const indicators = [];
    
    if (message.includes('?')) indicators.push('question');
    if (/^(please|can you|would you)/i.test(message)) indicators.push('polite_request');
    if (/^(help|assist)/i.test(message)) indicators.push('help_request');
    if (message.includes('!')) indicators.push('exclamation');
    
    return indicators;
  }
  
  extractTopicHints(message) {
    // Simple topic extraction - can be enhanced with NLP
    const words = message.toLowerCase().split(/\s+/);
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
    
    const meaningfulWords = words
      .filter(word => word.length > 3 && !stopWords.has(word))
      .slice(0, 5);
    
    return meaningfulWords;
  }
  
  classifyQuestion(message) {
    if (!message.includes('?')) return null;
    
    const questionWords = {
      'what': 'factual',
      'how': 'procedural',
      'why': 'explanatory',
      'when': 'temporal',
      'where': 'spatial',
      'who': 'personal',
      'which': 'choice',
      'can': 'capability',
      'would': 'hypothetical',
      'should': 'recommendation'
    };
    
    const firstWord = message.trim().toLowerCase().split(/\s+/)[0];
    return questionWords[firstWord] || 'general';
  }
  
  extractSentimentIndicators(message) {
    const positiveWords = ['good', 'great', 'awesome', 'amazing', 'love', 'like', 'excellent', 'perfect'];
    const negativeWords = ['bad', 'terrible', 'hate', 'awful', 'horrible', 'stupid', 'wrong', 'failed'];
    
    const messageWords = message.toLowerCase().split(/\s+/);
    
    const positive = positiveWords.filter(word => messageWords.includes(word));
    const negative = negativeWords.filter(word => messageWords.includes(word));
    
    return { positive, negative };
  }
  
  /**
   * Emotional analysis
   */
  analyzeEmotionalContent(message, user) {
    const analysis = {
      primaryEmotion: 'neutral',
      emotionStrength: 0.5,
      emotionConfidence: 0.5,
      detectedEmotions: [],
      emotionalIntensity: 0.5,
      emotionalContext: {},
      needsSupport: false,
      isPositive: false,
      isNegative: false
    };
    
    const messageWords = message.toLowerCase().split(/\s+/);
    const detectedEmotions = [];
    
    // Analyze each emotional pattern
    for (const [emotionType, pattern] of Object.entries(this.emotionalPatterns)) {
      let emotionScore = 0;
      let matchedKeywords = [];
      
      // Check for emotion keywords
      for (const keyword of pattern.keywords) {
        if (messageWords.includes(keyword)) {
          emotionScore += 0.3;
          matchedKeywords.push(keyword);
        }
      }
      
      // Check for intensity modifiers
      for (const modifier of pattern.intensity_modifiers) {
        if (message.toLowerCase().includes(modifier)) {
          emotionScore *= 1.2;
        }
      }
      
      if (emotionScore > 0) {
        detectedEmotions.push({
          type: emotionType,
          score: Math.min(1.0, emotionScore),
          keywords: matchedKeywords,
          contagion: pattern.contagion_factor
        });
      }
    }
    
    // Sort emotions by strength
    detectedEmotions.sort((a, b) => b.score - a.score);
    
    if (detectedEmotions.length > 0) {
      analysis.primaryEmotion = detectedEmotions[0].type;
      analysis.emotionStrength = detectedEmotions[0].score;
      analysis.emotionConfidence = Math.min(0.9, detectedEmotions[0].score);
      analysis.detectedEmotions = detectedEmotions;
      
      // Determine support needs
      analysis.needsSupport = ['negative', 'confused', 'emotional_support'].includes(analysis.primaryEmotion);
      analysis.isPositive = ['positive', 'grateful', 'curious'].includes(analysis.primaryEmotion);
      analysis.isNegative = ['negative', 'confused'].includes(analysis.primaryEmotion);
    }
    
    // Calculate overall emotional intensity
    analysis.emotionalIntensity = this.calculateEmotionalIntensity(message, detectedEmotions);
    
    return analysis;
  }
  
  calculateEmotionalIntensity(message, detectedEmotions) {
    let intensity = 0.3; // Base intensity
    
    // Emotion-based intensity
    if (detectedEmotions.length > 0) {
      intensity += detectedEmotions[0].score * 0.4;
    }
    
    // Punctuation intensity
    const exclamations = (message.match(/!/g) || []).length;
    const questions = (message.match(/\?/g) || []).length;
    intensity += (exclamations + questions) * 0.1;
    
    // Capitalization intensity
    const capsRatio = (message.match(/[A-Z]/g) || []).length / message.length;
    intensity += capsRatio * 0.2;
    
    return Math.min(1.0, intensity);
  }
  
  /**
   * Context type detection
   */
  detectContextType(message, user, room) {
    const messageLower = message.toLowerCase();
    let bestMatch = { type: 'general', confidence: 0.3 };
    
    for (const [typeName, typeConfig] of Object.entries(this.contextTypes)) {
      let confidence = 0;
      
      // Check keywords
      if (typeConfig.keywords) {
        const matchedKeywords = typeConfig.keywords.filter(keyword => 
          messageLower.includes(keyword)
        );
        confidence += (matchedKeywords.length / typeConfig.keywords.length) * 0.6;
      }
      
      // Check patterns
      if (typeConfig.patterns) {
        const matchedPatterns = typeConfig.patterns.filter(pattern => 
          pattern.test(message)
        );
        confidence += (matchedPatterns.length / typeConfig.patterns.length) * 0.4;
      }
      
      if (confidence > bestMatch.confidence) {
        bestMatch = {
          type: typeName,
          confidence: confidence,
          config: typeConfig
        };
      }
    }
    
    return bestMatch;
  }
  
  /**
   * Conversation flow analysis
   */
  analyzeConversationFlow(messageData, room) {
    const conversationState = this.getConversationState(room);
    const recentHistory = this.getRecentHistory(room, 5);
    
    const analysis = {
      currentPhase: this.identifyConversationPhase(recentHistory),
      flowPattern: this.analyzeFlowPattern(recentHistory),
      momentum: this.calculateConversationMomentum(recentHistory),
      coherence: this.calculateTopicCoherence(recentHistory),
      participationBalance: this.analyzeParticipationBalance(recentHistory),
      conversationHealth: this.assessConversationHealth(conversationState, recentHistory)
    };
    
    return analysis;
  }
  
  identifyConversationPhase(history) {
    if (history.length === 0) return 'opening';
    if (history.length <= 2) return 'opening';
    
    const lastMessage = history[history.length - 1];
    const contextType = lastMessage.analysis?.contextType?.type;
    
    if (contextType === 'farewell') return 'closing';
    if (contextType === 'greeting') return 'opening';
    if (contextType === 'question') return 'information_exchange';
    if (contextType === 'request') return 'problem_solving';
    
    // Analyze pattern over recent messages
    const recentTypes = history.slice(-3).map(h => h.analysis?.contextType?.type);
    
    if (recentTypes.includes('casual_chat')) return 'casual_conversation';
    if (recentTypes.includes('creative_collaboration')) return 'collaborative_work';
    
    return 'information_exchange'; // Default
  }
  
  analyzeFlowPattern(history) {
    if (history.length < 3) return 'insufficient_data';
    
    const messageTypes = history.map(h => h.analysis?.contextType?.type || 'unknown');
    
    // Check for ping-pong pattern (alternating types)
    let pingPong = true;
    for (let i = 2; i < messageTypes.length; i++) {
      if (messageTypes[i] === messageTypes[i-2]) {
        pingPong = false;
        break;
      }
    }
    
    if (pingPong) return 'alternating';
    
    // Check for building pattern (increasing complexity)
    const complexities = history.map(h => h.analysis?.messageAnalysis?.complexity || 0);
    const isBuilding = complexities.slice(1).every((c, i) => c >= complexities[i]);
    
    if (isBuilding) return 'building';
    
    // Check for repetitive pattern
    const uniqueTypes = new Set(messageTypes);
    if (uniqueTypes.size < messageTypes.length / 2) return 'repetitive';
    
    return 'varied';
  }
  
  calculateConversationMomentum(history) {
    if (history.length < 2) return 0.5;
    
    const timeDiffs = [];
    for (let i = 1; i < history.length; i++) {
      const diff = new Date(history[i].timestamp) - new Date(history[i-1].timestamp);
      timeDiffs.push(diff);
    }
    
    const avgTimeDiff = timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length;
    
    // Convert to momentum score (faster responses = higher momentum)
    const momentum = Math.max(0, Math.min(1, 1 - (avgTimeDiff / 60000))); // Normalize to 1 minute
    
    return momentum;
  }
  
  calculateTopicCoherence(history) {
    if (history.length < 2) return 1.0;
    
    const topics = history.map(h => h.analysis?.messageAnalysis?.topicHints || []);
    const allTopics = topics.flat();
    const uniqueTopics = new Set(allTopics);
    
    // Higher coherence = fewer unique topics relative to total mentions
    const coherence = 1 - (uniqueTopics.size / allTopics.length);
    
    return Math.max(0, Math.min(1, coherence));
  }
  
  analyzeParticipationBalance(history) {
    const participants = new Map();
    
    for (const item of history) {
      const user = item.user || 'unknown';
      participants.set(user, (participants.get(user) || 0) + 1);
    }
    
    const counts = Array.from(participants.values());
    const totalMessages = counts.reduce((a, b) => a + b, 0);
    
    // Calculate distribution entropy (higher = more balanced)
    let entropy = 0;
    for (const count of counts) {
      const probability = count / totalMessages;
      entropy -= probability * Math.log2(probability);
    }
    
    const maxEntropy = Math.log2(participants.size);
    const balance = maxEntropy > 0 ? entropy / maxEntropy : 1;
    
    return {
      participantCount: participants.size,
      balance: balance,
      dominantParticipant: this.findDominantParticipant(participants)
    };
  }
  
  findDominantParticipant(participants) {
    let maxCount = 0;
    let dominant = null;
    
    for (const [user, count] of participants) {
      if (count > maxCount) {
        maxCount = count;
        dominant = user;
      }
    }
    
    return dominant;
  }
  
  assessConversationHealth(state, history) {
    let health = 0.5; // Base health
    
    // Positive factors
    if (state.lastActivity && Date.now() - state.lastActivity < 5 * 60 * 1000) {
      health += 0.2; // Recent activity
    }
    
    if (history.length > 0) {
      const lastAnalysis = history[history.length - 1].analysis;
      if (lastAnalysis?.emotionalAnalysis?.isPositive) {
        health += 0.2; // Positive emotion
      }
      if (lastAnalysis?.contextType?.confidence > 0.7) {
        health += 0.1; // Clear context
      }
    }
    
    // Negative factors
    if (history.some(h => h.analysis?.emotionalAnalysis?.needsSupport)) {
      health -= 0.1; // Support needed
    }
    
    const momentum = this.calculateConversationMomentum(history);
    if (momentum < 0.3) {
      health -= 0.2; // Low momentum
    }
    
    return Math.max(0, Math.min(1, health));
  }
  
  /**
   * Relationship analysis
   */
  analyzeRelationship(user, message, room) {
    const participantProfile = this.getParticipantProfile(room, user);
    
    const analysis = {
      relationshipLevel: this.calculateRelationshipLevel(participantProfile),
      interactionHistory: this.getInteractionSummary(participantProfile),
      communicationStyle: this.analyzeUserCommunicationStyle(participantProfile),
      trustLevel: this.calculateTrustLevel(participantProfile),
      adaptationNeeds: this.identifyAdaptationNeeds(participantProfile),
      relationshipTrend: this.calculateRelationshipTrend(participantProfile)
    };
    
    return analysis;
  }
  
  calculateRelationshipLevel(profile) {
    if (!profile) return 0.1;
    
    let level = 0.1; // Base level for new users
    
    // Interaction count factor
    const interactions = profile.totalInteractions || 0;
    level += Math.min(0.4, interactions * 0.02);
    
    // Positive interaction factor
    const positiveRatio = (profile.positiveInteractions || 0) / Math.max(1, interactions);
    level += positiveRatio * 0.3;
    
    // Recency factor
    const timeSinceLastInteraction = Date.now() - (profile.lastInteraction || Date.now());
    const daysSince = timeSinceLastInteraction / (24 * 60 * 60 * 1000);
    const recencyFactor = Math.max(0, 1 - (daysSince / 30)); // Decay over 30 days
    level *= (0.5 + recencyFactor * 0.5);
    
    return Math.min(1.0, level);
  }
  
  getInteractionSummary(profile) {
    if (!profile) return { total: 0, recent: 0, patterns: [] };
    
    return {
      total: profile.totalInteractions || 0,
      recent: profile.recentInteractions || 0,
      positive: profile.positiveInteractions || 0,
      negative: profile.negativeInteractions || 0,
      lastSeen: profile.lastInteraction,
      commonTopics: profile.commonTopics || [],
      preferredStyle: profile.preferredCommunicationStyle || 'unknown'
    };
  }
  
  analyzeUserCommunicationStyle(profile) {
    if (!profile || !profile.messageHistory) {
      return { style: 'unknown', confidence: 0 };
    }
    
    const messages = profile.messageHistory.slice(-10); // Analyze recent messages
    
    let totalFormality = 0;
    let totalComplexity = 0;
    let totalLength = 0;
    
    for (const msg of messages) {
      totalFormality += msg.formality || 0;
      totalComplexity += msg.complexity || 0;
      totalLength += msg.length || 0;
    }
    
    const avgFormality = totalFormality / messages.length;
    const avgComplexity = totalComplexity / messages.length;
    const avgLength = totalLength / messages.length;
    
    // Classify communication style
    let style = 'balanced';
    
    if (avgFormality > 0.5 && avgComplexity > 0.6) {
      style = 'formal_detailed';
    } else if (avgFormality < -0.3 && avgLength < 50) {
      style = 'casual_brief';
    } else if (avgComplexity > 0.7) {
      style = 'analytical';
    } else if (avgLength < 30) {
      style = 'concise';
    }
    
    return {
      style: style,
      formality: avgFormality,
      complexity: avgComplexity,
      verbosity: avgLength > 100 ? 'high' : avgLength < 30 ? 'low' : 'medium',
      confidence: Math.min(0.9, messages.length / 10)
    };
  }
  
  calculateTrustLevel(profile) {
    if (!profile) return 0.5;
    
    let trust = 0.5; // Base trust level
    
    // Consistent interaction pattern increases trust
    const consistency = this.calculateInteractionConsistency(profile);
    trust += consistency * 0.2;
    
    // Positive interactions increase trust
    const positiveRatio = (profile.positiveInteractions || 0) / Math.max(1, profile.totalInteractions || 1);
    trust += positiveRatio * 0.2;
    
    // Long-term relationship increases trust
    const relationshipAge = profile.relationshipAge || 0;
    trust += Math.min(0.1, relationshipAge / (30 * 24 * 60 * 60 * 1000)); // Up to 30 days
    
    return Math.max(0.1, Math.min(1.0, trust));
  }
  
  calculateInteractionConsistency(profile) {
    // Placeholder - would analyze patterns in interaction timing, style, etc.
    return 0.5;
  }
  
  identifyAdaptationNeeds(profile) {
    const needs = [];
    
    if (!profile) return needs;
    
    const style = this.analyzeUserCommunicationStyle(profile);
    
    if (style.formality > 0.5) {
      needs.push('increase_formality');
    } else if (style.formality < -0.3) {
      needs.push('decrease_formality');
    }
    
    if (style.verbosity === 'low') {
      needs.push('be_more_concise');
    } else if (style.verbosity === 'high') {
      needs.push('provide_more_detail');
    }
    
    if (style.complexity > 0.7) {
      needs.push('match_technical_level');
    } else if (style.complexity < 0.3) {
      needs.push('simplify_language');
    }
    
    return needs;
  }
  
  calculateRelationshipTrend(profile) {
    if (!profile || !profile.interactionHistory) {
      return { direction: 'stable', confidence: 0 };
    }
    
    const recent = profile.interactionHistory.slice(-5);
    const older = profile.interactionHistory.slice(-10, -5);
    
    if (recent.length === 0) return { direction: 'stable', confidence: 0 };
    
    const recentAvgSentiment = recent.reduce((sum, interaction) => 
      sum + (interaction.sentiment || 0), 0
    ) / recent.length;
    
    const olderAvgSentiment = older.length > 0 ? 
      older.reduce((sum, interaction) => sum + (interaction.sentiment || 0), 0) / older.length : 
      recentAvgSentiment;
    
    const difference = recentAvgSentiment - olderAvgSentiment;
    
    let direction = 'stable';
    if (difference > 0.1) direction = 'improving';
    else if (difference < -0.1) direction = 'declining';
    
    return {
      direction: direction,
      magnitude: Math.abs(difference),
      confidence: Math.min(1.0, (recent.length + older.length) / 10)
    };
  }
  
  /**
   * Group dynamics analysis
   */
  analyzeGroupDynamics(messageData, room) {
    const groupState = this.getGroupState(room);
    const participants = this.getActiveParticipants(room);
    
    if (participants.length < 2) {
      return { type: 'individual', dynamics: null };
    }
    
    const analysis = {
      type: 'group',
      participantCount: participants.length,
      groupEnergy: this.calculateGroupEnergy(room),
      dominancePattern: this.analyzeGroupDominance(room),
      cohesion: this.calculateGroupCohesion(room),
      conflictLevel: this.detectGroupConflict(room),
      collaborationLevel: this.detectCollaboration(room),
      inclusionLevel: this.calculateInclusionLevel(room)
    };
    
    return analysis;
  }
  
  calculateGroupEnergy(room) {
    const recentHistory = this.getRecentHistory(room, 10);
    
    if (recentHistory.length === 0) return 0;
    
    let energy = 0;
    
    // Message frequency contributes to energy
    const timeSpan = Date.now() - new Date(recentHistory[0].timestamp).getTime();
    const messageRate = recentHistory.length / (timeSpan / 60000); // Messages per minute
    energy += Math.min(0.4, messageRate / 5);
    
    // Emotional intensity contributes to energy
    const avgEmotionalIntensity = recentHistory.reduce((sum, msg) => 
      sum + (msg.analysis?.emotionalAnalysis?.emotionalIntensity || 0), 0
    ) / recentHistory.length;
    energy += avgEmotionalIntensity * 0.3;
    
    // Participation diversity contributes to energy
    const uniqueParticipants = new Set(recentHistory.map(msg => msg.user));
    energy += Math.min(0.3, uniqueParticipants.size / 5);
    
    return Math.min(1.0, energy);
  }
  
  analyzeGroupDominance(room) {
    const recentHistory = this.getRecentHistory(room, 15);
    const messageCounts = new Map();
    
    for (const msg of recentHistory) {
      messageCounts.set(msg.user, (messageCounts.get(msg.user) || 0) + 1);
    }
    
    const totalMessages = recentHistory.length;
    const dominanceScores = new Map();
    
    for (const [user, count] of messageCounts) {
      dominanceScores.set(user, count / totalMessages);
    }
    
    const sortedDominance = Array.from(dominanceScores.entries())
      .sort((a, b) => b[1] - a[1]);
    
    return {
      mostDominant: sortedDominance[0]?.[0] || null,
      dominanceScore: sortedDominance[0]?.[1] || 0,
      distribution: Object.fromEntries(dominanceScores),
      isBalanced: sortedDominance[0]?.[1] < 0.4 // No one dominates more than 40%
    };
  }
  
  calculateGroupCohesion(room) {
    const recentHistory = this.getRecentHistory(room, 10);
    
    if (recentHistory.length < 3) return 0.5;
    
    let cohesion = 0;
    
    // Topic coherence across participants
    const topicCoherence = this.calculateTopicCoherence(recentHistory);
    cohesion += topicCoherence * 0.4;
    
    // Emotional alignment
    const emotions = recentHistory.map(msg => 
      msg.analysis?.emotionalAnalysis?.primaryEmotion || 'neutral'
    );
    const uniqueEmotions = new Set(emotions);
    const emotionalAlignment = 1 - (uniqueEmotions.size / emotions.length);
    cohesion += emotionalAlignment * 0.3;
    
    // Response patterns (people responding to each other)
    const hasResponses = this.detectResponsePatterns(recentHistory);
    cohesion += hasResponses ? 0.3 : 0;
    
    return Math.min(1.0, cohesion);
  }
  
  detectResponsePatterns(history) {
    // Simple detection: questions followed by answers from different users
    for (let i = 0; i < history.length - 1; i++) {
      const current = history[i];
      const next = history[i + 1];
      
      if (current.user !== next.user && 
          current.message.includes('?') && 
          !next.message.includes('?')) {
        return true;
      }
    }
    
    return false;
  }
  
  detectGroupConflict(room) {
    const recentHistory = this.getRecentHistory(room, 8);
    
    let conflictIndicators = 0;
    
    for (const msg of recentHistory) {
      const analysis = msg.analysis;
      
      // Negative emotions
      if (analysis?.emotionalAnalysis?.isNegative) {
        conflictIndicators++;
      }
      
      // Disagreement words
      const disagreementWords = ['no', 'wrong', 'disagree', 'but', 'however', 'actually'];
      if (disagreementWords.some(word => msg.message.toLowerCase().includes(word))) {
        conflictIndicators++;
      }
    }
    
    return Math.min(1.0, conflictIndicators / recentHistory.length);
  }
  
  detectCollaboration(room) {
    const recentHistory = this.getRecentHistory(room, 10);
    
    let collaborationIndicators = 0;
    
    for (const msg of recentHistory) {
      // Collaborative language
      const collaborativeWords = ['we', 'us', 'together', 'let\'s', 'how about', 'what if'];
      if (collaborativeWords.some(word => msg.message.toLowerCase().includes(word))) {
        collaborationIndicators++;
      }
      
      // Building on others' ideas
      const buildingWords = ['yes', 'and', 'also', 'plus', 'exactly', 'right'];
      if (buildingWords.some(word => msg.message.toLowerCase().includes(word))) {
        collaborationIndicators++;
      }
    }
    
    return Math.min(1.0, collaborationIndicators / recentHistory.length);
  }
  
  calculateInclusionLevel(room) {
    const participants = this.getActiveParticipants(room);
    const recentHistory = this.getRecentHistory(room, 15);
    
    if (participants.length < 2) return 1.0;
    
    const participationCounts = new Map();
    
    for (const msg of recentHistory) {
      participationCounts.set(msg.user, (participationCounts.get(msg.user) || 0) + 1);
    }
    
    // Calculate how evenly distributed participation is
    const totalMessages = recentHistory.length;
    const expectedPerPerson = totalMessages / participants.length;
    
    let variance = 0;
    for (const participant of participants) {
      const actualMessages = participationCounts.get(participant) || 0;
      variance += Math.pow(actualMessages - expectedPerPerson, 2);
    }
    
    const standardDeviation = Math.sqrt(variance / participants.length);
    const inclusionScore = Math.max(0, 1 - (standardDeviation / expectedPerPerson));
    
    return inclusionScore;
  }
  
  /**
   * Response recommendation generation
   */
  generateResponseRecommendation(analysis, room) {
    const recommendation = {
      shouldRespond: false,
      confidence: 0.5,
      responseStyle: this.config.responseTimingStyle,
      recommendedDelay: 2000,
      responseType: 'general',
      socialConsiderations: [],
      adaptationSuggestions: []
    };
    
    // Determine if response is needed
    const shouldRespondScore = this.calculateResponseNeed(analysis);
    recommendation.shouldRespond = shouldRespondScore > this.config.socialProtocols.responseFrequency;
    recommendation.confidence = shouldRespondScore;
    
    if (!recommendation.shouldRespond) {
      return recommendation;
    }
    
    // Determine response type
    recommendation.responseType = this.determineResponseType(analysis);
    
    // Calculate response timing
    const timing = this.calculateResponseTiming(analysis, room);
    recommendation.responseStyle = timing.style;
    recommendation.recommendedDelay = timing.delay;
    
    // Add social considerations
    recommendation.socialConsiderations = this.generateSocialConsiderations(analysis);
    
    // Add adaptation suggestions
    if (analysis.relationshipAnalysis) {
      recommendation.adaptationSuggestions = analysis.relationshipAnalysis.adaptationNeeds;
    }
    
    return recommendation;
  }
  
  calculateResponseNeed(analysis) {
    let score = this.config.socialProtocols.responseFrequency; // Base score
    
    // Context type modifiers
    if (analysis.contextType) {
      const contextConfig = analysis.contextType.config;
      if (contextConfig?.requiresAction) score += 0.3;
      if (contextConfig?.requiresEmpathy) score += 0.3;
      if (contextConfig?.requiresKnowledge) score += 0.2;
      
      score *= analysis.contextType.confidence;
    }
    
    // Directedness modifiers
    if (analysis.messageAnalysis?.directedness?.isDirectlyAddressed) {
      score += 0.4;
    } else if (analysis.messageAnalysis?.directedness?.isIndirectlyAddressed) {
      score += 0.2;
    }
    
    // Emotional modifiers
    if (analysis.emotionalAnalysis) {
      if (analysis.emotionalAnalysis.needsSupport) score += 0.3;
      if (analysis.emotionalAnalysis.isPositive) score += 0.1;
    }
    
    // Urgency modifiers
    if (analysis.messageAnalysis?.urgency > 0.7) {
      score += 0.2;
    }
    
    // Relationship modifiers
    if (analysis.relationshipAnalysis) {
      score += analysis.relationshipAnalysis.relationshipLevel * 0.2;
    }
    
    // Group dynamics modifiers
    if (analysis.groupAnalysis?.type === 'group') {
      if (analysis.groupAnalysis.conflictLevel > 0.5) score += 0.2;
      if (analysis.groupAnalysis.groupEnergy < 0.3) score += 0.1;
    }
    
    return Math.min(1.0, score);
  }
  
  determineResponseType(analysis) {
    // Priority order for response type determination
    
    if (analysis.emotionalAnalysis?.needsSupport) {
      return 'emotional_support';
    }
    
    if (analysis.contextType?.type === 'question') {
      return 'informational';
    }
    
    if (analysis.contextType?.type === 'request') {
      return 'action_oriented';
    }
    
    if (analysis.contextType?.type === 'compliment') {
      return 'acknowledgment';
    }
    
    if (analysis.contextType?.type === 'greeting') {
      return 'social_greeting';
    }
    
    if (analysis.contextType?.type === 'farewell') {
      return 'social_farewell';
    }
    
    if (analysis.conversationAnalysis?.currentPhase === 'collaborative_work') {
      return 'collaborative';
    }
    
    if (analysis.groupAnalysis?.conflictLevel > 0.5) {
      return 'conflict_resolution';
    }
    
    return 'conversational';
  }
  
  calculateResponseTiming(analysis, room) {
    let baseStyle = this.config.responseTimingStyle;
    const timingConfig = this.timingConfigs[baseStyle];
    
    // Determine appropriate timing style based on context
    if (analysis.messageAnalysis?.urgency > 0.7) {
      baseStyle = 'immediate';
    } else if (analysis.emotionalAnalysis?.needsSupport) {
      baseStyle = 'contemplative';
    } else if (analysis.contextType?.type === 'casual_chat') {
      baseStyle = 'natural';
    }
    
    const config = this.timingConfigs[baseStyle];
    
    // Calculate base delay
    const baseDelay = config.baseDelay.min + 
      Math.random() * (config.baseDelay.max - config.baseDelay.min);
    
    // Apply context modifiers
    let finalDelay = baseDelay;
    
    if (analysis.messageAnalysis?.complexity > 0.7) {
      finalDelay *= (config.contextModifiers.complex_question || 1.2);
    }
    
    if (analysis.emotionalAnalysis?.needsSupport) {
      finalDelay *= (config.contextModifiers.emotional_support || 1.0);
    }
    
    if (analysis.contextType?.type === 'casual_chat') {
      finalDelay *= (config.contextModifiers.casual_chat || 0.9);
    }
    
    // Apply variability
    const variability = 1 + (Math.random() - 0.5) * 2 * config.variabilityFactor;
    finalDelay *= variability;
    
    return {
      style: baseStyle,
      delay: Math.round(finalDelay)
    };
  }
  
  generateSocialConsiderations(analysis) {
    const considerations = [];
    
    if (analysis.emotionalAnalysis?.needsSupport) {
      considerations.push('provide_emotional_support');
    }
    
    if (analysis.relationshipAnalysis?.relationshipLevel < 0.3) {
      considerations.push('build_relationship');
    }
    
    if (analysis.groupAnalysis?.type === 'group') {
      if (analysis.groupAnalysis.dominancePattern?.isBalanced === false) {
        considerations.push('encourage_balanced_participation');
      }
      
      if (analysis.groupAnalysis.conflictLevel > 0.5) {
        considerations.push('mediate_conflict');
      }
      
      if (analysis.groupAnalysis.inclusionLevel < 0.5) {
        considerations.push('promote_inclusion');
      }
    }
    
    if (analysis.messageAnalysis?.formality > 0.5) {
      considerations.push('maintain_formal_tone');
    } else if (analysis.messageAnalysis?.formality < -0.3) {
      considerations.push('use_casual_tone');
    }
    
    return considerations;
  }
  
  /**
   * State management and utility methods
   */
  getConversationState(room) {
    if (!this.conversationStates.has(room)) {
      this.conversationStates.set(room, {
        startTime: Date.now(),
        lastActivity: Date.now(),
        messageCount: 0,
        participantCount: 0,
        currentPhase: 'opening',
        topics: new Set(),
        dominantEmotion: 'neutral',
        energyLevel: 0.5
      });
    }
    return this.conversationStates.get(room);
  }
  
  getParticipantProfile(room, user) {
    if (!this.participantProfiles.has(room)) {
      this.participantProfiles.set(room, new Map());
    }
    
    const roomProfiles = this.participantProfiles.get(room);
    
    if (!roomProfiles.has(user)) {
      roomProfiles.set(user, {
        username: user,
        joinTime: Date.now(),
        lastInteraction: Date.now(),
        totalInteractions: 0,
        messageHistory: [],
        emotionalProfile: [],
        communicationStyle: {},
        relationshipLevel: 0.1,
        positiveInteractions: 0,
        negativeInteractions: 0,
        commonTopics: [],
        preferredCommunicationStyle: 'unknown'
      });
    }
    
    return roomProfiles.get(user);
  }
  
  getRecentHistory(room, count = 10) {
    const history = this.conversationHistory.get(room) || [];
    return history.slice(-count);
  }
  
  getActiveParticipants(room, timeWindow = 10 * 60 * 1000) { // 10 minutes
    const cutoff = Date.now() - timeWindow;
    const history = this.getRecentHistory(room, 50);
    
    const activeUsers = new Set();
    
    for (const msg of history) {
      if (new Date(msg.timestamp).getTime() > cutoff) {
        activeUsers.add(msg.user);
      }
    }
    
    return Array.from(activeUsers);
  }
  
  getGroupState(room) {
    // Placeholder for group-specific state
    return {
      room: room,
      activeParticipants: this.getActiveParticipants(room),
      lastGroupEvent: null,
      groupMood: 'neutral'
    };
  }
  
  updateConversationState(room, messageData, analysis) {
    const state = this.getConversationState(room);
    
    state.lastActivity = Date.now();
    state.messageCount++;
    
    // Update topics
    if (analysis.messageAnalysis?.topicHints) {
      for (const topic of analysis.messageAnalysis.topicHints) {
        state.topics.add(topic);
      }
    }
    
    // Update dominant emotion
    if (analysis.emotionalAnalysis?.primaryEmotion) {
      state.dominantEmotion = analysis.emotionalAnalysis.primaryEmotion;
    }
    
    // Update current phase
    if (analysis.conversationAnalysis?.currentPhase) {
      state.currentPhase = analysis.conversationAnalysis.currentPhase;
    }
    
    // Update energy level
    if (analysis.groupAnalysis?.groupEnergy !== undefined) {
      state.energyLevel = analysis.groupAnalysis.groupEnergy;
    }
    
    this.conversationStates.set(room, state);
  }
  
  updateParticipantProfile(room, user, messageData, analysis) {
    const profile = this.getParticipantProfile(room, user);
    
    profile.lastInteraction = Date.now();
    profile.totalInteractions++;
    
    // Update message history
    profile.messageHistory.push({
      message: messageData.message,
      timestamp: messageData.timestamp,
      length: messageData.message.length,
      complexity: analysis.messageAnalysis?.complexity || 0,
      formality: analysis.messageAnalysis?.formality || 0,
      emotionalTone: analysis.emotionalAnalysis?.primaryEmotion || 'neutral'
    });
    
    // Maintain history size
    if (profile.messageHistory.length > 20) {
      profile.messageHistory = profile.messageHistory.slice(-20);
    }
    
    // Update emotional profile
    if (analysis.emotionalAnalysis) {
      profile.emotionalProfile.push({
        emotion: analysis.emotionalAnalysis.primaryEmotion,
        intensity: analysis.emotionalAnalysis.emotionalIntensity,
        timestamp: Date.now()
      });
      
      // Maintain emotional profile size
      if (profile.emotionalProfile.length > 15) {
        profile.emotionalProfile = profile.emotionalProfile.slice(-15);
      }
      
      // Track positive/negative interactions
      if (analysis.emotionalAnalysis.isPositive) {
        profile.positiveInteractions++;
      } else if (analysis.emotionalAnalysis.isNegative) {
        profile.negativeInteractions++;
      }
    }
    
    // Update common topics
    if (analysis.messageAnalysis?.topicHints) {
      for (const topic of analysis.messageAnalysis.topicHints) {
        if (!profile.commonTopics.includes(topic)) {
          profile.commonTopics.push(topic);
        }
      }
      
      // Keep only top 10 topics
      if (profile.commonTopics.length > 10) {
        profile.commonTopics = profile.commonTopics.slice(-10);
      }
    }
    
    // Update communication style
    if (analysis.relationshipAnalysis?.communicationStyle) {
      profile.preferredCommunicationStyle = analysis.relationshipAnalysis.communicationStyle.style;
    }
    
    // Update relationship level
    if (analysis.relationshipAnalysis?.relationshipLevel) {
      profile.relationshipLevel = analysis.relationshipAnalysis.relationshipLevel;
    }
  }
  
  addToConversationHistory(room, messageData, analysis) {
    if (!this.conversationHistory.has(room)) {
      this.conversationHistory.set(room, []);
    }
    
    const history = this.conversationHistory.get(room);
    
    history.push({
      ...messageData,
      analysis: analysis
    });
    
    // Maintain history size
    if (history.length > this.config.maxConversationHistory) {
      this.conversationHistory.set(room, history.slice(-this.config.maxConversationHistory));
    }
  }
  
  calculateAnalysisConfidence(analysis) {
    let confidence = 0.5; // Base confidence
    
    // Context type confidence
    if (analysis.contextType) {
      confidence += analysis.contextType.confidence * 0.3;
    }
    
    // Emotional analysis confidence
    if (analysis.emotionalAnalysis) {
      confidence += analysis.emotionalAnalysis.emotionConfidence * 0.2;
    }
    
    // Relationship analysis confidence
    if (analysis.relationshipAnalysis) {
      confidence += analysis.relationshipAnalysis.trustLevel * 0.2;
    }
    
    // Message clarity contributes to confidence
    if (analysis.messageAnalysis) {
      const clarity = 1 - analysis.messageAnalysis.complexity;
      confidence += clarity * 0.1;
    }
    
    // Group analysis confidence
    if (analysis.groupAnalysis && analysis.groupAnalysis.type === 'group') {
      confidence += 0.1; // Group context provides additional confidence
    }
    
    return Math.min(1.0, confidence);
  }
  
  /**
   * Learning and adaptation
   */
  learnFromInteraction(messageData, analysis) {
    // Track patterns for future improvement
    const pattern = {
      contextType: analysis.contextType?.type,
      emotionalTone: analysis.emotionalAnalysis?.primaryEmotion,
      responseNeeded: analysis.responseRecommendation.shouldRespond,
      userStyle: analysis.relationshipAnalysis?.communicationStyle?.style,
      timestamp: Date.now()
    };
    
    const patternKey = `${pattern.contextType}_${pattern.emotionalTone}_${pattern.userStyle}`;
    
    if (!this.socialPatterns.has(patternKey)) {
      this.socialPatterns.set(patternKey, {
        pattern: pattern,
        occurrences: 0,
        successRate: 0,
        lastSeen: Date.now()
      });
    }
    
    const patternData = this.socialPatterns.get(patternKey);
    patternData.occurrences++;
    patternData.lastSeen = Date.now();
    
    // Track for later success evaluation
    this.pendingInteractions = this.pendingInteractions || [];
    this.pendingInteractions.push({
      messageData: messageData,
      analysis: analysis,
      patternKey: patternKey,
      timestamp: Date.now()
    });
    
    // Clean up old pending interactions
    this.pendingInteractions = this.pendingInteractions.filter(
      interaction => Date.now() - interaction.timestamp < 5 * 60 * 1000 // 5 minutes
    );
  }
  
  trackInteractionSuccess(messageData, userFeedback) {
    // Method to be called when we receive feedback about our responses
    // This would update success rates for patterns
    
    if (!this.pendingInteractions) return;
    
    const recentInteraction = this.pendingInteractions.find(
      interaction => interaction.messageData.user === messageData.user &&
                    Date.now() - interaction.timestamp < 2 * 60 * 1000 // 2 minutes
    );
    
    if (recentInteraction) {
      const patternData = this.socialPatterns.get(recentInteraction.patternKey);
      if (patternData) {
        // Update success rate based on feedback
        const newSuccessRate = (patternData.successRate * (patternData.occurrences - 1) + 
                              (userFeedback.positive ? 1 : 0)) / patternData.occurrences;
        patternData.successRate = newSuccessRate;
        
        this.performanceMetrics.successfulPredictions++;
      }
    }
  }
  
  /**
   * Maintenance and optimization
   */
  startMaintenanceTasks() {
    // Cache cleanup every 2 minutes
    setInterval(() => {
      this.cleanupCache();
    }, 2 * 60 * 1000);
    
    // Data optimization every 30 minutes
    setInterval(() => {
      this.optimizeDataStructures();
    }, 30 * 60 * 1000);
    
    // Performance reporting every hour
    setInterval(() => {
      this.reportPerformanceMetrics();
    }, 60 * 60 * 1000);
    
    console.log('🔧 Social context maintenance tasks started');
  }
  
  cleanupCache() {
    const now = Date.now();
    
    for (const [key, value] of this.analysisCache.entries()) {
      if (now - value.analysisTimestamp > this.cacheTimeout) {
        this.analysisCache.delete(key);
      }
    }
  }
  
  optimizeDataStructures() {
    // Clean up old conversation states
    const cutoff = Date.now() - (24 * 60 * 60 * 1000); // 24 hours
    
    for (const [room, state] of this.conversationStates.entries()) {
      if (state.lastActivity < cutoff) {
        this.conversationStates.delete(room);
      }
    }
    
    // Clean up old participant profiles
    for (const [room, profiles] of this.participantProfiles.entries()) {
      for (const [user, profile] of profiles.entries()) {
        if (profile.lastInteraction < cutoff) {
          profiles.delete(user);
        }
      }
      
      if (profiles.size === 0) {
        this.participantProfiles.delete(room);
      }
    }
    
    // Clean up old conversation history
    for (const [room, history] of this.conversationHistory.entries()) {
      const filteredHistory = history.filter(msg => 
        new Date(msg.timestamp).getTime() > cutoff
      );
      
      if (filteredHistory.length === 0) {
        this.conversationHistory.delete(room);
      } else {
        this.conversationHistory.set(room, filteredHistory);
      }
    }
    
    console.log('🔧 Data structures optimized');
  }
  
  updatePerformanceMetrics(analysis) {
    // Update average analysis time
    const totalTime = this.performanceMetrics.averageAnalysisTime * 
                     (this.performanceMetrics.analysesPerformed - 1);
    this.performanceMetrics.averageAnalysisTime = 
      (totalTime + analysis.processingTime) / this.performanceMetrics.analysesPerformed;
    
    // Update cache hit rate (calculated in analyzeMessage)
    if (!analysis.fromCache) {
      this.performanceMetrics.cacheHitRate = (this.performanceMetrics.cacheHitRate * 0.9) + (0.1 * 0);
    }
  }
  
  reportPerformanceMetrics() {
    console.log('📊 Social Context Performance Report:');
    console.log(`   Analyses performed: ${this.performanceMetrics.analysesPerformed}`);
    console.log(`   Average analysis time: ${this.performanceMetrics.averageAnalysisTime.toFixed(2)}ms`);
    console.log(`   Cache hit rate: ${(this.performanceMetrics.cacheHitRate * 100).toFixed(1)}%`);
    console.log(`   Active conversations: ${this.conversationStates.size}`);
    console.log(`   Tracked participants: ${Array.from(this.participantProfiles.values()).reduce((sum, profiles) => sum + profiles.size, 0)}`);
  }
  
  /**
   * Utility methods
   */
  generateCacheKey(messageData, room) {
    // Create a cache key based on message content and context
    const content = messageData.message.substring(0, 50); // First 50 chars
    const user = messageData.user;
    const context = `${room}_${this.getActiveParticipants(room).length}`;
    
    return `${user}_${content}_${context}`.replace(/\s+/g, '_');
  }
  
  /**
   * Public API methods
   */
  getSocialContextStatus() {
    return {
      configuration: {
        primaryDomain: this.config.primaryDomain,
        interactionStyle: this.config.interactionStyle,
        analysisDepth: this.config.analysisDepth,
        enabledFeatures: {
          emotionalAnalysis: this.config.enableEmotionalAnalysis,
          relationshipTracking: this.config.enableRelationshipTracking,
          conversationFlow: this.config.enableConversationFlow,
          groupDynamics: this.config.enableGroupDynamics,
          socialLearning: this.config.enableSocialLearning
        }
      },
      
      currentState: {
        activeConversations: this.conversationStates.size,
        trackedParticipants: Array.from(this.participantProfiles.values())
          .reduce((sum, profiles) => sum + profiles.size, 0),
        cachedAnalyses: this.analysisCache.size,
        learnedPatterns: this.socialPatterns.size
      },
      
      performance: this.performanceMetrics,
      
      lastActivity: Math.max(
        ...Array.from(this.conversationStates.values()).map(state => state.lastActivity)
      )
    };
  }
  
  getConversationSummary(room) {
    const state = this.getConversationState(room);
    const history = this.getRecentHistory(room, 10);
    const participants = this.getActiveParticipants(room);
    
    return {
      room: room,
      currentPhase: state.currentPhase,
      messageCount: state.messageCount,
      participantCount: participants.length,
      participants: participants,
      topics: Array.from(state.topics),
      dominantEmotion: state.dominantEmotion,
      energyLevel: state.energyLevel,
      recentMessages: history.length,
      conversationHealth: this.assessConversationHealth(state, history)
    };
  }
  
  getUserSocialProfile(user, room = null) {
    if (room) {
      return this.getParticipantProfile(room, user);
    }
    
    // Aggregate profile across all rooms
    const profiles = [];
    
    for (const roomProfiles of this.participantProfiles.values()) {
      if (roomProfiles.has(user)) {
        profiles.push(roomProfiles.get(user));
      }
    }
    
    if (profiles.length === 0) return null;
    
    // Aggregate the profiles
    return {
      username: user,
      totalInteractions: profiles.reduce((sum, p) => sum + p.totalInteractions, 0),
      averageRelationshipLevel: profiles.reduce((sum, p) => sum + p.relationshipLevel, 0) / profiles.length,
      commonTopics: [...new Set(profiles.flatMap(p => p.commonTopics))],
      dominantEmotionalTone: this.findDominantEmotion(profiles),
      activeInRooms: profiles.length
    };
  }
  
  findDominantEmotion(profiles) {
    const emotionCounts = {};
    
    for (const profile of profiles) {
      for (const emotion of profile.emotionalProfile || []) {
        emotionCounts[emotion.emotion] = (emotionCounts[emotion.emotion] || 0) + 1;
      }
    }
    
    let dominant = 'neutral';
    let maxCount = 0;
    
    for (const [emotion, count] of Object.entries(emotionCounts)) {
      if (count > maxCount) {
        maxCount = count;
        dominant = emotion;
      }
    }
    
    return dominant;
  }
  
  // Configuration methods
  updateConfiguration(newConfig) {
    this.config = { ...this.config, ...newConfig };
    
    // Reinitialize components that depend on configuration
    this.contextTypes = this.initializeContextTypes();
    this.emotionalPatterns = this.initializeEmotionalPatterns();
    this.conversationPatterns = this.initializeConversationPatterns();
    
    console.log('⚙️ Social context configuration updated');
  }
  
  addCustomContextType(name, config) {
    this.contextTypes[name] = config;
    console.log(`🎭 Added custom context type: ${name}`);
  }
  
  addCustomEmotionalPattern(name, pattern) {
    this.emotionalPatterns[name] = pattern;
    console.log(`😊 Added custom emotional pattern: ${name}`);
  }
}

module.exports = GenericAISocialContext;