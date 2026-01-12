import type { Coordinates } from "@/types";

const PRECISION = 5;

export function encodeCoordinates(coords: Coordinates): string {
  const lat = coords.lat.toFixed(PRECISION);
  const lng = coords.lng.toFixed(PRECISION);
  const data = `${lat},${lng}`;

  // Base64 encode
  const base64 = btoa(data);

  // Make URL-safe: replace + with -, / with _, remove =
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCoordinates(encoded: string): Coordinates | null {
  try {
    // Restore standard Base64
    let base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");

    // Add padding if needed
    while (base64.length % 4) {
      base64 += "=";
    }

    // Decode
    const data = atob(base64);
    const [lat, lng] = data.split(",").map(Number);

    // Validate
    if (isNaN(lat) || isNaN(lng)) return null;
    if (lat < -90 || lat > 90) return null;
    if (lng < -180 || lng > 180) return null;

    return { lat, lng };
  } catch {
    return null;
  }
}
