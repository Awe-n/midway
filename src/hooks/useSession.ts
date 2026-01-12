"use client";

import { useCallback, useEffect, useRef, useMemo } from "react";
import { nanoid } from "nanoid";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Coordinates, Session } from "@/types";
import type { RealtimeChannel } from "@supabase/supabase-js";

export function useSession() {
  const channelRef = useRef<RealtimeChannel | null>(null);

  // Create a new session for Person A
  const createSession = useCallback(
    async (personACoords: Coordinates): Promise<string | null> => {
      if (!isSupabaseConfigured) {
        console.error("Supabase not configured");
        return null;
      }

      const sessionId = nanoid(10);

      const { error } = await supabase.from("sessions").insert({
        id: sessionId,
        person_a_lat: personACoords.lat,
        person_a_lng: personACoords.lng,
      });

      if (error) {
        console.error("Error creating session:", error);
        return null;
      }

      return sessionId;
    },
    []
  );

  // Fetch an existing session
  const fetchSession = useCallback(
    async (sessionId: string): Promise<Session | null> => {
      if (!isSupabaseConfigured) {
        console.error("Supabase not configured");
        return null;
      }

      const { data, error } = await supabase
        .from("sessions")
        .select("*")
        .eq("id", sessionId)
        .single();

      if (error) {
        console.error("Error fetching session:", error);
        return null;
      }

      return data as Session;
    },
    []
  );

  // Join a session (Person B adds their coordinates)
  const joinSession = useCallback(
    async (
      sessionId: string,
      personBCoords: Coordinates
    ): Promise<boolean> => {
      if (!isSupabaseConfigured) {
        console.error("Supabase not configured");
        return false;
      }

      const { error } = await supabase
        .from("sessions")
        .update({
          person_b_lat: personBCoords.lat,
          person_b_lng: personBCoords.lng,
        })
        .eq("id", sessionId);

      if (error) {
        console.error("Error joining session:", error);
        return false;
      }

      return true;
    },
    []
  );

  // Subscribe to real-time updates on a session
  const subscribeToSession = useCallback(
    (
      sessionId: string,
      onUpdate: (session: Session) => void
    ): (() => void) => {
      if (!isSupabaseConfigured) {
        console.error("Supabase not configured");
        return () => {};
      }

      // Clean up any existing subscription
      if (channelRef.current) {
        channelRef.current.unsubscribe();
      }

      const channel = supabase
        .channel(`session:${sessionId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "sessions",
            filter: `id=eq.${sessionId}`,
          },
          (payload) => {
            onUpdate(payload.new as Session);
          }
        )
        .subscribe();

      channelRef.current = channel;

      // Return cleanup function
      return () => {
        channel.unsubscribe();
        channelRef.current = null;
      };
    },
    []
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (channelRef.current) {
        channelRef.current.unsubscribe();
      }
    };
  }, []);

  return useMemo(
    () => ({
      createSession,
      fetchSession,
      joinSession,
      subscribeToSession,
      isConfigured: isSupabaseConfigured,
    }),
    [createSession, fetchSession, joinSession, subscribeToSession]
  );
}
