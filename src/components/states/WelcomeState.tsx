"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { ANIMATION } from "@/lib/constants";

interface WelcomeStateProps {
  onLocateMe: () => void;
  isLoading?: boolean;
}

export function WelcomeState({ onLocateMe, isLoading }: WelcomeStateProps) {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-end pb-safe z-10"
      {...ANIMATION.pageEnter}
    >
      {/* Gradient overlay - Light theme */}
      <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none" />

      {/* Content */}
      <motion.div
        className="relative z-10 w-full max-w-md px-6 pb-8 text-center"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        {/* Title */}
        <motion.h1
          className="text-4xl font-bold text-foreground mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Mid<span className="text-primary">Way</span>
        </motion.h1>

        <motion.p
          className="text-text-muted mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Trouve la salle d&apos;escalade parfaite entre toi et ton ami
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            onClick={onLocateMe}
            isLoading={isLoading}
            size="lg"
            className="w-full"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            Me localiser
          </Button>
        </motion.div>

        <motion.p
          className="text-text-light text-xs mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Ta position ne sera pas stockée
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
