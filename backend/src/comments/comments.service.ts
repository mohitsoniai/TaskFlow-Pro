import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private activityLogs: ActivityLogsService,
    private notifications: NotificationsService,
  ) {}

  async createComment(userId: string, taskId: string, content: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const comment = await this.prisma.comment.create({
      data: {
        content,
        taskId,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Audit Log
    await this.activityLogs.log(
      userId,
      'COMMENT_ADD',
      `Added a comment to task "${task.title}"`,
      taskId,
    );

    // Notify task assignee or creator
    const notifyTargets = new Set<string>();
    if (task.creatorId !== userId) {
      notifyTargets.add(task.creatorId);
    }
    if (task.assignedUserId && task.assignedUserId !== userId) {
      notifyTargets.add(task.assignedUserId);
    }

    for (const targetId of notifyTargets) {
      await this.notifications.createNotification(
        targetId,
        `New comment added on task "${task.title}" by ${comment.user.name}`,
      );
    }

    return comment;
  }

  async getComments(taskId: string) {
    return this.prisma.comment.findMany({
      where: { taskId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async deleteComment(userId: string, userRole: string, id: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You are not authorized to delete this comment');
    }

    await this.prisma.comment.delete({
      where: { id },
    });

    return { success: true };
  }
}
