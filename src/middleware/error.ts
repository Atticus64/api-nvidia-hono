import type { MiddlewareHandler } from "hono";

export const errorHandler: MiddlewareHandler = async (c, next) => {
  try {
    await next();
  } catch (error) {
    const status =
      error instanceof Error && "status" in error
        ? Number((error as Record<string, unknown>).status)
        : 500;

    const message = error instanceof Error ? error.message : "Internal Server Error";

    c.res = c.json(
      {
        error: true,
        status,
        message,
      },
      status,
    );
  }
};

export const notFoundHandler: MiddlewareHandler = (c) => {
  return c.json(
    {
      error: true,
      status: 404,
      message: `Route ${c.req.method} ${c.req.path} not found`,
    },
    404,
  );
};
