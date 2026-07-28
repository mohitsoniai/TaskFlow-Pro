import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';
import { Status } from '@prisma/client';

export class BulkTasksDto {
  @ApiProperty({ example: ['task-id-1', 'task-id-2'], description: 'List of task IDs' })
  @IsArray()
  @IsString({ each: true })
  taskIds: string[];

  @ApiProperty({ enum: Status, required: false, description: 'New status for bulk update' })
  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}
