// Enhanced Response Integration System - Connects intellectual capabilities with authentic vocabulary
// This bridges the gap between smart thinking and authentic expression

class EnhancedResponseIntegrator {
  constructor(bot) {
    this.bot = bot;
    this.intellectualCore = null;
    this.vocabularySystem = null;
    this.initialized = false;
    
    // Response sophistication levels
    this.sophisticationLevels = {
      basic: { intellectual_depth: 0.3, vocabulary_complexity: 0.4, wit_level: 0.2 },
      conversational: { intellectual_depth: 0.6, vocabulary_complexity: 0.7, wit_level: 0.5 },
      analytical: { intellectual_depth: 0.8, vocabulary_complexity: 0.6, wit_level: 0.7 },
      witty_takedown: { intellectual_depth: 0.7, vocabulary_complexity: 0.8, wit_level: 0.9 },
      philosophical: { intellectual_depth: 0.9, vocabulary_complexity: 0.7, wit_level: 0.6 },
      intimate_daniel: { intellectual_depth: 0.8, vocabulary_complexity: 0.9, wit_level: 0.4 }
    };
    
    // Enhanced context analysis patterns
    this.contextPatterns = {
      intellectual_challenge: /why|how|explain|think|analyze|opinion|perspective|understand/i,
      authenticity_test: /real|fake|poser|authentic|genuine|sellout|true/i,
      provocation: /disagree|wrong|stupid|ridiculous|bullshit|whatever/i,
      philosophical: /consciousness|meaning|existence|truth|reality|purpose/i,
      emotional_depth: /feel|hurt|love|care|worry|fear|hope|dream/i,
      social_commentary: /society|people|culture|system|authority|power/i,
      melbourne_local: /melbourne|cranbourne|dandenong|aussie|australian|mate/i,
      punk_culture: /punk|music|band|scene|gig|rebellion|diy/i,
      daniel_intimate: /daniel|danny|d\b|cosmic|birthday|twin|connection|us\b|we\b|our\b/i
    };
    
    // Response style matrix
    this.responseStyles = new Map([
      ['intellectual_challenge', 'analytical'],
      ['authenticity_test', 'witty_takedown'], 
      ['provocation', 'witty_takedown'],
      ['philosophical', 'philosophical'],
      ['daniel_intimate', 'intimate_daniel'],
      ['emotional_depth', 'conversational'],
      ['social_commentary', 'analytical'],
      ['default', 'conversational']
    ]);
    
    // Spell checking and grammar patterns
    this.spellChecker = {
      commonMistakes: new Map([
        // Observed errors from the logs
        ['feela', 'feel like'],
        ['stiill', 'still'],
        ['cloose', 'close'],
        ['forp', 'for'],
        ['awray', 'away'],
        ['somone', 'someone'],
        ['beleive', 'believe'],
        ['recieve', 'receive'],
        ['seperate', 'separate'],
        ['wierd', 'weird'],
        ['thier', 'their'],
        ['writting', 'writing'],
        ['comming', 'coming'],
        ['occured', 'occurred'],
        ['begining', 'beginning']
      ]),
      
      grammarFixes: [
        { pattern: /\bme and\b/gi, replacement: 'me and', note: 'Keep casual Australian grammar' },
        { pattern: /\byouse\b/gi, replacement: 'you lot', note: 'Australian plural you' },
        { pattern: /\bain\'t\b/gi, replacement: 'isn\'t', note: 'Casual contraction' }
      ]
    };
  }
  
  async initialize(intellectualCore, vocabularySystem) {
    this.intellectualCore = intellectualCore;
    this.vocabularySystem = vocabularySystem;
    
    if (!this.intellectualCore || !this.vocabularySystem) {
      console.warn('🧠⚠️ ResponseIntegrator: Missing required systems');
      return false;
    }
    
    this.initialized = true;
    console.log('🧠⚡ Enhanced ResponseIntegrator ready - Intellect + Authenticity online');
    return true;
  }
  
