import { Module } from '@nestjs/common';
import { MemoryService } from './memory.service';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [MemoryService],
  exports: [MemoryService]
})
export class MemoryModule {}
