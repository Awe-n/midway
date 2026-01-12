export interface Coordinates {
  lat: number;
  lng: number;
}

export type GymBrand = "arkose" | "climbing-district" | "blockout" | "climbup";

export interface Gym {
  id: string;
  name: string;
  brand: GymBrand;
  address: string;
  lat: number;
  lng: number;
}

export type TravelTimeStatus = "pending" | "loaded" | "error";

export interface RankedGym extends Gym {
  distanceFromA: number;
  distanceFromB: number;
  distanceFromMidpoint: number;
  combinedDistance: number;
  fairnessScore: number;
  // Travel time fields
  travelTimeFromA: number | null; // minutes
  travelTimeFromB: number | null; // minutes
  travelTimeScore: number | null; // fairness-aware ranking score
}

export type GeolocationStatus =
  | "idle"
  | "requesting"
  | "success"
  | "denied"
  | "unavailable"
  | "timeout"
  | "error";

export interface Session {
  id: string;
  person_a_lat: number;
  person_a_lng: number;
  person_b_lat: number | null;
  person_b_lng: number | null;
  created_at: string;
  expires_at: string;
}

export type AppState =
  | { type: "WELCOME" }
  | { type: "LOCATING_A" }
  | { type: "CREATING_SESSION"; personA: Coordinates }
  | { type: "WAITING_FOR_B"; personA: Coordinates; sessionId: string }
  | { type: "LOADING_SESSION"; sessionId: string }
  | { type: "JOIN"; personA: Coordinates; sessionId: string }
  | { type: "LOCATING_B"; personA: Coordinates; sessionId: string }
  | { type: "JOINING_SESSION"; personA: Coordinates; personB: Coordinates; sessionId: string }
  | { type: "RESULTS"; personA: Coordinates; personB: Coordinates }
  | { type: "ERROR"; message: string };