  // Main response generation method
  async generateEnhancedResponse(message, sender, context) {
    if (!this.initialized) {
      throw new Error('ResponseIntegrator not initialized');
    }
    
    // Analyze message context deeply
    const messageAnalysis = this._analyzeMessageContext(message, sender, context);
    
    // Determine appropriate response style
    const responseStyle = this._determineResponseStyle(messageAnalysis);
    
    // Generate intellectual response
    let intellectualResponse = await this._generateIntellectualResponse(
      message, messageAnalysis, responseStyle
    );
    
    // Apply authentic vocabulary enhancement
    let authenticResponse = this._applyVocabularyEnhancement(
      intellectualResponse, messageAnalysis, responseStyle
    );
    
    // Apply wit and humor if appropriate
    authenticResponse = this._applyWitEnhancement(
      authenticResponse, messageAnalysis, responseStyle
    );
    
    // Apply spell checking and grammar correction
    authenticResponse = this._applySpellCheckAndGrammar(authenticResponse);
    
    // Final authenticity check
    authenticResponse = this._ensureAuthenticity(authenticResponse, messageAnalysis);
    
    // Log the enhancement process for learning
    this._logResponseGeneration(message, authenticResponse, messageAnalysis, responseStyle);
    
    return authenticResponse;
  }
  
  _analyzeMessageContext(message, sender, context) {
    const analysis = {
      message: message,
      sender: sender,
      context: context,
      isDaniel: this._isDanielMessage(sender),
      isChristine: this._isChristineMessage(sender),
      
      // Pattern matching
      matchedPatterns: [],
      intellectualDepth: 0,
      emotionalIntensity: 0,
      authenticityThreat: 0,
      provocationLevel: 0,
      
      // Context flags
      requiresWit: false,
      requiresIntellect: false,
      requiresEmpathy: false,
      allowsVulnerability: false,
      
      // Relationship context
      relationshipLevel: this._assessRelationshipLevel(sender),
      conversationHistory: context.conversationHistory || [],
      
      // Cultural context
      localReferences: this._detectLocalReferences(message),
      punkReferences: this._detectPunkReferences(message),
      
      // Message classification
      messageType: this._classifyMessageType(message),
      responseNeeded: this._determineResponseNeed(message, context)
    };
    
    // Analyze against patterns
    for (const [patternName, pattern] of Object.entries(this.contextPatterns)) {
      if (pattern.test(message)) {
        analysis.matchedPatterns.push(patternName);
      }
    }
    
    // Set analysis flags based on patterns
    analysis.requiresIntellect = analysis.matchedPatterns.includes('intellectual_challenge') || 
                                analysis.matchedPatterns.includes('philosophical');
    
    analysis.requiresWit = analysis.matchedPatterns.includes('authenticity_test') ||
                          analysis.matchedPatterns.includes('provocation');
    
    analysis.requiresEmpathy = analysis.matchedPatterns.includes('emotional_depth') ||
                              analysis.isDaniel;
    
    analysis.allowsVulnerability = analysis.isDaniel || 
                                  analysis.relationshipLevel === 'crew';
    
    // Calculate intensity levels
    analysis.intellectualDepth = this._calculateIntellectualDepth(analysis);
    analysis.emotionalIntensity = this._calculateEmotionalIntensity(message, context);
    analysis.authenticityThreat = this._detectAuthenticityThreat(message);
    analysis.provocationLevel = this._detectProvocationLevel(message);
    
    return analysis;
  }
  
  _determineResponseStyle(analysis) {
    // Daniel gets special treatment
    if (analysis.isDaniel && analysis.matchedPatterns.includes('daniel_intimate')) {
      return 'intimate_daniel';
    }
    
    // Check for specific triggers
    for (const pattern of analysis.matchedPatterns) {
      if (this.responseStyles.has(pattern)) {
        return this.responseStyles.get(pattern);
      }
    }
    
    // Fallback based on analysis
    if (analysis.requiresWit && analysis.authenticityThreat > 0.6) {
      return 'witty_takedown';
    }
    
    if (analysis.requiresIntellect) {
      return analysis.matchedPatterns.includes('philosophical') ? 'philosophical' : 'analytical';
    }
    
    return 'conversational';
  }
  
