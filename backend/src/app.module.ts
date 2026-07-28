import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { CommentsModule } from './comments/comments.module';
import { NotificationsModule } from './notifications/notifications.module';
import { RealtimeModule } from './realtime/realtime.module';
import { UsersModule } from './users/users.module';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    TasksModule,
    CommentsModule,
    NotificationsModule,
    RealtimeModule,
    UsersModule,
    ActivityLogsModule,
  ],
})
export class AppModule {}
