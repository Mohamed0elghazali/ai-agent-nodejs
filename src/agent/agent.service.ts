import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { AGENT_INSTRUCTIONS } from './agent.instructions';
import { get_ticket } from '../tools/get_ticket.hander';
import { get_user } from '../tools/get_user.hander';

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
        const input: any[] = [{
            role: "user",
            content: message
        },
        ];

        const reply = await this.llmService.generateWithTools(input, AGENT_INSTRUCTIONS);
        const toolCall = reply.output.find(
            (item) => item.type === "function_call",
        );
        if (!toolCall) {
            return { reply: reply.output_text };
        }

        const args = JSON.parse(toolCall.arguments);
        const result = get_ticket(args.ticket_id);

        input.push(...reply.output);

        input.push({
            type: "function_call_output",
            call_id: toolCall.call_id,
            output: JSON.stringify(result),
        });

        const finalReply =
            await this.llmService.generateWithTools(
                input, AGENT_INSTRUCTIONS, "none",
            );

        return {
            reply: finalReply.output_text,
        }
    }

    async runAgentLoop(message: string) {
        const input: any[] = [{
            role: "user",
            content: message
        },];

        const maxIterations = 5;
        let iteration = 0;

        while (iteration < maxIterations) {
            iteration++;

            const reply = await this.llmService.generateWithTools(input, AGENT_INSTRUCTIONS);

            const toolCall = reply.output.find(
                (item) => item.type === "function_call",
            );

            if (!toolCall) {
                return { reply: reply.output_text, iterations: iteration };
            }

            const args = JSON.parse(toolCall.arguments);

            let result;
            if (toolCall.name === "get_ticket") {
                result = get_ticket(args.ticket_id);
            } else if (toolCall.name === "get_user") {
                result = get_user(args.user_id);
            }

            input.push(...reply.output);

            input.push({
                type: "function_call_output",
                call_id: toolCall.call_id,
                output: JSON.stringify(result),
            });
        }
        return {
            reply: "Max Iterations Reached",
            iterations: iteration,
        }
    }
}
