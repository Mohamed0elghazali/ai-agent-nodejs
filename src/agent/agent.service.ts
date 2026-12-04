import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { AGENT_INSTRCUTIONS } from './agent.instructions';

@Injectable()
export class AgentService {
    constructor(private readonly llmService: LlmService) { }

    async run(message: string) {
        const reply = await this.llmService.generate(message, AGENT_INSTRCUTIONS);
        return {
            reply: reply,
            message: message
        }
    }
}
