import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsDateString, IsBoolean } from 'class-validator';
import { Status, Priority, Category } from '@prisma/client';

export class UpdateTaskDto {
  @ApiProperty({ example: 'Implement Authentication', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ example: 'Create endpoints for sign-up, sign-in', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: Status, required: false })
  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @ApiProperty({ enum: Priority, required: false })
  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;

  @ApiProperty({ enum: Category, required: false })
  @IsEnum(Category)
  @IsOptional()
  category?: Category;

  @ApiProperty({ example: '2026-08-15T12:00:00.000Z', required: false })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({ example: 'user-uuid-1234', required: false })
  @IsString()
  @IsOptional()
  assignedUserId?: string;

  @ApiProperty({ example: false, required: false, description: 'Soft delete flag' })
  @IsBoolean()
  @IsOptional()
  isDeleted?: boolean;
}
