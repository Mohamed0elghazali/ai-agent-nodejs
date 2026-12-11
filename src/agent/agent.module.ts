import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { LlmModule } from '../llm/llm.module';
import { ToolsModule } from '../tools/tools.registry.module';
import { SkillModule } from '../skills/skill_registry.module';

@Module({
  imports: [LlmModule, ToolsModule, SkillModule],
  providers: [AgentService],
  controllers: [AgentController]
})
export class AgentModule { }
