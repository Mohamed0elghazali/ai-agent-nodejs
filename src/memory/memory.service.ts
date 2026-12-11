import { Injectable } from '@nestjs/common';

@Injectable()
export class MemoryService {
    protected history: any[] = [];

    getHistory() {
        return [...this.history];
    }

    saveHistory(messages: any[]) {
        this.history = messages;
    }
}
