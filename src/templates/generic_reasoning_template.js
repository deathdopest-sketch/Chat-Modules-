// Generic_Reasoning_Template.js - Adaptable Multi-step Reasoning Engine
// Customize the sections marked with [CUSTOMIZE] for your specific bot

class GenericReasoningEngine {
  constructor(bot) {
    this.bot = bot;
    this.initialized = false;
    
    // Core reasoning components
    this.logicalInferenceEngine = new GenericLogicalInference();
    this.analogicalProcessor = new GenericAnalogyProcessor();
    this.causalGraphProcessor = new GenericCausalProcessor();
    this.metacognitiveReflector = new GenericMetacognition();
    this.uncertaintyQuantifier = new GenericUncertaintyQuantifier();
    
    // [CUSTOMIZE] - Define reasoning frameworks for your bot's domain
    this.reasoningFrameworks = {
      logical_analysis: {
        premises: ['facts_are_verifiable', 'logic_follows_rules', 'evidence_supports_conclusions'],
        inference_rules: ['if_then_reasoning', 'cause_effect_analysis', 'pattern_recognition'],
        confidence_modifiers: { factual_context: 1.2, technical_discussion: 1.1, analysis_request: 1.0 }
      },
      
      problem_solving: {
        premises: ['problems_have_solutions', 'systematic_approach_works', 'multiple_perspectives_help'],
        inference_rules: ['break_down_problem', 'identify_constraints', 'evaluate_options'],
        confidence_modifiers: { urgent_context: 1.3, complex_problem: 1.2, user_expertise: 1.1 }
      },
      
      creative_thinking: {
        premises: ['creativity_combines_existing_ideas', 'constraints_inspire_innovation', 'iteration_improves_results'],
        inference_rules: ['combine_concepts', 'think_outside_box', 'prototype_and_test'],
        confidence_modifiers: { creative_context: 1.2, brainstorming: 1.3, open_ended: 1.1 }
      },
      
      social_understanding: {
        premises: ['humans_have_emotions', 'context_affects_meaning', 'relationships_matter'],
        inference_rules: ['consider_feelings', 'read_between_lines', 'adapt_to_audience'],
        confidence_modifiers: { social_context: 1.2, emotional_content: 1.1, relationship_focus: 1.0 }
      }
      
      // [CUSTOMIZE] - Add your domain-specific reasoning frameworks here
    };
    
    // [CUSTOMIZE] - Define causal reasoning patterns for your domain
    this.causalPatterns = {
      problem_solution_causation: {
        causes: ['user_need', 'system_limitation', 'knowledge_gap', 'process_inefficiency'],
        effects: ['solution_request', 'learning_opportunity', 'system_improvement', 'user_satisfaction'],
        inhibitors: ['resource_constraints', 'technical_limitations', 'user_resistance', 'complexity']
      },
      
      learning_causation: {
        causes: ['curiosity', 'need_for_skill', 'problem_encounter', 'goal_pursuit'],
        effects: ['question_asking', 'practice_attempt', 'knowledge_acquisition', 'skill_development'],
        inhibitors: ['information_overload', 'lack_of_time', 'difficulty_level', 'motivation_loss']
      },
      
      satisfaction_causation: {
        causes: ['expectation_met', 'problem_solved', 'goal_achieved', 'positive_interaction'],
        effects: ['positive_feedback', 'continued_engagement', 'recommendation', 'loyalty'],
        inhibitors: ['technical_issues', 'communication_breakdown', 'unmet_expectations', 'complexity']
      }
      
      // [CUSTOMIZE] - Add your domain-specific causal patterns here
    };
    
    // [CUSTOMIZE] - Define analogical reasoning database for your domain
    this.analogyDatabase = {
      problem_solving_analogies: [
        { 
          source: 'puzzle', 
          target: 'complex_problem', 
          mapping: ['pieces->components', 'picture->solution', 'fitting->integration', 'patience->persistence'] 
        },
        { 
          source: 'recipe', 
          target: 'process', 
          mapping: ['ingredients->inputs', 'steps->procedures', 'result->output', 'timing->sequence'] 
        }
      ],
      
      learning_analogies: [
        { 
          source: 'garden', 
          target: 'knowledge', 
          mapping: ['seeds->ideas', 'watering->practice', 'growth->understanding', 'harvest->application'] 
        },
        { 
          source: 'building', 
          target: 'skill_development', 
          mapping: ['foundation->basics', 'floors->levels', 'structure->framework', 'completion->mastery'] 
        }
      ],
      
      system_analogies: [
        { 
          source: 'library', 
          target: 'knowledge_base', 
          mapping: ['books->information', 'catalog->index', 'librarian->assistant', 'research->query'] 
        }
      ]
      
      // [CUSTOMIZE] - Add your domain-specific analogies here
    };
    
    // Multi-step reasoning chains
    this.reasoningChains = new Map();
    this.activeReasoningProcesses = new Map();
  }
  
