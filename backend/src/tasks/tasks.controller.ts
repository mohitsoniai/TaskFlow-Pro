import { Controller, Post, Get, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { BulkTasksDto } from './dto/bulk-tasks.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { Status, Priority, Category } from '@prisma/client';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({ status: 201, description: 'Task successfully created' })
  createTask(@GetUser('id') userId: string, @Body() dto: CreateTaskDto) {
    return this.tasksService.createTask(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tasks with search, filter, sort and pagination' })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: Status })
  @ApiQuery({ name: 'priority', required: false, enum: Priority })
  @ApiQuery({ name: 'category', required: false, enum: Category })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  findAll(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Query('search') search?: string,
    @Query('status') status?: Status,
    @Query('priority') priority?: Priority,
    @Query('category') category?: Category,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('includeDeleted') includeDeleted?: boolean,
  ) {
    return this.tasksService.findAll(userId, role, {
      search,
      status,
      priority,
      category,
      sortBy,
      sortOrder,
      page,
      limit,
      includeDeleted: String(includeDeleted) === 'true',
    });
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics and chart details' })
  @ApiResponse({ status: 200, description: 'Dashboard stats returned' })
  getDashboardStats(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
  ) {
    return this.tasksService.getDashboardStats(userId, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific task by ID' })
  @ApiResponse({ status: 200, description: 'Task details returned' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  findOne(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Param('id') id: string,
  ) {
    return this.tasksService.findOne(userId, role, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a specific task' })
  @ApiResponse({ status: 200, description: 'Task successfully updated' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  updateTask(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.updateTask(userId, role, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete a specific task' })
  @ApiResponse({ status: 200, description: 'Task successfully soft-deleted' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  deleteTask(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Param('id') id: string,
  ) {
    return this.tasksService.deleteTask(userId, role, id);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: 'Restore a soft-deleted task' })
  @ApiResponse({ status: 200, description: 'Task successfully restored' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  restoreTask(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Param('id') id: string,
  ) {
    return this.tasksService.restoreTask(userId, role, id);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a task' })
  @ApiResponse({ status: 201, description: 'Task successfully duplicated' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  duplicateTask(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Param('id') id: string,
  ) {
    return this.tasksService.duplicateTask(userId, role, id);
  }

  @Post('bulk-delete')
  @ApiOperation({ summary: 'Bulk soft-delete tasks' })
  @ApiResponse({ status: 200, description: 'Tasks successfully deleted' })
  bulkDelete(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Body() dto: BulkTasksDto,
  ) {
    return this.tasksService.bulkDelete(userId, role, dto.taskIds);
  }

  @Post('bulk-update-status')
  @ApiOperation({ summary: 'Bulk update task statuses' })
  @ApiResponse({ status: 200, description: 'Task statuses successfully updated' })
  bulkUpdateStatus(
    @GetUser('id') userId: string,
    @GetUser('role') role: string,
    @Body() dto: BulkTasksDto,
  ) {
    if (!dto.status) {
      throw new Error('Status field is required for bulk update');
    }
    return this.tasksService.bulkUpdateStatus(userId, role, dto.taskIds, dto.status);
  }
}
