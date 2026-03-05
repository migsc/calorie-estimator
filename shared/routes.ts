import { z } from 'zod';
import { estimateRequestSchema, estimateResponseSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  badRequest: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  estimate: {
    create: {
      method: 'POST' as const,
      path: '/api/estimate' as const,
      input: estimateRequestSchema,
      responses: {
        200: estimateResponseSchema,
        400: errorSchemas.badRequest,
        422: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type EstimateInput = z.infer<typeof api.estimate.create.input>;
export type EstimateSuccessResponse = z.infer<typeof api.estimate.create.responses[200]>;
