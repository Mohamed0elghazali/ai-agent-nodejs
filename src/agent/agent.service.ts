import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { AGENT_INSTRUCTIONS } from './agent.instructions';
import { get_ticket } from '../tools/get_ticket.hander';
import { ToolRegistryService } from '../tools/tools.registry.service';
import { ticket_overview_skill } from '../skills/ticket_overview.skill';

@Injectable()
export class AgentService {
    constructor(
        private readonly llmService: LlmService,
        private readonly toolRegistry: ToolRegistryService,
    ) { }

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
            const result = this.toolRegistry.execute(
                toolCall.name,
                args
            );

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

    async runAgentLoopWithSkill(message: string) {
    const input: any[] = [{
        role: "user",
        content: message
    },];

    const maxIterations = 5;
    let iteration = 0;

    while (iteration < maxIterations) {
        iteration++;

        const instructions = `
        ${AGENT_INSTRUCTIONS}

        Skill: ${ticket_overview_skill.name}
        When to use: ${ticket_overview_skill.description}

        ${ticket_overview_skill.instructions}
        `

        const reply = await this.llmService.generateWithTools(input, instructions);

        const toolCall = reply.output.find(
            (item) => item.type === "function_call",
        );

        if (!toolCall) {
            return { reply: reply.output_text, iterations: iteration };
        }

        const args = JSON.parse(toolCall.arguments);
        const result = this.toolRegistry.execute(
            toolCall.name,
            args
        );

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
