"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { ANIMATION } from "@/lib/constants";

interface ErrorStateProps {
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  helpText?: string;
}

export function ErrorState({
  title,
  message,
  actionLabel,
  onAction,
  helpText,
}: ErrorStateProps) {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-white/95 backdrop-blur-sm p-6 z-20"
      {...ANIMATION.pageEnter}
    >
      <div className="max-w-sm text-center">
        {/* Error icon */}
        <motion.div
          className="mx-auto mb-6 w-16 h-16 rounded-full bg-error/20 flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
        >
          <svg
            className="w-8 h-8 text-error"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </motion.div>

        <motion.h2
          className="text-xl font-bold text-foreground mb-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {title}
        </motion.h2>

        <motion.p
          className="text-text-muted mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {message}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button onClick={onAction} size="lg" className="w-full">
            {actionLabel}
          </Button>
        </motion.div>

        {helpText && (
          <motion.p
            className="mt-4 text-sm text-text-light"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            {helpText}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
