import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
}
