import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { Status, Priority, Category, Prisma } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private activityLogs: ActivityLogsService,
    private notifications: NotificationsService,
    private realtimeGateway: RealtimeGateway,
  ) {}

  private checkTaskPermission(task: any, userId: string, role: string) {
    if (role === 'ADMIN') return;
    if (task.creatorId !== userId && task.assignedUserId !== userId) {
      throw new ForbiddenException('You do not have permission to access this task');
    }
  }

  async createTask(userId: string, dto: CreateTaskDto) {
    const task = await this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status || Status.TODO,
        priority: dto.priority || Priority.MEDIUM,
        category: dto.category || Category.OTHERS,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        creatorId: userId,
        assignedUserId: dto.assignedUserId || null,
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true, email: true } },
      },
    });

    await this.activityLogs.log(
      userId,
      'TASK_CREATE',
      `Created task "${task.title}"`,
      task.id,
    );

    if (task.assignedUserId && task.assignedUserId !== userId) {
      await this.notifications.createNotification(
        task.assignedUserId,
        `You have been assigned a new task: "${task.title}"`,
      );
    }

    this.realtimeGateway.sendTaskCreated(task);
    return task;
  }

  async findAll(
    userId: string,
    role: string,
    query: {
      search?: string;
      status?: Status;
      priority?: Priority;
      category?: Category;
      sortBy?: string;
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
      includeDeleted?: boolean;
    },
  ) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Number(query.limit) || 10);
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      isDeleted: query.includeDeleted ? undefined : false,
    };

    // Scoped access: regular users only see their own/assigned tasks
    if (role !== 'ADMIN') {
      where.OR = [
        { creatorId: userId },
        { assignedUserId: userId },
      ];
    }

    if (query.search) {
      where.OR = [
        ...(where.OR || []),
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.status) where.status = query.status;
    if (query.priority) where.priority = query.priority;
    if (query.category) where.category = query.category;

    // Sorting maps
    let orderBy: any = { createdAt: 'desc' };
    if (query.sortBy) {
      const order = query.sortOrder || 'desc';
      if (query.sortBy === 'deadline' || query.sortBy === 'dueDate') {
        orderBy = { dueDate: order };
      } else if (query.sortBy === 'highestPriority') {
        // High priority sorting requires logic. Prisma enum order depends on alphabetical or custom order.
        // We can sort by priority field directly, or falls back to createdAt
        orderBy = { priority: order };
      } else {
        orderBy = { [query.sortBy]: order };
      }
    }

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          assignedUser: { select: { id: true, name: true, email: true } },
          creator: { select: { id: true, name: true, email: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      tasks,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(userId: string, role: string, id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true, email: true } },
        comments: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
        activityLogs: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.checkTaskPermission(task, userId, role);
    return task;
  }

  async updateTask(userId: string, role: string, id: string, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.checkTaskPermission(task, userId, role);

    const oldStatus = task.status;
    const oldAssigneeId = task.assignedUserId;

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        category: dto.category,
        dueDate: dto.dueDate !== undefined ? (dto.dueDate ? new Date(dto.dueDate) : null) : undefined,
        assignedUserId: dto.assignedUserId !== undefined ? dto.assignedUserId : undefined,
        isDeleted: dto.isDeleted,
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true, email: true } },
      },
    });

    // Logging changes
    if (dto.status && dto.status !== oldStatus) {
      await this.activityLogs.log(
        userId,
        'TASK_STATUS_CHANGE',
        `Changed task status from ${oldStatus} to ${dto.status}`,
        id,
      );
      if (dto.status === Status.COMPLETED) {
        await this.notifications.createNotification(
          task.creatorId,
          `Task completed: "${task.title}"`,
        );
      }
    } else {
      await this.activityLogs.log(
        userId,
        'TASK_UPDATE',
        `Updated task properties`,
        id,
      );
    }

    if (dto.assignedUserId && dto.assignedUserId !== oldAssigneeId) {
      await this.notifications.createNotification(
        dto.assignedUserId,
        `You have been assigned to task: "${task.title}"`,
      );
    }

    this.realtimeGateway.sendTaskUpdated(updatedTask);
    return updatedTask;
  }

  async deleteTask(userId: string, role: string, id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.checkTaskPermission(task, userId, role);

    const deleted = await this.prisma.task.update({
      where: { id },
      data: { isDeleted: true },
    });

    await this.activityLogs.log(
      userId,
      'TASK_DELETE',
      `Soft-deleted task "${task.title}"`,
      id,
    );

    this.realtimeGateway.sendTaskDeleted(id);
    return deleted;
  }

  async restoreTask(userId: string, role: string, id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.checkTaskPermission(task, userId, role);

    const restored = await this.prisma.task.update({
      where: { id },
      data: { isDeleted: false },
    });

    await this.activityLogs.log(
      userId,
      'TASK_RESTORE',
      `Restored task "${task.title}"`,
      id,
    );

    this.realtimeGateway.sendTaskCreated(restored);
    return restored;
  }

  async duplicateTask(userId: string, role: string, id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.checkTaskPermission(task, userId, role);

    const duplicated = await this.prisma.task.create({
      data: {
        title: `Copy of ${task.title}`,
        description: task.description,
        status: Status.TODO,
        priority: task.priority,
        category: task.category,
        dueDate: task.dueDate,
        creatorId: userId,
        assignedUserId: task.assignedUserId,
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true, email: true } },
      },
    });

    await this.activityLogs.log(
      userId,
      'TASK_DUPLICATE',
      `Duplicated task "${task.title}" to Copy`,
      duplicated.id,
    );

    this.realtimeGateway.sendTaskCreated(duplicated);
    return duplicated;
  }

  async bulkDelete(userId: string, role: string, taskIds: string[]) {
    // Validate tasks existence & permissions
    const tasks = await this.prisma.task.findMany({
      where: { id: { in: taskIds } },
    });

    if (tasks.length !== taskIds.length) {
      throw new BadRequestException('Some task IDs are invalid');
    }

    for (const task of tasks) {
      this.checkTaskPermission(task, userId, role);
    }

    await this.prisma.task.updateMany({
      where: { id: { in: taskIds } },
      data: { isDeleted: true },
    });

    for (const task of tasks) {
      await this.activityLogs.log(
        userId,
        'TASK_DELETE',
        `Bulk soft-deleted task "${task.title}"`,
        task.id,
      );
      this.realtimeGateway.sendTaskDeleted(task.id);
    }

    return { count: tasks.length };
  }

  async bulkUpdateStatus(userId: string, role: string, taskIds: string[], status: Status) {
    const tasks = await this.prisma.task.findMany({
      where: { id: { in: taskIds } },
    });

    if (tasks.length !== taskIds.length) {
      throw new BadRequestException('Some task IDs are invalid');
    }

    for (const task of tasks) {
      this.checkTaskPermission(task, userId, role);
    }

    await this.prisma.task.updateMany({
      where: { id: { in: taskIds } },
      data: { status },
    });

    for (const task of tasks) {
      await this.activityLogs.log(
        userId,
        'TASK_STATUS_CHANGE',
        `Bulk updated status to ${status} on task "${task.title}"`,
        task.id,
      );
      
      const updated = { ...task, status };
      this.realtimeGateway.sendTaskUpdated(updated);
    }

    return { count: tasks.length };
  }

  async getDashboardStats(userId: string, role: string) {
    const where: Prisma.TaskWhereInput = { isDeleted: false };
    const logWhere: Prisma.ActivityLogWhereInput = {};

    if (role !== 'ADMIN') {
      where.OR = [
        { creatorId: userId },
        { assignedUserId: userId },
      ];
      logWhere.userId = userId;
    }

    const tasks = await this.prisma.task.findMany({ where });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === Status.COMPLETED).length;
    const pendingTasks = tasks.filter((t) => t.status === Status.TODO || t.status === Status.IN_PROGRESS).length;
    const cancelledTasks = tasks.filter((t) => t.status === Status.CANCELLED).length;

    const now = new Date();
    const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== Status.COMPLETED && t.status !== Status.CANCELLED).length;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todayTasks = tasks.filter((t) => {
      if (!t.dueDate) return false;
      const date = new Date(t.dueDate);
      return date >= startOfToday && date <= endOfToday;
    }).length;

    // Charts Data
    // 1. Status pie chart
    const statusDistribution = [
      { name: 'Todo', value: tasks.filter((t) => t.status === Status.TODO).length },
      { name: 'In Progress', value: tasks.filter((t) => t.status === Status.IN_PROGRESS).length },
      { name: 'Completed', value: tasks.filter((t) => t.status === Status.COMPLETED).length },
      { name: 'Cancelled', value: tasks.filter((t) => t.status === Status.CANCELLED).length },
    ];

    // 2. Priority distribution
    const priorityDistribution = [
      { name: 'Low', value: tasks.filter((t) => t.priority === Priority.LOW).length },
      { name: 'Medium', value: tasks.filter((t) => t.priority === Priority.MEDIUM).length },
      { name: 'High', value: tasks.filter((t) => t.priority === Priority.HIGH).length },
      { name: 'Critical', value: tasks.filter((t) => t.priority === Priority.CRITICAL).length },
    ];

    // 3. Category distribution
    const categoryDistribution = Object.values(Category).map((cat) => ({
      name: cat.charAt(0) + cat.slice(1).toLowerCase(),
      value: tasks.filter((t) => t.category === cat).length,
    }));

    // 4. Weekly productivity (completed tasks per day of the week, last 7 days)
    const weeklyProductivity: { day: string; completed: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const completedCount = tasks.filter((t) => {
        if (t.status !== Status.COMPLETED) return false;
        const compDate = new Date(t.updatedAt);
        return compDate >= d && compDate <= dayEnd;
      }).length;

      weeklyProductivity.push({ day: dayName, completed: completedCount });
    }

    // 5. Monthly productivity (last 6 months)
    const monthlyProductivity: { month: string; completed: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

      const monthName = d.toLocaleDateString('en-US', { month: 'short' });
      const completedCount = tasks.filter((t) => {
        if (t.status !== Status.COMPLETED) return false;
        const compDate = new Date(t.updatedAt);
        return compDate >= monthStart && compDate <= monthEnd;
      }).length;

      monthlyProductivity.push({ month: monthName, completed: completedCount });
    }

    // Recent Activity Logs
    const recentActivities = await this.prisma.activityLog.findMany({
      where: logWhere,
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    // Upcoming deadlines (next 7 days, uncompleted, non-deleted)
    const upcomingDeadlines = tasks
      .filter((t) => {
        if (!t.dueDate || t.status === Status.COMPLETED || t.status === Status.CANCELLED) return false;
        const due = new Date(t.dueDate);
        const maxDue = new Date();
        maxDue.setDate(maxDue.getDate() + 7);
        return due >= now && due <= maxDue;
      })
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 5);

    // Recent Tasks
    const recentTasks = [...tasks]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    return {
      stats: {
        totalTasks,
        completedTasks,
        pendingTasks,
        cancelledTasks,
        overdueTasks,
        todayTasks,
      },
      charts: {
        statusDistribution,
        priorityDistribution,
        categoryDistribution,
        weeklyProductivity,
        monthlyProductivity,
      },
      recentActivities,
      upcomingDeadlines,
      recentTasks,
    };
  }
}