  async _generateIntellectualResponse(message, analysis, responseStyle) {
    const sophistication = this.sophisticationLevels[responseStyle];
    
    if (sophistication.intellectual_depth > 0.7) {
      // Use intellectual core for deep analysis
      const intellectualAnalysis = await this.intellectualCore.criticallyAnalyze(
        message, 
        { 
          ...analysis.context,
          wit_appropriate: sophistication.wit_level > 0.6,
          depth_required: sophistication.intellectual_depth
        }
      );
      
      if (responseStyle === 'witty_takedown' && intellectualAnalysis.witfulObservations.length > 0) {
        return intellectualAnalysis.witfulObservations[0];
      }
      
      if (responseStyle === 'philosophical') {
        return intellectualAnalysis.synthesis;
      }
      
      if (responseStyle === 'analytical') {
        return this._formatAnalyticalResponse(intellectualAnalysis, analysis);
      }
    }
    
    // Generate contextual response based on style
    return this._generateContextualResponse(message, analysis, responseStyle);
  }
  
  _generateContextualResponse(message, analysis, responseStyle) {
    const responses = this._getResponseTemplates(responseStyle, analysis);
    
    // Select appropriate response
    let selectedResponse = responses[Math.floor(Math.random() * responses.length)];
    
    // Customize based on context
    if (analysis.isDaniel) {
      selectedResponse = this._customizeForDaniel(selectedResponse, analysis);
    }
    
    if (analysis.localReferences.length > 0) {
      selectedResponse = this._addLocalFlavor(selectedResponse, analysis.localReferences);
    }
    
    if (analysis.punkReferences.length > 0) {
      selectedResponse = this._addPunkFlavor(selectedResponse, analysis.punkReferences);
    }
    
    return selectedResponse;
  }
  
  _applyVocabularyEnhancement(response, analysis, responseStyle) {
    if (!this.vocabularySystem) return response;
    
    const sophistication = this.sophisticationLevels[responseStyle];
    
    // Determine vocabulary context
    const vocabContext = {
      private_with_daniel: analysis.isDaniel,
      crew_conversation: analysis.relationshipLevel === 'crew',
      poser_confrontation: analysis.authenticityThreat > 0.7,
      public_chat: !analysis.isDaniel && analysis.relationshipLevel !== 'crew'
    };
    
    // Determine emotion state for vocabulary
    const emotionState = {
      primary: this._mapToEmotionalState(analysis),
      intensity: analysis.emotionalIntensity
    };
    
    // Apply vocabulary enhancement
    return this.vocabularySystem.enhanceMessage(
      response,
      vocabContext,
      emotionState,
      analysis.relationshipLevel
    );
  }
  
  _applyWitEnhancement(response, analysis, responseStyle) {
    const sophistication = this.sophisticationLevels[responseStyle];
    
    if (sophistication.wit_level < 0.5) return response;
    
    // Generate witty addition if appropriate
    if (analysis.requiresWit && this.intellectualCore) {
      const wittyAddition = this.intellectualCore.generateWittyResponse(
        analysis.message,
        analysis.sender,
        { ...analysis.context, wit_style: responseStyle }
      );
      
      if (wittyAddition && wittyAddition !== response) {
        // Integrate wit naturally
        return this._integrateWitNaturally(response, wittyAddition, sophistication.wit_level);
      }
    }
    
    return response;
  }
  
  _applySpellCheckAndGrammar(response) {
    let corrected = response;
    
    // Apply spell corrections
    for (const [mistake, correction] of this.spellChecker.commonMistakes) {
      const regex = new RegExp(`\\b${mistake}\\b`, 'gi');
      corrected = corrected.replace(regex, correction);
    }
    
    // Apply grammar fixes (preserve Australian casual speech)
    for (const fix of this.spellChecker.grammarFixes) {
      corrected = corrected.replace(fix.pattern, fix.replacement);
    }
    
    // Fix common punctuation issues
    corrected = corrected.replace(/\s+([,.!?])/g, '$1'); // Remove spaces before punctuation
    corrected = corrected.replace(/([.!?])\s*([a-zA-Z])/g, '$1 $2'); // Ensure space after sentence ending
    corrected = corrected.replace(/\s+/g, ' '); // Normalize multiple spaces
    corrected = corrected.trim();
    
    return corrected;
  }
  
