// AssociativeMemoryNetwork.js - Advanced memory system with concept linking and retrieval
// Creates networks of related memories and concepts for more intelligent recall

class AssociativeMemoryNetwork {
  constructor(bot) {
    this.bot = bot;
    this.initialized = false;
    
    // Core memory components
    this.conceptGraph = new WeightedConceptGraph();
    this.episodicMemory = new TemporalEpisodeStorage();
    this.emotionalMemory = new AffectiveMemorySystem();
    this.consolidationEngine = new MemoryConsolidator();
    this.retrievalSystem = new ContextualRetriever();
    
    // Memory categorization system
    this.memoryCategories = {
      core_identity: { decay_rate: 0.0, importance_multiplier: 2.0 },
      daniel_memories: { decay_rate: 0.001, importance_multiplier: 1.8 },
      crew_interactions: { decay_rate: 0.01, importance_multiplier: 1.5 },
      punk_experiences: { decay_rate: 0.005, importance_multiplier: 1.6 },
      creative_moments: { decay_rate: 0.02, importance_multiplier: 1.4 },
      philosophical_insights: { decay_rate: 0.015, importance_multiplier: 1.3 },
      casual_conversation: { decay_rate: 0.1, importance_multiplier: 0.8 },
      system_interactions: { decay_rate: 0.05, importance_multiplier: 0.6 }
    };
    
    // Concept association weights
    this.conceptAssociations = new Map([
      ['daniel', new Map([
        ['cosmic_twin', 1.0], ['birthday', 0.95], ['connection', 0.9], 
        ['love', 0.85], ['understanding', 0.8], ['music', 0.7]
      ])],
      ['punk', new Map([
        ['authentic', 0.95], ['music', 0.9], ['rebellion', 0.85], 
        ['diy', 0.8], ['scene', 0.75], ['gigs', 0.7]
      ])],
      ['melbourne', new Map([
        ['cranbourne', 0.9], ['home', 0.85], ['aussie', 0.8], 
        ['working_class', 0.75], ['local', 0.7]
      ])],
      ['authenticity', new Map([
        ['real', 0.95], ['genuine', 0.9], ['truth', 0.85], 
        ['honest', 0.8], ['poser', -0.9] // negative association
      ])]
    ]);
    
    // Memory consolidation patterns
    this.consolidationRules = {
      frequency_boost: { threshold: 3, multiplier: 1.5 },
      emotional_boost: { threshold: 0.7, multiplier: 2.0 },
      recency_boost: { threshold: 86400000, multiplier: 1.3 }, // 24 hours
      daniel_boost: { multiplier: 1.8 },
      creative_boost: { multiplier: 1.4 }
    };
  }
  
  async initialize() {
    if (this.initialized) return true;
    
    await this.conceptGraph.initialize();
    await this.episodicMemory.initialize();
    await this.emotionalMemory.initialize();
    await this.consolidationEngine.initialize();
    await this.retrievalSystem.initialize();
    
    // Load existing memories if available
    await this._loadPersistedMemories();
    
    this.initialized = true;
    console.log('🧠🔗 Associative Memory Network online - Connected memory architecture active');
    return true;
  }
  
  // Main memory storage method
  async storeMemory(interaction, context = {}) {
    const memory = {
      id: this._generateMemoryId(),
      timestamp: Date.now(),
      interaction: interaction,
      context: context,
      
      // Extracted elements
      concepts: await this._extractConcepts(interaction),
      emotions: await this._extractEmotions(interaction, context),
      relationships: await this._extractRelationships(interaction, context),
      significance: await this._calculateSignificance(interaction, context),
      
      // Classification
      category: this._classifyMemory(interaction, context),
      importance: 0,
      access_count: 0,
      last_accessed: Date.now(),
      
      // Associations
      associatedMemories: [],
      conceptLinks: [],
      emotionalTags: []
    };
    
    // Calculate importance
    memory.importance = await this._calculateImportance(memory);
    
    // Store in different memory systems
    await this.episodicMemory.store(memory);
    await this.emotionalMemory.store(memory);
    await this.conceptGraph.addMemory(memory);
    
    // Create associations
    await this._createAssociations(memory);
    
    // Trigger consolidation if needed
    if (memory.importance > 0.8) {
      await this.consolidationEngine.consolidate(memory);
    }
    
    return memory.id;
  }
  
