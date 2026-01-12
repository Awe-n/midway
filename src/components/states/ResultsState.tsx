"use client";

import { motion } from "framer-motion";
import { ANIMATION, BRAND_INFO, COLORS } from "@/lib/constants";
import { formatDistance, formatTravelTime } from "@/lib/distance";
import { GymLogo } from "@/components/ui/GymLogo";
import type { RankedGym, TravelTimeStatus } from "@/types";

interface ResultsStateProps {
  gyms: RankedGym[];
  selectedGymId: string | null;
  onGymSelect: (gymId: string) => void;
  isLoadingTravelTimes?: boolean;
  travelTimeStatus?: TravelTimeStatus;
}

export function ResultsState({
  gyms,
  selectedGymId,
  onGymSelect,
  isLoadingTravelTimes = false,
  travelTimeStatus = "pending",
}: ResultsStateProps) {
  const hasTravelTimes = travelTimeStatus === "loaded";

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-4 pt-2 pb-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-foreground">
          Les meilleures salles pour vous
        </h2>
        <p className="text-sm text-text-muted">
          {hasTravelTimes
            ? "Triées par temps de trajet équitable"
            : "Triées par distance combinée"}
        </p>
      </div>

      {/* Loading indicator */}
      {isLoadingTravelTimes && (
        <div className="px-4 py-3 bg-primary/5 border-b border-primary/10 flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-sm text-primary">
            Calcul des temps de trajet...
          </span>
        </div>
      )}

      {/* Error state */}
      {travelTimeStatus === "error" && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 text-sm text-amber-700">
          Temps de trajet indisponibles, distances affichées
        </div>
      )}

      {/* Gym list */}
      <motion.div
        className="flex-1 overflow-y-auto px-4 py-2"
        variants={ANIMATION.listContainer}
        initial="initial"
        animate="animate"
      >
        {gyms.map((gym, index) => {
          const brand = BRAND_INFO[gym.brand];
          const isSelected = gym.id === selectedGymId;

          return (
            <motion.button
              key={gym.id}
              variants={ANIMATION.listItem}
              onClick={() => onGymSelect(gym.id)}
              className={`w-full text-left p-4 rounded-xl mb-2 transition-all ${
                isSelected
                  ? "bg-primary/10 ring-2 ring-primary/40"
                  : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Rank badge */}
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    index === 0
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-text-muted"
                  }`}
                >
                  {index + 1}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <GymLogo brand={gym.brand} size={16} />
                    <span className="text-xs text-text-light uppercase tracking-wide">
                      {brand.name}
                    </span>
                  </div>
                  <h3 className="font-semibold text-foreground truncate">
                    {gym.name}
                  </h3>
                  <p className="text-sm text-text-muted truncate">
                    {gym.address}
                  </p>

                  {/* Travel times / Distances */}
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <div className="flex items-center gap-1">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: COLORS.personA }}
                      />
                      <span className="text-text-muted">
                        {gym.travelTimeFromA !== null
                          ? formatTravelTime(gym.travelTimeFromA)
                          : formatDistance(gym.distanceFromA)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: COLORS.personB }}
                      />
                      <span className="text-text-muted">
                        {gym.travelTimeFromB !== null
                          ? formatTravelTime(gym.travelTimeFromB)
                          : formatDistance(gym.distanceFromB)}
                      </span>
                    </div>
                    {!hasTravelTimes && (
                      <div className="text-text-light">
                        Total: {formatDistance(gym.combinedDistance)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <svg
                  className="w-5 h-5 text-gray-400 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Footer hint */}
      <div className="px-4 py-3 border-t border-gray-200 text-center">
        <p className="text-xs text-text-light">
          Appuie sur une salle pour la voir sur la carte
        </p>
      </div>
    </div>
  );
}
