import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resContent: any = exception.getResponse();
      message = typeof resContent === 'object' ? resContent.message || exception.message : resContent;
      errors = typeof resContent === 'object' ? resContent.error || null : null;
    } else if (exception.code && exception.code.startsWith('P')) {
      // Prisma error codes (e.g., P2002 Unique Constraint)
      status = HttpStatus.BAD_REQUEST;
      message = 'Database operation constraint violation';
      this.logger.error(`Prisma Error: ${exception.message} (${exception.code})`);
    } else {
      this.logger.error(`Unhandled Exception: ${exception.message || exception}`, exception.stack);
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: Array.isArray(message) ? message[0] : message, // take first validation error if array
      errors: Array.isArray(message) ? message : errors,
      developerCredit: 'Developed by MOHIT SWARNKAR',
    });
  }
}
