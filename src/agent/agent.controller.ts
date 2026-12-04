import { Post, Body, Controller, BadRequestException } from '@nestjs/common';
import { AgentService } from './agent.service';

@Controller('agent')
export class AgentController {
    constructor(private readonly agentService: AgentService) {}

    @Post("chat")
    async chat(@Body() body: {message: string}){
        if (typeof body.message != "string" || !body.message.trim()) {
            throw new BadRequestException("Message must be a non-empty string")
        }
        return this.agentService.run(body.message);
    }

    @Post("chat-tools")
    async chat_tools(@Body() body: {message: string}){
        if (typeof body.message != "string" || !body.message.trim()) {
            throw new BadRequestException("Message must be a non-empty string")
        }
        return this.agentService.runWithTools(body.message);
    }

    @Post("chat-agent")
    async chat_agent(@Body() body: {message: string}){
        if (typeof body.message != "string" || !body.message.trim()) {
            throw new BadRequestException("Message must be a non-empty string")
        }
        return this.agentService.runAgentLoop(body.message);
    }
}
