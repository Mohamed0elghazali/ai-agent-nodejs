import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { LlmModule } from '../llm/llm.module';
import { ToolsModule } from '../tools/tools.registry.module';

@Module({
  imports: [LlmModule, ToolsModule],
  providers: [AgentService],
  controllers: [AgentController]
})
export class AgentModule { }
