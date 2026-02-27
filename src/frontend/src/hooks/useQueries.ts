import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type { Trip, Profile } from "../backend.d";

export function useGetTripHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<Trip[]>({
    queryKey: ["tripHistory"],
    queryFn: async () => {
      if (!actor) return [];
      const trips = await actor.getTripHistory();
      return trips.slice().sort((a, b) => {
        const diff = b.timestampNanos - a.timestampNanos;
        return diff > 0n ? 1 : diff < 0n ? -1 : 0;
      });
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<Profile>({
    queryKey: ["profile"],
    queryFn: async () => {
      if (!actor) return { name: "", bio: "" };
      return actor.getProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTrip() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      origin,
      destination,
      distanceInKm,
      travelMode,
    }: {
      origin: string;
      destination: string;
      distanceInKm: number;
      travelMode: string;
    }) => {
      if (!actor) throw new Error("No actor available");
      await actor.addTrip(origin, destination, distanceInKm, travelMode);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tripHistory"] });
    },
  });
}

export function useClearTripHistory() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor available");
      await actor.clearTripHistory();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tripHistory"] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, bio }: { name: string; bio: string }) => {
      if (!actor) throw new Error("No actor available");
      await actor.updateProfile(name, bio);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}
