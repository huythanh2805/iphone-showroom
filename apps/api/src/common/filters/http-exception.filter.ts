import { ArgumentsHost, ExceptionFilter } from "@nestjs/common";
import { Catch, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { Response } from "express";

interface ErrorDetail {
  field?: string;
  message: string;
}

interface NormalizedError {
  status: number;
  code: string;
  message: string;
  details?: ErrorDetail[];
}

const CODE_BY_STATUS: Record<number, string> = {
  400: "VALIDATION_ERROR",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  429: "RATE_LIMITED",
};

/**
 * Single place every thrown error becomes an HTTP response. Guarantees the
 * client never sees a stack trace, a Prisma error message, or any shape other
 * than the documented error envelope (docs/api.md).
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const normalized = this.normalize(exception);

    if (normalized.status >= 500) {
      this.logger.error(
        `Unhandled exception: ${normalized.message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(normalized.status).json({
      success: false,
      error: {
        code: normalized.code,
        message: normalized.message,
        ...(normalized.details ? { details: normalized.details } : {}),
      },
    });
  }

  private normalize(exception: unknown): NormalizedError {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const code = CODE_BY_STATUS[status] ?? "ERROR";

      if (typeof body === "object" && body !== null && "message" in body) {
        const rawMessage = (body as { message: unknown }).message;
        if (Array.isArray(rawMessage)) {
          return {
            status,
            code,
            message: "Validation failed",
            details: rawMessage.map((m) => ({ message: String(m) })),
          };
        }
        return { status, code, message: String(rawMessage) };
      }

      return { status, code, message: exception.message };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    };
  }
}
