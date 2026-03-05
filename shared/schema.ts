import { z } from "zod";

export const estimateRequestSchema = z.object({
  foodText: z.string().min(3, "Food description must be at least 3 characters long"),
  apiKey: z.string().min(1, "API key is required"),
});

export type EstimateRequest = z.infer<typeof estimateRequestSchema>;

export const estimateResponseSchema = z.object({
  calories: z.number(),
});

export type EstimateResponse = z.infer<typeof estimateResponseSchema>;
