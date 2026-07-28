import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, IsDateString } from 'class-validator';
import { Status, Priority, Category } from '@prisma/client';

export class CreateTaskDto {
  @ApiProperty({ example: 'Implement Authentication', description: 'The title of the task' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Create endpoints for sign-up, sign-in and refresh-token', description: 'The task description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ enum: Status, default: Status.TODO, required: false })
  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @ApiProperty({ enum: Priority, default: Priority.MEDIUM, required: false })
  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;

  @ApiProperty({ enum: Category, default: Category.OTHERS, required: false })
  @IsEnum(Category)
  @IsOptional()
  category?: Category;

  @ApiProperty({ example: '2026-08-15T12:00:00.000Z', required: false, description: 'Task deadline date' })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({ example: 'user-uuid-1234', required: false, description: 'User assigned to this task' })
  @IsString()
  @IsOptional()
  assignedUserId?: string;
}
