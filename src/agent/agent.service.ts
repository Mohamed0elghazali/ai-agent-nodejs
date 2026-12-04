import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { AGENT_INSTRUCTIONS } from './agent.instructions';

@Injectable()
export class AgentService {
    constructor(private readonly llmService: LlmService) { }

    async run(message: string) {
        const reply = await this.llmService.generate(message, AGENT_INSTRUCTIONS);
        return {
            reply: reply,
            message: message
        }
    }

    async runWithTools(message: string) {
        const reply = await this.llmService.generateWithTools(message, AGENT_INSTRUCTIONS);
        return {
            reply: reply,
            message: message
        }
    }
}
