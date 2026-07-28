import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*', // In production, refine to client URL
  },
})
export class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('RealtimeGateway');

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway Initialized');
  }

  handleConnection(client: Socket, ...args: any[]) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // Broadcasters
  sendTaskCreated(task: any) {
    this.server.emit('task_created', task);
    this.sendStatsUpdated();
  }

  sendTaskUpdated(task: any) {
    this.server.emit('task_updated', task);
    this.sendStatsUpdated();
  }

  sendTaskDeleted(taskId: string) {
    this.server.emit('task_deleted', taskId);
    this.sendStatsUpdated();
  }

  sendNotification(userId: string, notification: any) {
    // We can emit to all, or targeted. For simplicity, we emit and client filters,
    // or we can emit to specific rooms (user room). Let's emit to a room specific to user: `user_${userId}`
    this.server.to(`user_${userId}`).emit('notification', notification);
    // Also emit a general notification for simplicity in case client doesn't use rooms
    this.server.emit(`notification_${userId}`, notification);
  }

  sendStatsUpdated() {
    this.server.emit('stats_updated');
  }

  @SubscribeMessage('join_room')
  handleJoinRoom(client: Socket, userId: string) {
    client.join(`user_${userId}`);
    this.logger.log(`Client ${client.id} joined room user_${userId}`);
  }
}
