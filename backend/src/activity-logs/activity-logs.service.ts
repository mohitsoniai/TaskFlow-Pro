import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ActivityLogsService {
  constructor(private prisma: PrismaService) {}

  async log(userId: string, action: string, details: string, taskId?: string) {
    return this.prisma.activityLog.create({
      data: {
        userId,
        action,
        details,
        taskId,
      },
    });
  }

  async getLogs(taskId?: string) {
    return this.prisma.activityLog.findMany({
      where: taskId ? { taskId } : undefined,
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
        createdAt: 'desc',
      },
    });
  }
}