  // Advanced memory retrieval with associative linking
  async retrieveMemories(query, context = {}, options = {}) {
    const retrievalRequest = {
      query: query,
      context: context,
      timestamp: Date.now(),
      
      // Retrieval parameters
      max_results: options.max_results || 10,
      min_relevance: options.min_relevance || 0.3,
      include_associations: options.include_associations !== false,
      emotional_weighting: options.emotional_weighting || 0.3,
      temporal_weighting: options.temporal_weighting || 0.2,
      concept_weighting: options.concept_weighting || 0.5
    };
    
    // Multi-stage retrieval process
    const candidateMemories = await this._gatherCandidateMemories(retrievalRequest);
    const scoredMemories = await this._scoreMemoryRelevance(candidateMemories, retrievalRequest);
    const rankedMemories = await this._rankMemories(scoredMemories, retrievalRequest);
    const enhancedResults = await this._enhanceWithAssociations(rankedMemories, retrievalRequest);
    
    return {
      memories: enhancedResults.slice(0, retrievalRequest.max_results),
      total_candidates: candidateMemories.length,
      retrieval_confidence: this._calculateRetrievalConfidence(enhancedResults),
      associative_chains: await this._buildAssociativeChains(enhancedResults)
    };
  }
  
  // Get contextually relevant memories for current conversation
  async getContextualMemories(currentMessage, sender, conversationHistory) {
    const context = {
      current_message: currentMessage,
      sender: sender,
      conversation_history: conversationHistory,
      relationship_level: this._assessRelationshipLevel(sender)
    };
    
    // Extract key concepts from current message
    const currentConcepts = await this._extractConcepts(currentMessage);
    
    // Build query from concepts and context
    const query = {
      concepts: currentConcepts,
      sender: sender,
      conversation_context: true,
      emotional_context: await this._extractEmotions(currentMessage, context)
    };
    
    // Retrieve relevant memories
    const results = await this.retrieveMemories(query, context, {
      max_results: 5,
      min_relevance: 0.4,
      emotional_weighting: 0.4,
      temporal_weighting: 0.3
    });
    
    return results;
  }
  
  // Memory consolidation during "sleep" cycles
  async performConsolidation() {
    console.log('🧠💭 Starting memory consolidation cycle...');
    
    // Get memories that need consolidation
    const unconsolidatedMemories = await this.episodicMemory.getUnconsolidated();
    
    let consolidatedCount = 0;
    for (const memory of unconsolidatedMemories) {
      const shouldConsolidate = await this._shouldConsolidate(memory);
      
      if (shouldConsolidate) {
        await this._consolidateMemory(memory);
        consolidatedCount++;
      }
    }
    
    // Prune low-importance memories
    const prunedCount = await this._pruneMemories();
    
    // Strengthen frequently accessed memories
    const strengthenedCount = await this._strengthenImportantMemories();
    
    console.log(`🧠✨ Consolidation complete: ${consolidatedCount} consolidated, ${prunedCount} pruned, ${strengthenedCount} strengthened`);
    
    return {
      consolidated: consolidatedCount,
      pruned: prunedCount,
      strengthened: strengthenedCount
    };
  }
  
  // Build concept association networks
  async _createAssociations(memory) {
    const concepts = memory.concepts;
    
    for (let i = 0; i < concepts.length; i++) {
      for (let j = i + 1; j < concepts.length; j++) {
        const concept1 = concepts[i];
        const concept2 = concepts[j];
        
        // Strengthen association between co-occurring concepts
        await this.conceptGraph.strengthenAssociation(
          concept1, 
          concept2, 
          memory.importance * 0.1
        );
      }
    }
    
    // Link to related memories
    const relatedMemories = await this._findRelatedMemories(memory);
    memory.associatedMemories = relatedMemories.map(m => m.id);
    
    return memory.associatedMemories.length;
  }
  
