import { Module } from "@nestjs/common";
import { SkillRegistryService } from "./skill_registry.service";

@Module({
    providers: [SkillRegistryService],
    exports: [SkillRegistryService],
})

export class SkillModule {}