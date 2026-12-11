import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ResponseInputItem } from 'openai/resources/responses/responses.js';
import { ToolRegistryService } from '../tools/tools.registry.service';
import OpenAI from 'openai';

@Injectable()
export class LlmService {
    private client: OpenAI;
    private model: string;

    constructor(
        private readonly config: ConfigService,
        private readonly toolRegistry: ToolRegistryService,
    ) {
        this.client = new OpenAI({
            apiKey: this.config.getOrThrow<string>("API_KEY"),
            baseURL: this.config.get<string>("API_URL")
        });
        this.model = this.config.get<string>("MODEL_ID") ?? "openai/gpt-oss-20b";
    }


    async generate(message: string, instructions: string): Promise<string> {
        const response = await this.client.responses.create({
            model: this.model,
            instructions,
            input: [
                {
                    role: "user",
                    content: message
                }
            ],
            // store: false
        });

        return response.output_text;
    }

    async generateWithTools(
        input: ResponseInputItem[],
        instructions: string,
        toolChoice: "auto" | "none" = "auto"
    ) {
        return this.client.responses.create({
            model: this.model,
            instructions,
            input,
            tools: this.toolRegistry.getDefinitions(),
            tool_choice: toolChoice,
            parallel_tool_calls: false,
            store: false
        });
    }

    async selectSkill(
        message: string,
        skills: { name: string, description: string }[],
    ) {
        const response = await this.client.responses.create({
            model: this.model,
            instructions: `
            Choose the best skill for the user request.
            Reply with only the skill name, or "none".
            `,
            input: `
            Available skills:
            ${JSON.stringify(skills)}
            
            User request: ${message}
            `,
            store: false,
        });
        return response.output_text.trim();
    }
}
