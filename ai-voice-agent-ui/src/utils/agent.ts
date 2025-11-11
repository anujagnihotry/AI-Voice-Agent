import type { AgentConfig } from '../api/agentConfig';
import type { AgentConfigFormValues } from '../components/forms/AgentConfigForm';

export function configToFormValues(config: AgentConfig): Partial<AgentConfigFormValues> {
  return {
    preferred_voice_id: config.preferred_voice_id ?? '',
    voice_tone: config.voice_tone ?? 'Friendly',
    greeting_message: config.greeting_message ?? '',
    knowledge_base: config.knowledge_base ?? '',
    scripted_prompts_text: config.scripted_prompts?.join('\n') ?? '',
    fallback_message: config.fallback_message ?? '',
  };
}
