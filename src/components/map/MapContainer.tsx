"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { MAPBOX_CONFIG, COLORS, BRAND_COLORS } from "@/lib/constants";
import { haversineDistance } from "@/lib/distance";
import type { Coordinates, RankedGym } from "@/types";

// Offset for overlapping markers (~50m)
const MARKER_OFFSET = 0.0005;

interface MapContainerProps {
  personA?: Coordinates | null;
  personB?: Coordinates | null;
  midpoint?: Coordinates | null;
  gyms?: RankedGym[];
  selectedGymId?: string | null;
  onGymSelect?: (gymId: string) => void;
}

export function MapContainer({
  personA,
  personB,
  midpoint,
  gyms,
  selectedGymId,
  onGymSelect,
}: MapContainerProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) {
      console.error("Mapbox token is missing");
      return;
    }

    mapboxgl.accessToken = token;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAPBOX_CONFIG.style,
      center: MAPBOX_CONFIG.defaultCenter,
      zoom: MAPBOX_CONFIG.defaultZoom,
      maxBounds: MAPBOX_CONFIG.maxBounds,
      attributionControl: false,
    });

    map.current.addControl(
      new mapboxgl.AttributionControl({ compact: true }),
      "bottom-left"
    );

    map.current.on("load", () => setLoaded(true));

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Create marker element
  const createMarkerElement = useCallback(
    (
      type: "personA" | "personB" | "midpoint" | "gym",
      gym?: RankedGym,
      isSelected?: boolean,
      isTopGym?: boolean
    ) => {
      const el = document.createElement("div");

      if (type === "personA" || type === "personB") {
        const color = type === "personA" ? COLORS.personA : COLORS.personB;
        el.innerHTML = `
        <div class="relative flex items-center justify-center animate-marker-enter">
          <div class="absolute w-12 h-12 rounded-full animate-ping opacity-30" style="background: ${color}"></div>
          <div class="relative w-8 h-8 rounded-full border-4 border-white shadow-lg flex items-center justify-center" style="background: ${color}">
            <div class="w-3 h-3 rounded-full bg-white"></div>
          </div>
          <div class="absolute -bottom-7 whitespace-nowrap px-2 py-1 bg-white rounded-full text-xs font-medium shadow-md text-gray-800">
            ${type === "personA" ? "Toi" : "Ton ami"}
          </div>
        </div>
      `;
      } else if (type === "midpoint") {
        el.innerHTML = `
        <div class="relative flex items-center justify-center">
          <div class="w-4 h-4 rounded-full border-2 border-white shadow-md" style="background: ${COLORS.midpoint}"></div>
        </div>
      `;
      } else if (type === "gym" && gym) {
        const color = BRAND_COLORS[gym.brand];
        const scale = isSelected ? "scale-125" : "";
        const zIndex = isSelected ? "z-10" : "";
        // Smaller markers for non-top gyms
        const size = isTopGym ? "w-6 h-6" : "w-4 h-4";
        const iconSize = isTopGym ? "w-3 h-3" : "w-2 h-2";
        const opacity = isTopGym ? "" : "opacity-70";
        el.innerHTML = `
        <div class="relative flex items-center justify-center cursor-pointer transition-transform ${scale} ${zIndex} ${opacity}">
          <div class="${size} rounded-full border-2 border-white shadow-md flex items-center justify-center" style="background: ${color}">
            <svg class="${iconSize} text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
        </div>
      `;
        el.style.cursor = "pointer";
        if (onGymSelect) {
          el.addEventListener("click", () => onGymSelect(gym.id));
        }
      }

      return el;
    },
    [onGymSelect]
  );

  // Update markers
  useEffect(() => {
    if (!map.current || !loaded) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Calculate offset for Person B if too close to Person A
    let personBOffset = personB;
    if (personA && personB) {
      const distance = haversineDistance(personA, personB);
      if (distance < 0.1) {
        // Less than 100m apart, offset B's marker
        personBOffset = {
          lat: personB.lat + MARKER_OFFSET,
          lng: personB.lng + MARKER_OFFSET,
        };
      }
    }

    // Add person A marker
    if (personA) {
      const marker = new mapboxgl.Marker({
        element: createMarkerElement("personA"),
        anchor: "center",
      })
        .setLngLat([personA.lng, personA.lat])
        .addTo(map.current);
      markersRef.current.push(marker);
    }

    // Add person B marker (with potential offset)
    if (personB && personBOffset) {
      const marker = new mapboxgl.Marker({
        element: createMarkerElement("personB"),
        anchor: "center",
      })
        .setLngLat([personBOffset.lng, personBOffset.lat])
        .addTo(map.current);
      markersRef.current.push(marker);
    }

    // Add midpoint marker
    if (midpoint) {
      const marker = new mapboxgl.Marker({
        element: createMarkerElement("midpoint"),
        anchor: "center",
      })
        .setLngLat([midpoint.lng, midpoint.lat])
        .addTo(map.current);
      markersRef.current.push(marker);
    }

    // Add gym markers (all gyms, with visual hierarchy)
    if (gyms) {
      gyms.forEach((gym, index) => {
        const isTopGym = index < 5;
        const marker = new mapboxgl.Marker({
          element: createMarkerElement("gym", gym, gym.id === selectedGymId, isTopGym),
          anchor: "center",
        })
          .setLngLat([gym.lng, gym.lat])
          .addTo(map.current!);
        markersRef.current.push(marker);
      });
    }
  }, [
    personA,
    personB,
    midpoint,
    gyms,
    selectedGymId,
    loaded,
    createMarkerElement,
  ]);

  // Fit bounds
  useEffect(() => {
    if (!map.current || !loaded) return;

    const points: [number, number][] = [];
    if (personA) points.push([personA.lng, personA.lat]);
    if (personB) points.push([personB.lng, personB.lat]);

    if (points.length > 0) {
      const bounds = new mapboxgl.LngLatBounds();
      points.forEach((p) => bounds.extend(p));

      // Include top 10 gyms in bounds (not all 19 to avoid zooming out too far)
      gyms?.slice(0, 10).forEach((gym) => {
        bounds.extend([gym.lng, gym.lat]);
      });

      map.current.fitBounds(bounds, {
        padding: { top: 100, bottom: 350, left: 50, right: 50 },
        duration: 1000,
        maxZoom: 14,
      });
    }
  }, [personA, personB, gyms, loaded]);

  return (
    <>
      <style jsx global>{`
        @keyframes marker-enter {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-marker-enter {
          animation: marker-enter 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
      <div ref={mapContainer} className="absolute inset-0 w-full h-full" />
    </>
  );
}
