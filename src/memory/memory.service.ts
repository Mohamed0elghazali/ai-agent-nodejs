import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class MemoryService {
    constructor(private readonly db: DatabaseService) { }

    async getHistory(session_id: string) {
        const rows = await this.db.query(
            `SELECT conversations_messages.payload
            FROM conversations_messages
            JOIN conversations ON conversations.id = conversations_messages.conversations_id
            WHERE conversations.session_id = $1
            ORDER BY conversations_messages.created_at ASC
            `,
            [session_id],
        );

        return rows.map((row) =>
            typeof row.payload === "string"
                ? JSON.parse(row.payload)
                : row.payload,
        );
    }

    async saveMessages(session_id: string, messages: any[]) {
        const runner = this.db.dataSource.createQueryRunner();
        await runner.connect()

        try {
            await runner.startTransaction();

            await runner.query(
                `INSERT INTO conversations (session_id)
                VALUES ($1)
                ON CONFLICT (session_id) DO UPDATE SET session_id = EXCLUDED.session_id`,
                [session_id]
            );

            const rows = await runner.query(
                `SELECT id FROM conversations WHERE session_id = $1`,
                [session_id]
            );

            const conversationsId = rows[0].id;

            for (const message of messages) {
                await runner.query(
                    `INSERT INTO conversations_messages 
                (conversations_id, payload)
                VALUES ($1, $2)`,
                    [conversationsId, JSON.stringify(message)],
                );
            };
            await runner.commitTransaction();
        } catch (error) {
            await runner.rollbackTransaction();
            throw error;
        }
        finally {
            await runner.release();
        }
    }
}
