import { Module } from "@nestjs/common";
import { ToolRegistryService } from "./tools.registry.service";

@Module({
    providers: [ToolRegistryService],
    exports: [ToolRegistryService]
})
export class ToolsModule {}