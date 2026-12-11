import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { AGENT_INSTRUCTIONS } from './agent.instructions';
import { get_ticket } from '../tools/get_ticket.hander';
import { ToolRegistryService } from '../tools/tools.registry.service';
import { SkillRegistryService } from '../skills/skill_registry.service';
import { MemoryService } from '../memory/memory.service';

@Injectable()
export class AgentService {
    constructor(
        private readonly llmService: LlmService,
        private readonly toolRegistry: ToolRegistryService,
        private readonly skillRegistry: SkillRegistryService,
        private readonly memoryService: MemoryService,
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
        },];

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

    async runAgentLoopWithSkill(message: string, session_id: string) {
        const history = await this.memoryService.getHistory(session_id);
        const userMessage = {
            role: "user",
            content: message
        };
        const input: any[] = [...history, userMessage];
        const newMessages: any[] = [userMessage];

        const maxIterations = 5;
        let iteration = 0;

        while (iteration < maxIterations) {
            iteration++;
            const skillName = await this.llmService.selectSkill(
                message, this.skillRegistry.getDefinitions()
            );

            const skill = this.skillRegistry.getSkill(skillName);
            const skillInstructions = this.skillRegistry.getInstructions(skillName);
            const instructions = `
                ${AGENT_INSTRUCTIONS}
                ${skillInstructions}
            `

            const reply = await this.llmService.generateWithTools(input, instructions);
            input.push(...reply.output);
            newMessages.push(...reply.output);

            const toolCall = reply.output.find(
                (item) => item.type === "function_call",
            );

            if (!toolCall) {
                await this.memoryService.saveMessages(session_id, newMessages);
                return {
                    reply: reply.output_text,
                    skill: skill?.name ?? "none",
                    iterations: iteration,
                    session_id: session_id,
                };
            }

            const args = JSON.parse(toolCall.arguments);
            const result = this.toolRegistry.execute(
                toolCall.name,
                args
            );

            const toolResult = {
                type: "function_call_output",
                call_id: toolCall.call_id,
                output: JSON.stringify(result),
            }

            input.push(toolResult);
            newMessages.push(toolResult);
        }
        return {
            reply: "Max Iterations Reached",
            iterations: iteration,
        }
    }
}
