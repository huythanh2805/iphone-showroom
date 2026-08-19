import { CallHandler, ExecutionContext, NestInterceptor } from "@nestjs/common";
import { Injectable } from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs";

export interface PaginatedPayload<T> {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

function isPaginatedPayload(
  value: unknown,
): value is PaginatedPayload<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "items" in value &&
    "meta" in value &&
    Array.isArray((value as PaginatedPayload<unknown>).items)
  );
}

/**
 * Wraps every controller return value in the { success, data, meta } envelope.
 * Controllers/use-cases return plain DTOs — this is the single place the
 * envelope shape is assembled, so it can never drift between endpoints.
 */
@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, unknown> {
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<unknown> {
    return next.handle().pipe(
      map((payload) => {
        if (isPaginatedPayload(payload)) {
          return { success: true, data: payload.items, meta: payload.meta };
        }
        return { success: true, data: payload };
      }),
    );
  }
}