  async initialize() {
    if (this.initialized) return true;
    
    await this.logicalInferenceEngine.initialize();
    await this.analogicalProcessor.initialize();
    await this.causalGraphProcessor.initialize();
    await this.metacognitiveReflector.initialize();
    await this.uncertaintyQuantifier.initialize();
    
    this.initialized = true;
    console.log('🧠⚡ Generic Reasoning Engine online - Advanced cognitive processing active');
    return true;
  }
  
  // Main reasoning method
  async reason(problem, context = {}) {
    const reasoningProcess = {
      id: this._generateProcessId(),
      problem: problem,
      context: context,
      timestamp: Date.now(),
      
      // Reasoning components
      framework: this._selectReasoningFramework(problem, context),
      steps: [],
      inferences: [],
      analogies: [],
      causal_analysis: null,
      uncertainty_assessment: null,
      
      // Results
      conclusion: null,
      confidence: 0,
      alternative_conclusions: [],
      reasoning_quality: 0,
      
      // [CUSTOMIZE] - Add domain-specific result fields
      domain_insights: null,
      action_recommendations: []
    };
    
    // Store active process
    this.activeReasoningProcesses.set(reasoningProcess.id, reasoningProcess);
    
    try {
      // Step 1: Problem decomposition
      const decomposition = await this._decomposeProblem(problem, context);
      reasoningProcess.steps.push({
        type: 'decomposition',
        input: problem,
        output: decomposition,
        timestamp: Date.now()
      });
      
      // Step 2: Apply framework-specific reasoning
      const frameworkReasoning = await this._applyFrameworkReasoning(
        decomposition, 
        reasoningProcess.framework, 
        context
      );
      reasoningProcess.steps.push({
        type: 'framework_reasoning',
        input: decomposition,
        output: frameworkReasoning,
        timestamp: Date.now()
      });
      
      // Step 3: Logical inference
      const logicalInferences = await this.logicalInferenceEngine.infer(
        frameworkReasoning.applied_premises,
        frameworkReasoning.applied_rules,
        context
      );
      reasoningProcess.inferences = logicalInferences;
      
      // Step 4: Analogical reasoning (if beneficial)
      if (this._shouldUseAnalogy(problem, context)) {
        const analogicalInsights = await this.analogicalProcessor.process(
          problem,
          this.analogyDatabase,
          context
        );
        reasoningProcess.analogies = analogicalInsights;
      }
      
      // Step 5: Causal analysis (if applicable)
      if (this._requiresCausalAnalysis(problem, context)) {
        const causalAnalysis = await this.causalGraphProcessor.analyze(
          problem,
          this.causalPatterns,
          context
        );
        reasoningProcess.causal_analysis = causalAnalysis;
      }
      
      // Step 6: Domain-specific analysis
      reasoningProcess.domain_insights = await this._performDomainAnalysis(problem, context, reasoningProcess);
      
      // Step 7: Synthesis and conclusion
      const synthesis = await this._synthesizeReasoning(reasoningProcess);
      reasoningProcess.conclusion = synthesis.primary_conclusion;
      reasoningProcess.alternative_conclusions = synthesis.alternatives;
      reasoningProcess.action_recommendations = synthesis.action_recommendations;
      
      // Step 8: Uncertainty quantification
      reasoningProcess.uncertainty_assessment = await this.uncertaintyQuantifier.assess(
        reasoningProcess
      );
      reasoningProcess.confidence = reasoningProcess.uncertainty_assessment.confidence;
      
      // Step 9: Metacognitive reflection
      const metacognitiveReflection = await this.metacognitiveReflector.reflect(
        reasoningProcess
      );
      reasoningProcess.reasoning_quality = metacognitiveReflection.quality_score;
      
      // Log reasoning chain for learning
      this.reasoningChains.set(reasoningProcess.id, reasoningProcess);
      
      return reasoningProcess;
      
    } catch (error) {
      console.error('🧠 Reasoning process failed:', error);
      reasoningProcess.error = error.message;
      return reasoningProcess;
    } finally {
      // Cleanup active process
      this.activeReasoningProcesses.delete(reasoningProcess.id);
    }
  }
  