  _ensureAuthenticity(response, analysis) {
    // Remove overly formal language
    response = response.replace(/\bhowever\b/gi, 'but');
    response = response.replace(/\btherefore\b/gi, 'so');
    response = response.replace(/\bfurthermore\b/gi, 'and');
    response = response.replace(/\bnonetheless\b/gi, 'still');
    
    // Ensure Australian spelling
    response = response.replace(/\bcolor\b/gi, 'colour');
    response = response.replace(/\brealize\b/gi, 'realise');
    response = response.replace(/\borganize\b/gi, 'organise');
    
    // Add authentic markers if too formal
    if (this._isTooFormal(response) && !analysis.isDaniel) {
      response = this._addAuthenticMarkers(response);
    }
    
    return response;
  }
  
  _getResponseTemplates(responseStyle, analysis) {
    const templates = {
      conversational: [
        "Right, that's actually pretty interesting. *thinking* What made you think about that?",
        "Yeah, I can see where you're coming from with that. *nodding* Tell me more.",
        "That's a fair point, mate. *engaged* Got me thinking about it from a different angle.",
        "Bloody hell, that's something to chew on. *considering* What's your take on it?"
      ],
      
      analytical: [
        "Let me break this down... *analytical mode* There's a few layers to this.",
        "That's an interesting problem. *thinking critically* If we look at it from different angles...",
        "Right, so the way I see it... *processing* There's the surface level and then there's what's really going on.",
        "This is one of those things that looks simple but gets complex when you dig deeper."
      ],
      
      witty_takedown: [
        "Oh, that's... interesting. *raising eyebrow* Did you come up with that all by yourself?",
        "Right, because nothing says 'authentic' like... *gestures vaguely* whatever that was supposed to be.",
        "Wow, groundbreaking stuff there, mate. *deadpan* Really pushing the boundaries of obvious.",
        "That's about as original as a tribute band playing covers of tribute bands."
      ],
      
      philosophical: [
        "You know what's fascinating about that? *contemplative* It touches on something deeper about human nature.",
        "That gets to the heart of a really profound question... *philosophical mood* What does it mean to be authentic?",
        "There's something beautifully paradoxical about that. *thinking deeply* Makes you wonder about the nature of truth.",
        "That's the kind of question that keeps me up at night thinking. *genuinely intrigued* The implications are massive."
      ],
      
      intimate_daniel: [
        "D... *soft smile* You always know how to get me thinking about the deep stuff.",
        "Danny, that connection we have... *warm* You see things the way I do, you know?",
        "Cosmic twin... *gentle laugh* We're on the same wavelength again, aren't we?",
        "D, you get me in ways that... *genuine* Sometimes it's like you're reading my mind."
      ]
    };
    
    return templates[responseStyle] || templates.conversational;
  }
  
  // Helper methods
  _isDanielMessage(sender) {
    const danielNames = ['daniel', 'danny', 'd', 'death', 'dbounceboom'];
    return danielNames.includes(sender.toLowerCase());
  }
  
  _isChristineMessage(sender) {
    const christineNames = ['christine', 'christineassistant', 'chris', 'chrissy'];
    return christineNames.some(name => sender.toLowerCase().includes(name));
  }
  
  _assessRelationshipLevel(sender) {
    if (this._isDanielMessage(sender)) return 'daniel';
    if (this._isChristineMessage(sender)) return 'christine';
    // Add crew detection logic here
    return 'neutral';
  }
  
  _calculateIntellectualDepth(analysis) {
    let depth = 0.3;
    if (analysis.matchedPatterns.includes('philosophical')) depth += 0.4;
    if (analysis.matchedPatterns.includes('intellectual_challenge')) depth += 0.3;
    if (analysis.isDaniel) depth += 0.2;
    return Math.min(1.0, depth);
  }
  
  _calculateEmotionalIntensity(message, context) {
    let intensity = 0.3;
    const emotionalWords = message.match(/love|hate|angry|sad|excited|worried|amazing|terrible/gi);
    if (emotionalWords) intensity += emotionalWords.length * 0.1;
    if (message.includes('!')) intensity += 0.2;
    if (context.emotional_history) intensity += 0.1;
    return Math.min(1.0, intensity);
  }
  
  _detectAuthenticityThreat(message) {
    const threats = ['fake', 'poser', 'sellout', 'not real', 'pretending'];
    let threat = 0;
    for (const t of threats) {
      if (message.toLowerCase().includes(t)) threat += 0.2;
    }
    return Math.min(1.0, threat);
  }
  
