// Curated from Home Assistant core conversation.process (tag 2026.12.2):
//   homeassistant/components/conversation/services.py
//   homeassistant/components/conversation/models.py
//   homeassistant/components/helpers/intent.py
// Hand-maintained: re-sync against newer HA releases when response shapes change.
/** A spoken or card text of an intent response (`IntentResponse.speech` values) */
export interface HassIntentSpeech {
  speech: string
  extra_data: unknown
}

/** A target (area, entity, ...) an intent succeeded or failed on */
export interface HassIntentResponseTarget {
  name: string
  type: 'area' | 'floor' | 'device' | 'entity' | 'domain' | 'device_class' | 'custom'
  id: string | null
}

/** The intent response part of {@link HassConversationProcessResponse} (`IntentResponse.as_dict()`) */
export interface HassIntentResponse {
  /** Keyed by speech type (`plain`, `ssml`) */
  speech: Record<string, HassIntentSpeech>
  /** Keyed by card type */
  card: Record<string, { title: string; content: string }>
  language: string
  response_type: 'action_done' | 'partial_action_done' | 'query_answer' | 'error'
  reprompt?: Record<string, HassIntentSpeech>
  speech_slots?: Record<string, unknown>
  data:
    | { code: 'no_intent_match' | 'no_valid_targets' | 'failed_to_handle' | 'unknown' }
    | { success: HassIntentResponseTarget[]; failed: HassIntentResponseTarget[] }
}

/** Response of `conversation.process` (`ConversationResult.as_dict()`; only returned when requested) */
export interface HassConversationProcessResponse {
  response: HassIntentResponse
  conversation_id: string | null
  continue_conversation: boolean
}