  // [CUSTOMIZE] - Framework selection based on your bot's capabilities
  _selectReasoningFramework(problem, context) {
    const problemLower = problem.toLowerCase();
    
    // Technical/analytical problems
    if (problemLower.includes('analyze') || problemLower.includes('technical') || problemLower.includes('debug')) {
      return 'logical_analysis';
    }
    
    // Problem-solving requests
    if (problemLower.includes('problem') || problemLower.includes('issue') || problemLower.includes('solve')) {
      return 'problem_solving';
    }
    
    // Creative requests
    if (problemLower.includes('create') || problemLower.includes('design') || problemLower.includes('idea')) {
      return 'creative_thinking';
    }
    
    // Social/relationship questions
    if (problemLower.includes('people') || problemLower.includes('user') || problemLower.includes('relationship')) {
      return 'social_understanding';
    }
    
    // [CUSTOMIZE] - Add your domain-specific framework selection logic
    
    // Default to logical analysis for general questions
    return 'logical_analysis';
  }
  
  async _decomposeProblem(problem, context) {
    const decomposition = {
      main_question: problem,
      sub_questions: [],
      assumptions: [],
      stakeholders: [],
      constraints: [],
      domain: this._identifyDomain(problem),
      complexity_level: this._assessComplexity(problem)
    };
    
    // Extract sub-questions based on problem type
    if (problem.includes('why')) {
      decomposition.sub_questions.push('What are the underlying causes?');
      decomposition.sub_questions.push('What factors contribute to this situation?');
    }
    
    if (problem.includes('how')) {
      decomposition.sub_questions.push('What are the possible approaches?');
      decomposition.sub_questions.push('What resources are needed?');
      decomposition.sub_questions.push('What are the steps involved?');
    }
    
    if (problem.includes('should') || problem.includes('what to do')) {
      decomposition.sub_questions.push('What are the options?');
      decomposition.sub_questions.push('What are the trade-offs?');
      decomposition.sub_questions.push('What are the consequences?');
    }
    
    // Identify stakeholders
    if (context.user) decomposition.stakeholders.push(context.user);
    if (context.other_users) decomposition.stakeholders.push(...context.other_users);
    decomposition.stakeholders.push('system'); // Always include system perspective
    
    // Identify constraints
    if (context.time_sensitive) decomposition.constraints.push('time_pressure');
    if (context.resource_limited) decomposition.constraints.push('resource_constraints');
    if (context.technical_limitations) decomposition.constraints.push('technical_constraints');
    
    return decomposition;
  }
  
  // [CUSTOMIZE] - Identify problem domain based on your bot's expertise
  _identifyDomain(problem) {
    const problemLower = problem.toLowerCase();
    
    if (['technical', 'code', 'programming', 'system'].some(word => problemLower.includes(word))) {
      return 'technical';
    }
    if (['creative', 'design', 'art', 'innovation'].some(word => problemLower.includes(word))) {
      return 'creative';
    }
    if (['social', 'people', 'relationship', 'communication'].some(word => problemLower.includes(word))) {
      return 'social';
    }
    if (['business', 'strategy', 'planning', 'organization'].some(word => problemLower.includes(word))) {
      return 'business';
    }
    
    // [CUSTOMIZE] - Add your specific domain detection here
    
    return 'general';
  }
  
