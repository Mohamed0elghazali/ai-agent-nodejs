import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

@Injectable()
export class DatabaseService implements OnModuleInit {
    readonly dataSource: DataSource;

    constructor(private readonly config: ConfigService) {
        this.dataSource = new DataSource({
            type: 'postgres',
            host: this.config.get<string>('DB_HOST'),
            port: this.config.get<number>('DB_PORT'),
            username: this.config.get<string>('DB_USER'),
            password: this.config.get<string>('DB_PASSWORD'),
            database: this.config.get<string>('DB_NAME'),
        });
    }

    async onModuleInit() {
        await this.dataSource.initialize();
    }

    async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
        return this.dataSource.query(sql, params);
    }
}
