"use client";

import { useState, useCallback } from "react";
import type { Coordinates, GeolocationStatus } from "@/types";

interface GeolocationState {
  status: GeolocationStatus;
  coordinates: Coordinates | null;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    status: "idle",
    coordinates: null,
    error: null,
  });

  const requestLocation = useCallback(() => {
    // Check browser support
    if (!navigator.geolocation) {
      setState({
        status: "unavailable",
        coordinates: null,
        error: "La géolocalisation n'est pas supportée par votre navigateur",
      });
      return;
    }

    setState((prev) => ({ ...prev, status: "requesting" }));

    navigator.geolocation.getCurrentPosition(
      // Success
      (position) => {
        setState({
          status: "success",
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          error: null,
        });
      },
      // Error
      (error) => {
        let status: GeolocationStatus = "error";
        let message = "Une erreur est survenue";

        switch (error.code) {
          case error.PERMISSION_DENIED:
            status = "denied";
            message = "Accès à la localisation refusé";
            break;
          case error.POSITION_UNAVAILABLE:
            status = "unavailable";
            message = "Position non disponible";
            break;
          case error.TIMEOUT:
            status = "timeout";
            message = "Délai de localisation dépassé";
            break;
        }

        setState({ status, coordinates: null, error: message });
      },
      // Options
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  const reset = useCallback(() => {
    setState({
      status: "idle",
      coordinates: null,
      error: null,
    });
  }, []);

  return { ...state, requestLocation, reset };
}