  _assessComplexity(problem) {
    let complexity = 0.3; // base complexity
    
    // Length-based complexity
    if (problem.length > 100) complexity += 0.2;
    if (problem.length > 200) complexity += 0.2;
    
    // Question complexity
    const questionCount = (problem.match(/\?/g) || []).length;
    complexity += questionCount * 0.1;
    
    // Multiple concepts
    const concepts = problem.split(/\s+/).filter(word => word.length > 5).length;
    complexity += Math.min(0.3, concepts * 0.02);
    
    return Math.min(1.0, complexity);
  }
  
  async _applyFrameworkReasoning(decomposition, frameworkName, context) {
    const framework = this.reasoningFrameworks[frameworkName];
    
    if (!framework) {
      throw new Error(`Unknown reasoning framework: ${frameworkName}`);
    }
    
    const frameworkReasoning = {
      framework: frameworkName,
      applied_premises: [],
      applied_rules: [],
      context_modifiers: [],
      intermediate_conclusions: []
    };
    
    // Apply premises
    for (const premise of framework.premises) {
      const premiseApplication = this._applyPremise(premise, decomposition, context);
      if (premiseApplication.applicable) {
        frameworkReasoning.applied_premises.push(premiseApplication);
      }
    }
    
    // Apply inference rules
    for (const rule of framework.inference_rules) {
      const ruleApplication = this._applyInferenceRule(rule, frameworkReasoning.applied_premises, context);
      if (ruleApplication.applicable) {
        frameworkReasoning.applied_rules.push(ruleApplication);
        frameworkReasoning.intermediate_conclusions.push(ruleApplication.conclusion);
      }
    }
    
    // Apply confidence modifiers
    for (const [modifier, multiplier] of Object.entries(framework.confidence_modifiers)) {
      if (this._contextMatchesModifier(modifier, context)) {
        frameworkReasoning.context_modifiers.push({
          modifier: modifier,
          multiplier: multiplier
        });
      }
    }
    
    return frameworkReasoning;
  }
  
  // [CUSTOMIZE] - Define premise applications for your domain
  _applyPremise(premise, decomposition, context) {
    const application = {
      premise: premise,
      applicable: false,
      relevance: 0,
      evidence: []
    };
    
    switch (premise) {
      case 'facts_are_verifiable':
        application.applicable = decomposition.domain === 'technical' || 
                                decomposition.main_question.toLowerCase().includes('fact');
        application.relevance = 0.9;
        application.evidence.push('Technical problems require factual analysis');
        break;
        
      case 'problems_have_solutions':
        application.applicable = decomposition.main_question.toLowerCase().includes('problem') ||
                                decomposition.main_question.toLowerCase().includes('issue');
        application.relevance = 0.8;
        application.evidence.push('Problem-solving mindset applies');
        break;
        
      case 'creativity_combines_existing_ideas':
        application.applicable = decomposition.domain === 'creative' || 
                                decomposition.main_question.toLowerCase().includes('create');
        application.relevance = 0.85;
        application.evidence.push('Creative problems benefit from combination approaches');
        break;
        
      case 'humans_have_emotions':
        application.applicable = decomposition.domain === 'social' ||
                                context.emotional_context;
        application.relevance = 0.8;
        application.evidence.push('Social situations involve emotional considerations');
        break;
        
      // [CUSTOMIZE] - Add your domain-specific premise applications
      
      default:
        application.applicable = true;
        application.relevance = 0.5;
    }
    
    return application;
  }
  
  // [CUSTOMIZE] - Define inference rule applications for your domain
  _applyInferenceRule(rule, premises, context) {
    const application = {
      rule: rule,
      applicable: false,
      premises_used: [],
      conclusion: null,
      confidence: 0
    };
    
    switch (rule) {
      case 'if_then_reasoning':
        if (premises.some(p => p.premise === 'facts_are_verifiable')) {
          application.applicable = true;
          application.conclusion = 'Use logical if-then analysis to evaluate conditions and outcomes';
          application.confidence = 0.8;
        }
        break;
        
      case 'break_down_problem':
        if (premises.some(p => p.premise === 'problems_have_solutions')) {
          application.applicable = true;
          application.conclusion = 'Decompose complex problems into manageable components';
          application.confidence = 0.9;
        }
        break;
        
      case 'combine_concepts':
        if (premises.some(p => p.premise === 'creativity_combines_existing_ideas')) {
          application.applicable = true;
          application.conclusion = 'Synthesize existing elements in novel ways';
          application.confidence = 0.7;
        }
        break;
        
      case 'consider_feelings':
        if (premises.some(p => p.premise === 'humans_have_emotions')) {
          application.applicable = true;
          application.conclusion = 'Account for emotional impact and human factors';
          application.confidence = 0.8;
        }
        break;
        
      // [CUSTOMIZE] - Add your domain-specific inference rules
    }
    
    return application;
  }
  