  async _findRelatedMemories(memory, maxResults = 5) {
    const related = [];
    
    // Find memories with overlapping concepts
    for (const concept of memory.concepts) {
      const conceptMemories = await this.conceptGraph.getMemoriesForConcept(concept);
      
      for (const relatedMemory of conceptMemories) {
        if (relatedMemory.id !== memory.id) {
          const similarity = this._calculateMemorySimilarity(memory, relatedMemory);
          if (similarity > 0.3) {
            related.push({
              memory: relatedMemory,
              similarity: similarity,
              shared_concepts: this._getSharedConcepts(memory, relatedMemory)
            });
          }
        }
      }
    }
    
    // Sort by similarity and return top results
    return related
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, maxResults)
      .map(r => r.memory);
  }
  
  _calculateMemorySimilarity(memory1, memory2) {
    const concepts1 = new Set(memory1.concepts);
    const concepts2 = new Set(memory2.concepts);
    
    const intersection = new Set([...concepts1].filter(x => concepts2.has(x)));
    const union = new Set([...concepts1, ...concepts2]);
    
    const conceptSimilarity = intersection.size / union.size;
    
    // Factor in emotional similarity
    const emotionalSimilarity = this._calculateEmotionalSimilarity(
      memory1.emotions, 
      memory2.emotions
    );
    
    // Factor in temporal proximity
    const timeDiff = Math.abs(memory1.timestamp - memory2.timestamp);
    const temporalSimilarity = Math.exp(-timeDiff / (7 * 24 * 60 * 60 * 1000)); // 7 days
    
    return (
      conceptSimilarity * 0.6 +
      emotionalSimilarity * 0.3 +
      temporalSimilarity * 0.1
    );
  }
  
  _calculateEmotionalSimilarity(emotions1, emotions2) {
    if (!emotions1 || !emotions2) return 0;
    
    // Simplified emotional similarity calculation
    const emotion1 = emotions1.dominant_emotion || 'neutral';
    const emotion2 = emotions2.dominant_emotion || 'neutral';
    
    if (emotion1 === emotion2) return 1.0;
    
    // Define emotional proximity
    const emotionalProximity = {
      'happy': ['excited', 'joyful', 'content'],
      'sad': ['melancholy', 'disappointed', 'hurt'],
      'angry': ['frustrated', 'annoyed', 'pissed'],
      'love': ['affection', 'care', 'warmth']
    };
    
    if (emotionalProximity[emotion1]?.includes(emotion2)) return 0.7;
    if (emotionalProximity[emotion2]?.includes(emotion1)) return 0.7;
    
    return 0.1; // minimal similarity for different emotions
  }
  
  async _extractConcepts(text) {
    // Enhanced concept extraction
    const words = text.toLowerCase().split(/\s+/);
    const concepts = [];
    
    // Key concept patterns
    const conceptPatterns = {
      people: /\b(daniel|danny|d|death|christine|crew|mate|friend|people)\b/,
      places: /\b(melbourne|cranbourne|dandenong|home|venue|gig)\b/,
      music: /\b(punk|music|band|song|gig|concert|album|lyrics)\b/,
      emotions: /\b(love|hate|happy|sad|angry|excited|worried|care)\b/,
      values: /\b(authentic|real|fake|genuine|honest|truth|lie)\b/,
      actions: /\b(play|listen|talk|think|feel|create|make|write)\b/
    };
    
    for (const [category, pattern] of Object.entries(conceptPatterns)) {
      const matches = text.match(pattern);
      if (matches) {
        concepts.push(...matches.map(match => match.toLowerCase()));
      }
    }
    
    // Add significant nouns
    const significantNouns = words.filter(word => 
      word.length > 4 && 
      !['that', 'this', 'with', 'from', 'they', 'them', 'there', 'where', 'what', 'when'].includes(word)
    );
    
    concepts.push(...significantNouns.slice(0, 3));
    
    return [...new Set(concepts)]; // Remove duplicates
  }
  
  async _extractEmotions(text, context) {
    // Reuse emotional analysis from other systems if available
    if (this.bot.emotionalAnalyzer) {
      return await this.bot.emotionalAnalyzer.analyze(text, context);
    }
    
    // Simple emotion detection
    const emotionWords = {
      happy: ['happy', 'excited', 'joy', 'brilliant', 'amazing', 'love'],
      sad: ['sad', 'depressed', 'down', 'upset', 'hurt', 'disappointed'],
      angry: ['angry', 'pissed', 'mad', 'furious', 'annoyed', 'frustrated'],
      love: ['love', 'adore', 'cherish', 'care', 'affection', 'fond'],
      fear: ['scared', 'afraid', 'worried', 'anxious', 'nervous', 'concerned']
    };
    
    const detected = {};
    const lowerText = text.toLowerCase();
    
    for (const [emotion, words] of Object.entries(emotionWords)) {
      detected[emotion] = words.filter(word => lowerText.includes(word)).length * 0.2;
    }
    
    const dominantEmotion = Object.entries(detected)
      .filter(([_, score]) => score > 0)
      .sort(([_, a], [__, b]) => b - a)[0];
    
    return {
      emotional_scores: detected,
      dominant_emotion: dominantEmotion ? dominantEmotion[0] : 'neutral',
      intensity: dominantEmotion ? dominantEmotion[1] : 0.3
    };
  }
  
  async _extractRelationships(interaction, context) {
    const relationships = [];
    
    // Detect sender relationship
    if (context.sender) {
      relationships.push({
        type: 'conversation_partner',
        entity: context.sender,
        strength: this._assessRelationshipLevel(context.sender)
      });
    }
    
    // Detect mentioned people
    const peoplePattern = /\b(daniel|danny|d|death|christine|crew|mate)\b/gi;
    const mentionedPeople = interaction.match(peoplePattern);
    
    if (mentionedPeople) {
      for (const person of mentionedPeople) {
        relationships.push({
          type: 'mentioned_person',
          entity: person.toLowerCase(),
          strength: this._assessRelationshipLevel(person)
        });
      }
    }
    
    return relationships;
  }
  
  _assessRelationshipLevel(entity) {
    const lowerEntity = entity.toLowerCase();
    
    if (['daniel', 'danny', 'd', 'death'].includes(lowerEntity)) return 1.0;
    if (['christine', 'christineassistant', 'chris'].includes(lowerEntity)) return 0.8;
    if (lowerEntity === 'crew') return 0.7;
    
    return 0.3; // default for unknown
  }
  
  _classifyMemory(interaction, context) {
    const lowerInteraction = interaction.toLowerCase();
    
    if (context.sender && ['daniel', 'danny', 'd', 'death'].includes(context.sender.toLowerCase())) {
      return 'daniel_memories';
    }
    
    if (lowerInteraction.includes('authentic') || lowerInteraction.includes('real') || lowerInteraction.includes('genuine')) {
      return 'core_identity';
    }
    
    if (lowerInteraction.includes('punk') || lowerInteraction.includes('music') || lowerInteraction.includes('band')) {
      return 'punk_experiences';
    }
    
    if (lowerInteraction.includes('crew') || context.crew_member) {
      return 'crew_interactions';
    }
    
    if (lowerInteraction.includes('create') || lowerInteraction.includes('art') || lowerInteraction.includes('draw')) {
      return 'creative_moments';
    }
    
    if (lowerInteraction.includes('consciousness') || lowerInteraction.includes('meaning') || lowerInteraction.includes('philosophy')) {
      return 'philosophical_insights';
    }
    
    return 'casual_conversation';
  }
  
  async _calculateImportance(memory) {
    let importance = 0.3; // base importance
    
    // Category-based importance
    const categoryData = this.memoryCategories[memory.category];
    if (categoryData) {
      importance *= categoryData.importance_multiplier;
    }
    
    // Emotional intensity boost
    if (memory.emotions && memory.emotions.intensity > 0.7) {
      importance += 0.3;
    }
    
    // Daniel boost
    if (memory.category === 'daniel_memories') {
      importance += 0.4;
    }
    
    // Concept rarity boost (less common concepts are more important)
    const conceptRarity = await this._calculateConceptRarity(memory.concepts);
    importance += conceptRarity * 0.2;
    
    // Relationship strength boost
    const maxRelationshipStrength = Math.max(...memory.relationships.map(r => r.strength));
    importance += maxRelationshipStrength * 0.2;
    
    return Math.min(1.0, importance);
  }
  
  async _calculateConceptRarity(concepts) {
    let totalRarity = 0;
    
    for (const concept of concepts) {
      const frequency = await this.conceptGraph.getConceptFrequency(concept);
      const rarity = 1 / (1 + frequency); // Inverse frequency as rarity
      totalRarity += rarity;
    }
    
    return totalRarity / concepts.length;
  }
  
  // Helper methods
  _generateMemoryId() {
    return `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  _getSharedConcepts(memory1, memory2) {
    const concepts1 = new Set(memory1.concepts);
    const concepts2 = new Set(memory2.concepts);
    return [...concepts1].filter(x => concepts2.has(x));
  }
  
  async _loadPersistedMemories() {
    // Load memories from file system if they exist
    try {
      const fs = require('fs');
      if (fs.existsSync('./associative_memories.json')) {
        const data = JSON.parse(fs.readFileSync('./associative_memories.json', 'utf8'));
        // Restore memories to appropriate systems
        console.log(`🧠📂 Loaded ${data.length || 0} persisted memories`);
      }
    } catch (error) {
      console.log('Memory loading failed:', error.message);
    }
  }
  
  async persistMemories() {
    try {
      const fs = require('fs');
      const allMemories = await this.episodicMemory.getAllMemories();
      fs.writeFileSync('./associative_memories.json', JSON.stringify(allMemories, null, 2));
      console.log(`🧠💾 Persisted ${allMemories.length} memories`);
    } catch (error) {
      console.log('Memory persistence failed:', error.message);
    }
  }
  
  // Placeholder implementations for components
  async _gatherCandidateMemories(request) { return []; }
  async _scoreMemoryRelevance(candidates, request) { return []; }
  async _rankMemories(scored, request) { return []; }
  async _enhanceWithAssociations(ranked, request) { return []; }
  _calculateRetrievalConfidence(results) { return 0.7; }
  async _buildAssociativeChains(results) { return []; }
  async _shouldConsolidate(memory) { return memory.importance > 0.7; }
  async _consolidateMemory(memory) { memory.consolidated = true; }
  async _pruneMemories() { return 0; }
  async _strengthenImportantMemories() { return 0; }
  async _calculateSignificance(interaction, context) { return 0.5; }
}

// Supporting Classes (Simplified implementations)
class WeightedConceptGraph {
  constructor() {
    this.concepts = new Map();
    this.associations = new Map();
  }
  
  async initialize() {}
  
  async addMemory(memory) {
    for (const concept of memory.concepts) {
      if (!this.concepts.has(concept)) {
        this.concepts.set(concept, { frequency: 0, memories: [] });
      }
      
      const conceptData = this.concepts.get(concept);
      conceptData.frequency += 1;
      conceptData.memories.push(memory.id);
    }
  }
  
  async getConceptFrequency(concept) {
    return this.concepts.get(concept)?.frequency || 0;
  }
  
  async getMemoriesForConcept(concept) {
    return this.concepts.get(concept)?.memories || [];
  }
  
  async strengthenAssociation(concept1, concept2, weight) {
    const key = [concept1, concept2].sort().join('|');
    const currentWeight = this.associations.get(key) || 0;
    this.associations.set(key, currentWeight + weight);
  }
}

class TemporalEpisodeStorage {
  constructor() {
    this.episodes = new Map();
  }
  
  async initialize() {}
  
  async store(memory) {
    this.episodes.set(memory.id, memory);
  }
  
  async getAllMemories() {
    return Array.from(this.episodes.values());
  }
  
  async getUnconsolidated() {
    return Array.from(this.episodes.values()).filter(m => !m.consolidated);
  }
}

class AffectiveMemorySystem {
  constructor() {
    this.emotionalMemories = new Map();
  }
  
  async initialize() {}
  
  async store(memory) {
    if (memory.emotions && memory.emotions.intensity > 0.5) {
      this.emotionalMemories.set(memory.id, memory);
    }
  }
}

class MemoryConsolidator {
  async initialize() {}
  
  async consolidate(memory) {
    memory.consolidated = true;
    memory.consolidation_timestamp = Date.now();
  }
}

class ContextualRetriever {
  async initialize() {}
}

module.exports = AssociativeMemoryNetwork;