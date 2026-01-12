"use client";

import { useEffect, useState, useRef, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";

import { MapContainer } from "@/components/map/MapContainer";
import { WelcomeState } from "@/components/states/WelcomeState";
import { WaitingState } from "@/components/states/WaitingState";
import { JoinState } from "@/components/states/JoinState";
import { ResultsState } from "@/components/states/ResultsState";
import { ErrorState } from "@/components/states/ErrorState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { BottomSheet } from "@/components/layout/BottomSheet";

import { useGeolocation } from "@/hooks/useGeolocation";
import { useGymCalculations } from "@/hooks/useGymCalculations";
import { useSession } from "@/hooks/useSession";

import type { AppState, Coordinates, Session } from "@/types";

// localStorage key to remember which session we created
const CREATED_SESSION_KEY = "midway_created_session";

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Get session ID from URL (new format: ?s=sessionId)
  const sessionIdFromUrl = searchParams.get("s");

  const [appState, setAppState] = useState<AppState>({ type: "WELCOME" });
  const [personA, setPersonA] = useState<Coordinates | null>(null);
  const [personB, setPersonB] = useState<Coordinates | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);

  const geolocation = useGeolocation();
  const session = useSession();
  const { midpoint, rankedGyms, isLoading: isLoadingTravelTimes, travelTimeStatus } = useGymCalculations(personA, personB);

  // Track user role based on INITIAL URL state
  const isPersonA = useRef<boolean | null>(null);
  const subscriptionCleanup = useRef<(() => void) | null>(null);

  // Handle session updates (real-time for Person A)
  // Defined early so it can be used in useEffects below
  const handleSessionUpdate = useCallback((updatedSession: Session) => {
    if (updatedSession.person_b_lat && updatedSession.person_b_lng) {
      // Get coords from session data (not React state) to avoid stale closure
      const personACoords: Coordinates = {
        lat: updatedSession.person_a_lat,
        lng: updatedSession.person_a_lng,
      };
      const personBCoords: Coordinates = {
        lat: updatedSession.person_b_lat,
        lng: updatedSession.person_b_lng,
      };
      setPersonA(personACoords);
      setPersonB(personBCoords);
      setAppState({
        type: "RESULTS",
        personA: personACoords,
        personB: personBCoords,
      });
    }
  }, []);

  // Capture role on FIRST render only
  useEffect(() => {
    if (isPersonA.current === null) {
      if (!sessionIdFromUrl) {
        // No session in URL = Person A starting fresh
        isPersonA.current = true;
      } else {
        // Session in URL - check if we created it
        const createdSession = localStorage.getItem(CREATED_SESSION_KEY);
        isPersonA.current = createdSession === sessionIdFromUrl;
      }
    }
  }, [sessionIdFromUrl]);

  // Person B: Load session from URL on mount
  useEffect(() => {
    if (isPersonA.current === false && sessionIdFromUrl && !personA) {
      setAppState({ type: "LOADING_SESSION", sessionId: sessionIdFromUrl });
      setCurrentSessionId(sessionIdFromUrl);

      session.fetchSession(sessionIdFromUrl).then((data) => {
        if (data) {
          const coords: Coordinates = {
            lat: data.person_a_lat,
            lng: data.person_a_lng,
          };
          setPersonA(coords);

          // Check if Person B already joined (e.g., page refresh)
          if (data.person_b_lat && data.person_b_lng) {
            setPersonB({ lat: data.person_b_lat, lng: data.person_b_lng });
            setAppState({
              type: "RESULTS",
              personA: coords,
              personB: { lat: data.person_b_lat, lng: data.person_b_lng },
            });
          } else {
            setAppState({ type: "JOIN", personA: coords, sessionId: sessionIdFromUrl });
          }
        } else {
          setAppState({
            type: "ERROR",
            message: "Ce lien n'est plus valide ou a expiré.",
          });
        }
      });
    }
  }, [sessionIdFromUrl, session, personA]);

  // Person A returning: Load session from URL on mount
  useEffect(() => {
    if (isPersonA.current === true && sessionIdFromUrl && !personA) {
      setAppState({ type: "LOADING_SESSION", sessionId: sessionIdFromUrl });
      setCurrentSessionId(sessionIdFromUrl);

      session.fetchSession(sessionIdFromUrl).then((data) => {
        if (data) {
          const coordsA: Coordinates = {
            lat: data.person_a_lat,
            lng: data.person_a_lng,
          };
          setPersonA(coordsA);

          if (data.person_b_lat && data.person_b_lng) {
            // Both already joined - show results
            setPersonB({ lat: data.person_b_lat, lng: data.person_b_lng });
            setAppState({
              type: "RESULTS",
              personA: coordsA,
              personB: { lat: data.person_b_lat, lng: data.person_b_lng },
            });
          } else {
            // Still waiting for Person B - subscribe to updates
            subscriptionCleanup.current = session.subscribeToSession(
              sessionIdFromUrl,
              handleSessionUpdate
            );
            setAppState({
              type: "WAITING_FOR_B",
              personA: coordsA,
              sessionId: sessionIdFromUrl,
            });
          }
        } else {
          // Session expired or invalid
          localStorage.removeItem(CREATED_SESSION_KEY);
          setAppState({ type: "WELCOME" });
        }
      });
    }
  }, [sessionIdFromUrl, session, personA, handleSessionUpdate]);

  // Handle geolocation success
  useEffect(() => {
    if (geolocation.status === "success" && geolocation.coordinates) {
      // Capture coordinates in local variable for use in async callbacks
      const coords = geolocation.coordinates;

      if (isPersonA.current && !currentSessionId) {
        // Person A got their location - create session
        setPersonA(coords);
        setAppState({
          type: "CREATING_SESSION",
          personA: coords,
        });

        session.createSession(coords).then((newSessionId) => {
          if (newSessionId) {
            // Remember we created this session
            localStorage.setItem(CREATED_SESSION_KEY, newSessionId);
            setCurrentSessionId(newSessionId);
            router.replace(`?s=${newSessionId}`, { scroll: false });

            // Subscribe to updates
            subscriptionCleanup.current = session.subscribeToSession(
              newSessionId,
              handleSessionUpdate
            );

            setAppState({
              type: "WAITING_FOR_B",
              personA: coords,
              sessionId: newSessionId,
            });
          } else {
            setAppState({
              type: "ERROR",
              message: "Erreur lors de la création de la session.",
            });
          }
        });
      } else if (!isPersonA.current && currentSessionId && personA) {
        // Person B got their location - join session
        setPersonB(coords);
        setAppState({
          type: "JOINING_SESSION",
          personA: personA,
          personB: coords,
          sessionId: currentSessionId,
        });

        session.joinSession(currentSessionId, coords).then((success) => {
          if (success) {
            setAppState({
              type: "RESULTS",
              personA: personA,
              personB: coords,
            });
          } else {
            setAppState({
              type: "ERROR",
              message: "Erreur lors de la connexion à la session.",
            });
          }
        });
      }
    }

    if (geolocation.status === "denied") {
      setAppState({
        type: "ERROR",
        message: "Accès à la localisation refusé",
      });
    }

    if (
      geolocation.status === "unavailable" ||
      geolocation.status === "timeout"
    ) {
      setAppState({
        type: "ERROR",
        message: geolocation.error || "Position non disponible",
      });
    }
  }, [
    geolocation.status,
    geolocation.coordinates,
    geolocation.error,
    currentSessionId,
    personA,
    session,
    router,
    handleSessionUpdate,
  ]);

  // Cleanup subscription on unmount
  useEffect(() => {
    return () => {
      if (subscriptionCleanup.current) {
        subscriptionCleanup.current();
      }
    };
  }, []);

  // State-specific actions
  const handleLocateMe = () => {
    if (isPersonA.current) {
      setAppState({ type: "LOCATING_A" });
    } else if (personA && currentSessionId) {
      setAppState({
        type: "LOCATING_B",
        personA: personA,
        sessionId: currentSessionId,
      });
    }
    geolocation.requestLocation();
  };

  const handleRetry = () => {
    geolocation.reset();
    if (isPersonA.current) {
      setAppState({ type: "WELCOME" });
    } else if (personA && currentSessionId) {
      setAppState({ type: "JOIN", personA: personA, sessionId: currentSessionId });
    }
  };

  const handleStartFresh = () => {
    geolocation.reset();
    if (subscriptionCleanup.current) {
      subscriptionCleanup.current();
      subscriptionCleanup.current = null;
    }
    // Clear the session we created from localStorage
    localStorage.removeItem(CREATED_SESSION_KEY);
    setPersonA(null);
    setPersonB(null);
    setCurrentSessionId(null);
    isPersonA.current = true;
    router.replace("/", { scroll: false });
    setAppState({ type: "WELCOME" });
  };

  // Select first gym by default when results appear
  useEffect(() => {
    if (appState.type === "RESULTS" && rankedGyms.length > 0 && !selectedGymId) {
      setSelectedGymId(rankedGyms[0].id);
    }
  }, [appState.type, rankedGyms, selectedGymId]);

  const isLoading =
    appState.type === "LOCATING_A" ||
    appState.type === "LOCATING_B" ||
    appState.type === "CREATING_SESSION" ||
    appState.type === "JOINING_SESSION" ||
    appState.type === "LOADING_SESSION";

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-white">
      {/* Map layer - always visible */}
      <MapContainer
        personA={personA}
        personB={personB}
        midpoint={midpoint}
        gyms={rankedGyms}
        selectedGymId={selectedGymId}
        onGymSelect={setSelectedGymId}
      />

      {/* Overlay states */}
      <AnimatePresence mode="wait">
        {appState.type === "WELCOME" && (
          <WelcomeState key="welcome" onLocateMe={handleLocateMe} />
        )}

        {(appState.type === "LOCATING_A" ||
          appState.type === "CREATING_SESSION") && (
          <LoadingSpinner
            key="locating-a"
            message={
              appState.type === "CREATING_SESSION"
                ? "Création de la session..."
                : "Recherche de ta position..."
            }
          />
        )}

        {appState.type === "WAITING_FOR_B" && (
          <WaitingState key="waiting" sessionId={appState.sessionId} />
        )}

        {appState.type === "LOADING_SESSION" && (
          <LoadingSpinner key="loading-session" message="Chargement de la session..." />
        )}

        {appState.type === "JOIN" && (
          <JoinState key="join" onLocateMe={handleLocateMe} isLoading={isLoading} />
        )}

        {(appState.type === "LOCATING_B" ||
          appState.type === "JOINING_SESSION") && (
          <LoadingSpinner
            key="locating-b"
            message={
              appState.type === "JOINING_SESSION"
                ? "Connexion à la session..."
                : "Recherche de ta position..."
            }
          />
        )}

        {appState.type === "ERROR" && (
          <ErrorState
            key="error"
            title="Oups !"
            message={appState.message}
            actionLabel={isPersonA.current ? "Recommencer" : "Réessayer"}
            onAction={isPersonA.current ? handleStartFresh : handleRetry}
            helpText={
              appState.message.includes("refusé")
                ? "Active la localisation dans les paramètres de ton navigateur."
                : undefined
            }
          />
        )}
      </AnimatePresence>

      {/* Results bottom sheet */}
      {appState.type === "RESULTS" && (
        <BottomSheet>
          <ResultsState
            gyms={rankedGyms}
            selectedGymId={selectedGymId}
            onGymSelect={setSelectedGymId}
            isLoadingTravelTimes={isLoadingTravelTimes}
            travelTimeStatus={travelTimeStatus}
          />
        </BottomSheet>
      )}
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="h-dvh w-full bg-white flex items-center justify-center">
          <LoadingSpinner message="Chargement..." />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