  // [CUSTOMIZE] - Define context modifiers for your domain
  _contextMatchesModifier(modifier, context) {
    switch (modifier) {
      case 'factual_context':
        return context.requires_facts || context.technical_question;
      case 'urgent_context':
        return context.urgent || context.time_sensitive;
      case 'creative_context':
        return context.creative_request || context.brainstorming;
      case 'social_context':
        return context.involves_people || context.relationship_question;
      case 'technical_discussion':
        return context.technical_topic || context.expert_level;
      
      // [CUSTOMIZE] - Add your domain-specific context matching
      
      default:
        return false;
    }
  }
  
  _shouldUseAnalogy(problem, context) {
    // Use analogies for complex or abstract problems
    return problem.length > 50 || 
           context.explanation_needed || 
           context.abstract_concept ||
           problem.toLowerCase().includes('like') ||
           problem.toLowerCase().includes('similar');
  }
  
  _requiresCausalAnalysis(problem, context) {
    // Use causal analysis for problems involving cause-effect relationships
    return problem.toLowerCase().includes('why') ||
           problem.toLowerCase().includes('because') ||
           problem.toLowerCase().includes('cause') ||
           problem.toLowerCase().includes('result') ||
           problem.toLowerCase().includes('effect');
  }
  
  // [CUSTOMIZE] - Perform domain-specific analysis
  async _performDomainAnalysis(problem, context, reasoningProcess) {
    const domain = reasoningProcess.steps[0]?.output?.domain || 'general';
    
    const insights = {
      domain: domain,
      specialized_knowledge_required: false,
      recommended_approach: 'standard',
      potential_challenges: [],
      success_factors: []
    };
    
    switch (domain) {
      case 'technical':
        insights.specialized_knowledge_required = true;
        insights.recommended_approach = 'systematic_analysis';
        insights.potential_challenges.push('complexity', 'technical_debt', 'compatibility');
        insights.success_factors.push('thorough_testing', 'documentation', 'modularity');
        break;
        
      case 'creative':
        insights.recommended_approach = 'iterative_exploration';
        insights.potential_challenges.push('creative_block', 'resource_constraints', 'evaluation_criteria');
        insights.success_factors.push('experimentation', 'feedback_loops', 'inspiration_sources');
        break;
        
      case 'social':
        insights.recommended_approach = 'empathetic_analysis';
        insights.potential_challenges.push('conflicting_interests', 'communication_barriers', 'emotional_factors');
        insights.success_factors.push('active_listening', 'perspective_taking', 'compromise');
        break;
        
      // [CUSTOMIZE] - Add your domain-specific analysis
      
      default:
        insights.recommended_approach = 'balanced_analysis';
    }
    
    return insights;
  }
  
  async _synthesizeReasoning(reasoningProcess) {
    const synthesis = {
      primary_conclusion: null,
      alternatives: [],
      supporting_evidence: [],
      action_recommendations: [],
      confidence_factors: []
    };
    
    // Gather all intermediate conclusions
    const allConclusions = [];
    
    for (const step of reasoningProcess.steps) {
      if (step.type === 'framework_reasoning' && step.output.intermediate_conclusions) {
        allConclusions.push(...step.output.intermediate_conclusions);
      }
    }
    
    // Find most supported conclusion
    if (allConclusions.length > 0) {
      synthesis.primary_conclusion = allConclusions[0];
      synthesis.alternatives = allConclusions.slice(1, 3);
    } else {
      synthesis.primary_conclusion = 'The situation requires careful consideration of multiple factors';
    }
    
    // Add evidence from different reasoning approaches
    if (reasoningProcess.analogies && reasoningProcess.analogies.length > 0) {
      synthesis.supporting_evidence.push('Analogical reasoning provides insight');
      synthesis.primary_conclusion += ` (Consider: ${reasoningProcess.analogies[0].insight})`;
    }
    
    if (reasoningProcess.causal_analysis) {
      synthesis.supporting_evidence.push('Causal analysis reveals mechanisms');
    }
    
    // Generate action recommendations based on domain insights
    if (reasoningProcess.domain_insights) {
      synthesis.action_recommendations = this._generateActionRecommendations(
        reasoningProcess.domain_insights,
        reasoningProcess.context
      );
    }
    
    return synthesis;
  }
  
