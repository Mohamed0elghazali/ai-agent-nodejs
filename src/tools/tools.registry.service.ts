import { Injectable } from "@nestjs/common";
import { getTicketDetails } from "./get_ticket.tool";
import { get_ticket } from "./get_ticket.hander";
import { get_user } from "./get_user.hander";
import { getUserTool } from "./get_user.tool";

@Injectable()
export class ToolRegistryService{
    private tools = [
        {
            definition: getTicketDetails,
            execute: (args: any) => get_ticket(args.ticket_id),
        },
        {
            definition: getUserTool,
            execute: (args: any) => get_user(args.ticket_id),
        },
    ];

    getDefinitions(){
        return this.tools.map((tool) => tool.definition);
    }

    execute(name: string, args: any) {
        const tool = this.tools.find(
            (tool) => tool.definition.name === name,
        );
        if (!tool) {
            throw new Error(`Tool ${name} not found`);
        }
        return tool.execute(args);
    }
}