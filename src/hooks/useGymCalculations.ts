"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import { calculateMidpoint, haversineDistance } from "@/lib/distance";
import {
  fetchTravelTimes,
  calculateFairnessScore,
  TravelTimeMap,
} from "@/lib/travelTime";
import { GYMS } from "@/data/gyms";
import type { Coordinates, RankedGym, TravelTimeStatus } from "@/types";

export function useGymCalculations(
  personA: Coordinates | null,
  personB: Coordinates | null
) {
  const [travelTimes, setTravelTimes] = useState<TravelTimeMap | null>(null);
  const [travelTimeStatus, setTravelTimeStatus] =
    useState<TravelTimeStatus>("pending");

  // Fetch travel times when both coordinates are available
  useEffect(() => {
    if (!personA || !personB) {
      setTravelTimes(null);
      setTravelTimeStatus("pending");
      return;
    }

    let cancelled = false;

    async function loadTravelTimes() {
      setTravelTimeStatus("pending");
      try {
        const times = await fetchTravelTimes(personA!, personB!, GYMS);
        if (!cancelled) {
          setTravelTimes(times);
          setTravelTimeStatus("loaded");
        }
      } catch (error) {
        console.error("Failed to fetch travel times:", error);
        if (!cancelled) {
          setTravelTimes(null);
          setTravelTimeStatus("error");
        }
      }
    }

    loadTravelTimes();

    return () => {
      cancelled = true;
    };
  }, [personA, personB]);

  // Calculate ranked gyms with travel times
  const result = useMemo(() => {
    if (!personA || !personB) {
      return { midpoint: null, rankedGyms: [], isLoading: true };
    }

    const midpoint = calculateMidpoint(personA, personB);

    const rankedGyms: RankedGym[] = GYMS.map((gym) => {
      const distanceFromA = haversineDistance(personA, gym);
      const distanceFromB = haversineDistance(personB, gym);
      const distanceFromMidpoint = haversineDistance(midpoint, gym);
      const combinedDistance = distanceFromA + distanceFromB;

      // Get travel times if available
      const times = travelTimes?.get(gym.id);
      const travelTimeFromA = times?.timeFromA ?? null;
      const travelTimeFromB = times?.timeFromB ?? null;

      // Calculate travel time score if both times are available
      const travelTimeScore =
        travelTimeFromA !== null && travelTimeFromB !== null
          ? calculateFairnessScore(travelTimeFromA, travelTimeFromB)
          : null;

      return {
        ...gym,
        distanceFromA,
        distanceFromB,
        distanceFromMidpoint,
        combinedDistance,
        fairnessScore: Math.abs(distanceFromA - distanceFromB),
        travelTimeFromA,
        travelTimeFromB,
        travelTimeScore,
      };
    });

    // Sort by travel time score if available, otherwise by combined distance
    rankedGyms.sort((a, b) => {
      // If we have travel times, use them for primary ranking
      if (a.travelTimeScore !== null && b.travelTimeScore !== null) {
        return a.travelTimeScore - b.travelTimeScore;
      }

      // If only one has travel time, prioritize the one with data
      if (a.travelTimeScore !== null) return -1;
      if (b.travelTimeScore !== null) return 1;

      // Fall back to distance-based ranking
      const distanceDiff = a.combinedDistance - b.combinedDistance;
      if (Math.abs(distanceDiff) < 0.5) {
        return a.fairnessScore - b.fairnessScore;
      }
      return distanceDiff;
    });

    return {
      midpoint,
      rankedGyms,
      isLoading: travelTimeStatus === "pending",
    };
  }, [personA, personB, travelTimes, travelTimeStatus]);

  return {
    ...result,
    travelTimeStatus,
  };
}