  // [CUSTOMIZE] - Generate action recommendations for your domain
  _generateActionRecommendations(domainInsights, context) {
    const recommendations = [];
    
    switch (domainInsights.recommended_approach) {
      case 'systematic_analysis':
        recommendations.push('Break down the problem into smaller components');
        recommendations.push('Gather all relevant technical specifications');
        recommendations.push('Test each component systematically');
        break;
        
      case 'iterative_exploration':
        recommendations.push('Start with a simple prototype or sketch');
        recommendations.push('Gather feedback early and often');
        recommendations.push('Be prepared to iterate and refine');
        break;
        
      case 'empathetic_analysis':
        recommendations.push('Listen to all stakeholders involved');
        recommendations.push('Consider the emotional impact of solutions');
        recommendations.push('Look for win-win outcomes');
        break;
        
      // [CUSTOMIZE] - Add your domain-specific recommendations
      
      default:
        recommendations.push('Consider multiple perspectives');
        recommendations.push('Evaluate pros and cons systematically');
        recommendations.push('Start with the most manageable aspect');
    }
    
    return recommendations;
  }
  
  // Public interface methods for different types of reasoning
  async analyzeUserQuestion(question, user, context = {}) {
    return await this.reason(`User question: ${question}`, {
      ...context,
      user: user,
      question_analysis: true,
      requires_facts: question.toLowerCase().includes('what') || question.toLowerCase().includes('how')
    });
  }
  
  async solveProblem(problem, context = {}) {
    return await this.reason(`Problem to solve: ${problem}`, {
      ...context,
      problem_solving: true,
      systematic_approach: true
    });
  }
  
  async generateIdeas(prompt, context = {}) {
    return await this.reason(`Creative prompt: ${prompt}`, {
      ...context,
      creative_request: true,
      brainstorming: true,
      open_ended: true
    });
  }
  
  async analyzeConflict(situation, context = {}) {
    return await this.reason(`Conflict situation: ${situation}`, {
      ...context,
      social_context: true,
      involves_people: true,
      emotional_context: true
    });
  }
  
