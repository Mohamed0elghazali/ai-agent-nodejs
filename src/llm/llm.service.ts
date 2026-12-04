import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getTicketDetails } from '../tools/get_ticket.tool';
import OpenAI from 'openai';

@Injectable()
export class LlmService {
    private client: OpenAI;
    private model: string;

    constructor(private readonly config: ConfigService) {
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

    async generateWithTools(message: string, instructions: string): Promise<{ reply: string; toolCalls: { callId: string; name: string; arguments: unknown }[] }> {
        const response = await this.client.responses.create({
            model: this.model,
            instructions,
            input: [
                {
                    role: "user",
                    content: message
                }
            ],
            tools: [getTicketDetails],
            tool_choice: "auto"
            // store: false
        });

        if (response.status !== "completed"){
            throw new Error(
                `LLM response status: ${response.status}`
            )
        }

        const toolCalls = response.output
            .filter((item) => item.type === "function_call")
            .map((item) => ({
                callId: item.call_id,
                name: item.name,
                arguments: JSON.parse(item.arguments)
            }));

        return {
            reply: response.output_text,
            toolCalls,
        };
    }
}
