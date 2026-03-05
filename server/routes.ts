import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post(api.estimate.create.path, async (req, res) => {
    try {
      // Validate request
      const input = api.estimate.create.input.parse(req.body);
      
      // Call OpenAI API using standard fetch
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${input.apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are a calorie estimation engine. Output only a single number representing estimated total calories for the described food. No other text. Assume typical portions unless quantities are specified."
            },
            {
              role: "user",
              content: input.foodText
            }
          ],
          temperature: 0,
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("OpenAI API error:", errorData);
        return res.status(response.status).json({ 
          message: "OpenAI API Error",
          details: errorData,
          statusCode: response.status
        });
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content?.trim();
      
      // Strict numeric parsing
      const calories = Number(content);
      
      if (isNaN(calories)) {
        console.error("Non-numeric response from model:", content);
        return res.status(500).json({ 
          message: "Invalid non-numeric response from model",
          details: { rawContent: content }
        });
      }

      res.status(200).json({ calories });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(422).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("Server error:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