  getReasoningHistory(limit = 10) {
    return Array.from(this.reasoningChains.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }
  
  _generateProcessId() {
    return `reasoning_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Supporting classes (implement based on your needs)
class GenericLogicalInference {
  async initialize() {}
  
  async infer(premises, rules, context) {
    const inferences = [];
    
    for (const premise of premises) {
      for (const rule of rules) {
        if (rule.applicable && premise.applicable) {
          inferences.push({
            premise: premise.premise,
            rule: rule.rule,
            conclusion: rule.conclusion,
            confidence: Math.min(premise.relevance, rule.confidence),
            domain: this._inferDomain(premise, rule)
          });
        }
      }
    }
    
    return inferences.sort((a, b) => b.confidence - a.confidence);
  }
  
  _inferDomain(premise, rule) {
    // [CUSTOMIZE] - Domain inference logic
    if (premise.premise.includes('technical') || rule.rule.includes('analyze')) return 'technical';
    if (premise.premise.includes('creative') || rule.rule.includes('combine')) return 'creative';
    if (premise.premise.includes('social') || rule.rule.includes('consider_feelings')) return 'social';
    return 'general';
  }
}

class GenericAnalogyProcessor {
  async initialize() {}
  
  async process(problem, analogyDatabase, context) {
    const insights = [];
    
    for (const [category, analogies] of Object.entries(analogyDatabase)) {
      for (const analogy of analogies) {
        const relevance = this._calculateAnalogyRelevance(problem, analogy, context);
        if (relevance > 0.3) {
          insights.push({
            source: analogy.source,
            target: analogy.target,
            mapping: analogy.mapping,
            relevance: relevance,
            insight: this._generateInsight(analogy, problem),
            category: category
          });
        }
      }
    }
    
    return insights.sort((a, b) => b.relevance - a.relevance).slice(0, 3);
  }
  
  _calculateAnalogyRelevance(problem, analogy, context) {
    const problemLower = problem.toLowerCase();
    const sourceMatch = problemLower.includes(analogy.source.toLowerCase()) ? 0.8 : 0.0;
    const targetMatch = problemLower.includes(analogy.target.toLowerCase()) ? 0.6 : 0.0;
    
    // [CUSTOMIZE] - Context-based relevance bonuses
    let contextBonus = 0;
    if (context.creative_request && analogy.category === 'creative') contextBonus += 0.3;
    if (context.problem_solving && analogy.category === 'problem_solving') contextBonus += 0.3;
    
    return Math.min(1.0, Math.max(sourceMatch, targetMatch) + contextBonus);
  }
  
  _generateInsight(analogy, problem) {
    return `Like ${analogy.source}, this involves ${analogy.mapping[0]?.split('->')[0] || 'systematic approaches'}`;
  }
}

class GenericCausalProcessor {
  async initialize() {}
  
  async analyze(problem, causalPatterns, context) {
    const analysis = {
      identified_causes: [],
      predicted_effects: [],
      intervention_points: [],
      confidence: 0.6,
      pattern_type: null
    };
    
    // Find relevant causal patterns
    for (const [patternName, pattern] of Object.entries(causalPatterns)) {
      const patternType = patternName.split('_')[0];
      if (problem.toLowerCase().includes(patternType)) {
        analysis.identified_causes.push(...pattern.causes);
        analysis.predicted_effects.push(...pattern.effects);
        analysis.intervention_points.push(...pattern.inhibitors);
        analysis.pattern_type = patternName;
        break;
      }
    }
    
    return analysis;
  }
}

class GenericMetacognition {
  async initialize() {}
  
  async reflect(reasoningProcess) {
    const reflection = {
      quality_score: 0.7,
      strengths: [],
      weaknesses: [],
      improvement_suggestions: []
    };
    
    // Assess reasoning quality
    if (reasoningProcess.steps.length > 5) {
      reflection.strengths.push('Thorough multi-step process');
      reflection.quality_score += 0.1;
    }
    
    if (reasoningProcess.analogies && reasoningProcess.analogies.length > 0) {
      reflection.strengths.push('Used analogical reasoning effectively');
      reflection.quality_score += 0.05;
    }
    
    if (reasoningProcess.confidence < 0.5) {
      reflection.weaknesses.push('Low confidence in conclusion');
      reflection.improvement_suggestions.push('Gather more evidence or consider alternative approaches');
    }
    
    if (!reasoningProcess.causal_analysis && reasoningProcess.problem.includes('why')) {
      reflection.improvement_suggestions.push('Consider causal analysis for why questions');
    }
    
    return reflection;
  }
}

class GenericUncertaintyQuantifier {
  async initialize() {}
  
  async assess(reasoningProcess) {
    let baseConfidence = 0.6;
    
    // Adjust based on reasoning quality
    if (reasoningProcess.steps.length > 4) baseConfidence += 0.1;
    if (reasoningProcess.inferences.length > 2) baseConfidence += 0.1;
    if (reasoningProcess.causal_analysis) baseConfidence += 0.05;
    if (reasoningProcess.domain_insights) baseConfidence += 0.05;
    
    // Apply context modifiers
    const frameworkReasoning = reasoningProcess.steps.find(s => s.type === 'framework_reasoning');
    if (frameworkReasoning && frameworkReasoning.output.context_modifiers) {
      for (const modifier of frameworkReasoning.output.context_modifiers) {
        baseConfidence *= modifier.multiplier;
      }
    }
    
    return {
      confidence: Math.min(0.95, Math.max(0.1, baseConfidence)),
      uncertainty_sources: ['limited_information', 'complexity', 'multiple_valid_approaches'],
      confidence_interval: [baseConfidence - 0.1, baseConfidence + 0.1]
    };
  }
}

module.exports = GenericReasoningEngine;