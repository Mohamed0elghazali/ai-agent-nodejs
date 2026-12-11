import { Injectable } from "@nestjs/common";
import { ticket_overview_skill } from "./ticket_overview.skill";
import { ticket_reply_skill } from "./ticket_reply.skill";

@Injectable()
export class SkillRegistryService {
    private skills = [
        ticket_overview_skill,
        ticket_reply_skill
    ];

    getDefinitions() {
        return this.skills.map(({name, description}) => ({name, description}));
    }

    getSkill(name: string) {
        return this.skills.find((skill) => skill.name === name);
    }
}