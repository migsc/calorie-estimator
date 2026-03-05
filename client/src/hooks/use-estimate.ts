import { useState, useEffect } from "react";
import { api, type EstimateSuccessResponse } from "@shared/routes";

interface UseEstimateResult {
  calories: number | null;
  isLoading: boolean;
  error: string | null;
}

export function useEstimate(foodText: string, apiKey: string): UseEstimateResult {
  const [calories, setCalories] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Requirements: Only call POST if key is present and text >= 3 chars
    if (!apiKey || foodText.trim().length < 3) {
      setCalories(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    // Requirements: Cancel/abort previous in-flight requests
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchEstimate = async () => {
      setIsLoading(true);
      setError(null);
      setCalories(null);

      try {
        const response = await fetch(api.estimate.create.path, {
          method: api.estimate.create.method,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            foodText: foodText.trim(),
            apiKey: apiKey.trim(),
          }),
          signal, // Attach the abort signal
        });

        if (!response.ok) {
          // If the backend returns a defined error schema, try to parse it
          try {
            const errorData = await response.json();
            throw new Error(errorData.message || "Failed to estimate calories");
          } catch (e) {
            throw new Error(`HTTP Error: ${response.status}`);
          }
        }

        const data = await response.json();
        
        // Validate response using the shared schema
        const validated = api.estimate.create.responses[200].parse(data);
        setCalories(validated.calories);
        
      } catch (err: unknown) {
        // Ignore AbortErrors as they are expected behavior on rapid typing
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        
        console.error("Estimation failed:", err);
        setError("Invalid response from model");
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchEstimate();

    // Cleanup function aborts the fetch if the effect re-runs (e.g. typing continues)
    return () => {
      controller.abort();
    };
  }, [foodText, apiKey]); // Effect runs whenever the debounced text or key changes

  return { calories, isLoading, error };
}
