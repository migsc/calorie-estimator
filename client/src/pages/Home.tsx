import { useState } from "react";
import { useDebounce } from "use-debounce";
import { motion, AnimatePresence } from "framer-motion";
import { KeyRound, CheckCircle2, AlertCircle, Sparkles, Loader2, Utensils } from "lucide-react";
import { useEstimate } from "@/hooks/use-estimate";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [inputText, setInputText] = useState("");
  
  // Requirement: Debounce typing (600-1000ms)
  const [debouncedText] = useDebounce(inputText, 800);

  const { calories, isLoading, error } = useEstimate(debouncedText, apiKey);

  const hasKey = apiKey.trim().length > 0;
  const isInputDisabled = !hasKey;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-noise relative overflow-hidden">
      {/* Decorative background blurs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[800px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl mx-auto space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white shadow-sm border border-border/50 mb-2">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
            Calorie Estimator
          </h1>
          <p className="text-muted-foreground text-sm md:text-base">
            Describe your meal and let AI calculate the nutritional value.
          </p>
        </div>

        {/* Main Interface */}
        <div className="bg-card rounded-[24px] p-6 sm:p-8 shadow-xl shadow-black/[0.03] border border-border/60">
          
          {/* API Key Section */}
          <div className="space-y-3 mb-8">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-muted-foreground" />
                API Key
              </label>
              <AnimatePresence mode="popLayout">
                {hasKey ? (
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-medium border border-emerald-200/50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Key set
                  </motion.span>
                ) : (
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-medium border border-amber-200/50"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    Missing key
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            
            <Input
              type="password"
              placeholder="Enter your API key to begin..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="h-12 px-4 rounded-xl bg-muted/30 border-border focus-visible:ring-primary/20 transition-all"
            />
          </div>

          <hr className="border-border/60 mb-8" />

          {/* Food Input Section */}
          <div className="space-y-4">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Utensils className="w-4 h-4 text-muted-foreground" />
              What did you eat?
            </label>
            <div className="relative group">
              <Textarea
                placeholder={isInputDisabled ? "Set your API key first" : "e.g., A large bowl of oatmeal with blueberries and a dollop of peanut butter..."}
                disabled={isInputDisabled}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[140px] resize-none p-4 rounded-xl bg-muted/30 border-border focus-visible:ring-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-base"
              />
              
              {/* Character hint */}
              {!isInputDisabled && inputText.length > 0 && inputText.length < 3 && (
                <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
                  Keep typing...
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {(isLoading || error || calories !== null) && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className={`
                p-6 rounded-[24px] border border-border/60 shadow-lg shadow-black/[0.02] flex items-center justify-center min-h-[100px]
                ${error ? 'bg-red-50 border-red-100' : 'bg-white'}
              `}>
                
                {isLoading ? (
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-3 text-muted-foreground"
                  >
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span className="text-sm font-medium">Estimating...</span>
                  </motion.div>
                ) : error ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-3 text-destructive w-full"
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <span className="font-semibold">{typeof error === 'string' ? error : 'An error occurred'}</span>
                    </div>
                    {typeof error === 'object' && error !== null && (
                      <div className="w-full mt-2 p-3 rounded-lg bg-red-100/50 text-xs font-mono overflow-auto max-h-[200px] whitespace-pre-wrap text-left border border-red-200">
                        {JSON.stringify(error, null, 2)}
                      </div>
                    )}
                  </motion.div>
                ) : calories !== null ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", bounce: 0.4 }}
                    className="text-center"
                  >
                    <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                      Estimated Calories
                    </div>
                    <div className="text-5xl font-bold tracking-tight text-foreground flex items-baseline justify-center gap-1">
                      {calories} <span className="text-xl font-medium text-muted-foreground">kcal</span>
                    </div>
                  </motion.div>
                ) : null}
                
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}
