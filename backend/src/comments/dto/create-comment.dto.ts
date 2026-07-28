import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'This is a very helpful comment.', description: 'The text content of the comment' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  content: string;
}
