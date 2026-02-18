/**
 * bot-upgrade-modules
 * Barrel export — require individual layers or pull everything at once.
 *
 * Usage:
 *   const { MemoryManager, EmotionalCore } = require('bot-upgrade-modules');
 *
 *   // Or layer by layer:
 *   const core    = require('bot-upgrade-modules/src/core/memory_manager');
 *   const hellspy = require('bot-upgrade-modules/src/integrations/hellspy/hellspyIntegration');
 */

// ── Core (Foundation Layer) ───────────────────────────────────────────────────
const MemoryManager        = require('./src/core/memory_manager');
const PermissionManager    = require('./src/core/permission_manager');
const RateLimitingSystem   = require('./src/core/rate_limiting_system');
const OwnerPrivilegeSystem = require('./src/core/owner_privilege_system');

// ── Communication Layer ───────────────────────────────────────────────────────
const MultiRoomManager          = require('./src/communication/multi_room_manager');
const MessageProcessor          = require('./src/communication/message_processor');
const SocialContextAwareness    = require('./src/communication/social_context_awareness');
const AdvancedConversationSystem = require('./src/communication/enhanced_conversation_system');

// ── Intelligence Layer ────────────────────────────────────────────────────────
const EmotionalCore              = require('./src/intelligence/emotional_core');
const PersonalitySystem          = require('./src/intelligence/personality_system');
const AdvancedSelfAwareness      = require('./src/intelligence/advanced_self_awareness');
const EnhancedContextBroker      = require('./src/intelligence/enhanced_context_broker');
const AdvancedDialogueManager    = require('./src/intelligence/advanced_dialogue_manager');
const IntellectualCore           = require('./src/intelligence/enhanced_intellectual_core');
const EnhancedResponseIntegrator = require('./src/intelligence/enhanced_response_integrator');
const MultiStepReasoningEngine   = require('./src/intelligence/multi_step_reasoning_engine');
const AssociativeMemoryNetwork   = require('./src/intelligence/associative_memory_network');

// ── Feature Layer ─────────────────────────────────────────────────────────────
const RandomMessageSystem = require('./src/features/random_message_system');
const MusicSystem         = require('./src/features/music_system');

// ── Generic Templates (bot-agnostic) ─────────────────────────────────────────
const GenericNLU           = require('./src/templates/generic_nlu_template');
const GenericMemoryNetwork = require('./src/templates/generic_memory_template');
const GenericReasoning     = require('./src/templates/generic_reasoning_template');
const GenericMemoryManager = require('./src/templates/generic_memory_manager_template');
const GenericAIMemory      = require('./src/templates/generic_memory_network');
const GenericSocialContext = require('./src/templates/generic_social_context');

module.exports = {
  // Core
  MemoryManager,
  PermissionManager,
  RateLimitingSystem,
  OwnerPrivilegeSystem,

  // Communication
  MultiRoomManager,
  MessageProcessor,
  SocialContextAwareness,
  AdvancedConversationSystem,

  // Intelligence
  EmotionalCore,
  PersonalitySystem,
  AdvancedSelfAwareness,
  EnhancedContextBroker,
  AdvancedDialogueManager,
  IntellectualCore,
  EnhancedResponseIntegrator,
  MultiStepReasoningEngine,
  AssociativeMemoryNetwork,

  // Features
  RandomMessageSystem,
  MusicSystem,

  // Templates
  GenericNLU,
  GenericMemoryNetwork,
  GenericReasoning,
  GenericMemoryManager,
  GenericAIMemory,
  GenericSocialContext,
};
