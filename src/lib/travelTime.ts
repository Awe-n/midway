import type { Coordinates, Gym } from "@/types";

export interface TravelTimeResult {
  gymId: string;
  timeFromA: number | null; // minutes
  timeFromB: number | null; // minutes
}

export type TravelTimeMap = Map<string, { timeFromA: number; timeFromB: number }>;

/**
 * Fetches a single transit journey time from Navitia API
 * @param from Origin coordinates
 * @param to Destination coordinates
 * @returns Duration in minutes, or null if no route found
 */
async function fetchTransitTime(
  from: Coordinates,
  to: Coordinates,
  apiKey: string
): Promise<number | null> {
  // Navitia uses format: lng;lat (semicolon separated, longitude first)
  const fromStr = `${from.lng};${from.lat}`;
  const toStr = `${to.lng};${to.lat}`;

  const url = `https://api.navitia.io/v1/coverage/fr-idf/journeys?from=${fromStr}&to=${toStr}&count=1`;

  const response = await fetch(url, {
    headers: {
      Authorization: apiKey,
    },
  });

  if (!response.ok) {
    console.error(`Navitia API error: ${response.status}`);
    return null;
  }

  const data = await response.json();

  // Check if we got any journeys
  if (!data.journeys || data.journeys.length === 0) {
    return null;
  }

  // Get the first (best) journey duration in seconds
  const durationSeconds = data.journeys[0].duration;
  return durationSeconds / 60; // Convert to minutes
}

/**
 * Fetches travel times from two origins (Person A and B) to all gyms
 * using Navitia API for Paris public transit.
 *
 * Returns a Map of gymId -> { timeFromA, timeFromB } in minutes.
 */
export async function fetchTravelTimes(
  personA: Coordinates,
  personB: Coordinates,
  gyms: Gym[]
): Promise<TravelTimeMap> {
  const apiKey = process.env.NEXT_PUBLIC_NAVITIA_API_KEY;
  if (!apiKey) {
    throw new Error("Navitia API key is missing (NEXT_PUBLIC_NAVITIA_API_KEY)");
  }

  // Fetch all travel times in parallel
  // We need 2 × 19 = 38 API calls
  const promises: Promise<{
    gymId: string;
    timeFromA: number | null;
    timeFromB: number | null;
  }>[] = gyms.map(async (gym) => {
    const gymCoords: Coordinates = { lat: gym.lat, lng: gym.lng };

    // Fetch both times in parallel for this gym
    const [timeFromA, timeFromB] = await Promise.all([
      fetchTransitTime(personA, gymCoords, apiKey),
      fetchTransitTime(personB, gymCoords, apiKey),
    ]);

    return {
      gymId: gym.id,
      timeFromA,
      timeFromB,
    };
  });

  const results = await Promise.all(promises);

  const resultMap: TravelTimeMap = new Map();

  for (const result of results) {
    if (result.timeFromA !== null && result.timeFromB !== null) {
      resultMap.set(result.gymId, {
        timeFromA: result.timeFromA,
        timeFromB: result.timeFromB,
      });
    }
  }

  return resultMap;
}

/**
 * Calculates the fairness-aware score for ranking.
 * Formula: average + 0.5 * |difference|
 *
 * This penalizes unequal travel times:
 * - 20min/20min = score 20 (fair, good)
 * - 1min/40min = score 40 (unfair, penalized)
 * - 15min/25min = score 25
 */
export function calculateFairnessScore(timeA: number, timeB: number): number {
  const average = (timeA + timeB) / 2;
  const difference = Math.abs(timeA - timeB);
  const fairnessPenalty = 0.5 * difference;
  return average + fairnessPenalty;
}
