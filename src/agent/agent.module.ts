import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { LlmModule } from '../llm/llm.module';
import { ToolsModule } from '../tools/tools.registry.module';
import { SkillModule } from '../skills/skill_registry.module';
import { MemoryModule } from '../memory/memory.module';

@Module({
  imports: [LlmModule, ToolsModule, SkillModule, MemoryModule],
  providers: [AgentService],
  controllers: [AgentController]
})
export class AgentModule { }