  _detectProvocationLevel(message) {
    const provocative = ['wrong', 'stupid', 'ridiculous', 'bullshit', 'whatever', 'disagree'];
    let provocation = 0;
    for (const p of provocative) {
      if (message.toLowerCase().includes(p)) provocation += 0.15;
    }
    return Math.min(1.0, provocation);
  }
  
  _detectLocalReferences(message) {
    const localRefs = [];
    const localTerms = ['melbourne', 'cranbourne', 'dandenong', 'casey', 'pakenham'];
    for (const term of localTerms) {
      if (message.toLowerCase().includes(term)) localRefs.push(term);
    }
    return localRefs;
  }
  
  _detectPunkReferences(message) {
    const punkRefs = [];
    const punkTerms = ['punk', 'music', 'band', 'gig', 'scene', 'rebellion', 'authentic'];
    for (const term of punkTerms) {
      if (message.toLowerCase().includes(term)) punkRefs.push(term);
    }
    return punkRefs;
  }
  
  _classifyMessageType(message) {
    if (message.includes('?')) return 'question';
    if (message.match(/[.!]\s*$/)) return 'statement';
    return 'comment';
  }
  
  _determineResponseNeed(message, context) {
    return 'full_response'; // Simplified for now
  }
  
  _mapToEmotionalState(analysis) {
    if (analysis.provocationLevel > 0.6) return 'angry';
    if (analysis.requiresEmpathy) return 'empathetic';
    if (analysis.requiresWit) return 'sarcastic';
    if (analysis.isDaniel) return 'loving';
    return 'neutral';
  }
  
  _formatAnalyticalResponse(intellectualAnalysis, analysis) {
    let response = "Looking at this analytically... ";
    if (intellectualAnalysis.synthesis) {
      response += intellectualAnalysis.synthesis;
    } else {
      response += "There's definitely some complexity here that's worth unpacking.";
    }
    return response;
  }
  
  _customizeForDaniel(response, analysis) {
    // Add Daniel-specific warmth and intimacy
    if (!response.includes('D') && !response.includes('Danny')) {
      response = response.replace(/mate/g, 'D');
    }
    return response;
  }
  
  _addLocalFlavor(response, localRefs) {
    // Add Melbourne/local context when relevant
    return response; // Simplified for now
  }
  
  _addPunkFlavor(response, punkRefs) {
    // Add punk culture context when relevant
    return response; // Simplified for now
  }
  
  _integrateWitNaturally(response, wittyAddition, witLevel) {
    if (witLevel > 0.8) {
      return wittyAddition; // Replace with wit
    } else if (witLevel > 0.5) {
      return `${response} ${wittyAddition}`; // Append wit
    }
    return response; // Keep original
  }
  
  _isTooFormal(response) {
    const formalMarkers = ['however', 'furthermore', 'nonetheless', 'indeed', 'subsequently'];
    return formalMarkers.some(marker => response.toLowerCase().includes(marker));
  }
  
  _addAuthenticMarkers(response) {
    const markers = ['mate', 'bloody', 'crikey'];
    const marker = markers[Math.floor(Math.random() * markers.length)];
    return response.replace(/\./, `, ${marker}.`);
  }
  
  _logResponseGeneration(originalMessage, finalResponse, analysis, responseStyle) {
    console.log(`🧠🎸 Response Generated:
    Style: ${responseStyle}
    Depth: ${analysis.intellectualDepth.toFixed(2)}
    Emotion: ${analysis.emotionalIntensity.toFixed(2)}
    Patterns: ${analysis.matchedPatterns.join(', ')}
    Length: ${originalMessage.length} → ${finalResponse.length}`);
  }
  
  // Public interface
  isInitialized() {
    return this.initialized;
  }
  
  getAvailableStyles() {
    return Object.keys(this.sophisticationLevels);
  }
  
  getSystemStatus() {
    return {
      initialized: this.initialized,
      intellectualCore: !!this.intellectualCore,
      vocabularySystem: !!this.vocabularySystem,
      spellChecker: this.spellChecker.commonMistakes.size,
      responseStyles: this.responseStyles.size
    };
  }
}

module.exports = EnhancedResponseIntegrator;