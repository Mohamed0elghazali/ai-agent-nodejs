import { Injectable } from '@nestjs/common';

@Injectable()
export class MemoryService {
    private conversations = new Map<string, any[]>();

    getHistory(session_id: string) {
        return [
            ...this.conversations.get(session_id) ?? []
        ];
    }

    saveHistory(session_id: string, messages: any[]) {
        this.conversations.set(session_id, messages);
    }
}
