import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Clock, Loader2, MapPin, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import type { Trip } from "../backend.d";
import { useClearTripHistory, useGetTripHistory } from "../hooks/useQueries";

const modeConfig: Record<string, { label: string; color: string; bg: string }> =
  {
    Walking: {
      label: "Walking",
      color: "text-[oklch(0.35_0.12_145)]",
      bg: "bg-[oklch(0.92_0.06_145)]",
    },
    Bus: {
      label: "Bus",
      color: "text-[oklch(0.35_0.12_240)]",
      bg: "bg-[oklch(0.92_0.06_240)]",
    },
    Auto: {
      label: "Auto",
      color: "text-[oklch(0.38_0.14_60)]",
      bg: "bg-[oklch(0.94_0.08_60)]",
    },
  };

function formatDate(nanos: bigint): string {
  const ms = Number(nanos / 1_000_000n);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TripCard({ trip, index }: { trip: Trip; index: number }) {
  const mode = modeConfig[trip.travelMode] || {
    label: trip.travelMode,
    color: "text-foreground",
    bg: "bg-muted",
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 truncate">
            <span className="truncate font-display text-sm font-semibold text-foreground">
              {trip.origin}
            </span>
            <ArrowRight size={12} className="shrink-0 text-muted-foreground" />
            <span className="truncate font-display text-sm font-semibold text-foreground">
              {trip.destination}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`rounded-full border-0 px-2 py-0.5 text-[10px] font-semibold ${mode.bg} ${mode.color}`}
            >
              {mode.label}
            </Badge>
            <span className="font-numeric text-xs font-medium text-muted-foreground">
              {trip.distanceInKm.toFixed(1)} km
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
          <Clock size={10} />
          <span className="text-[10px]">{formatDate(trip.timestampNanos)}</span>
        </div>
      </div>
    </motion.div>
  );
}

export default function HistoryTab() {
  const { data: trips, isLoading, isError } = useGetTripHistory();
  const clearMutation = useClearTripHistory();

  const handleClear = async () => {
    try {
      await clearMutation.mutateAsync();
      toast.success("Trip history cleared");
    } catch {
      toast.error("Failed to clear history");
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-border bg-card px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
            <Clock size={16} className="text-primary" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Trip History
            </h2>
            <p className="text-xs text-muted-foreground">
              {isLoading
                ? "Loading..."
                : `${trips?.length || 0} trips recorded`}
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="space-y-3">
            {["s1", "s2", "s3", "s4"].map((id) => (
              <Skeleton key={id} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <MapPin size={40} className="text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              Failed to load history
            </p>
          </div>
        ) : !trips || trips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex h-full flex-col items-center justify-center gap-3 py-16 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <Clock size={28} className="text-primary/60" />
            </div>
            <div>
              <p className="font-display font-semibold text-foreground">
                No trips yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Plan your first route from the Home tab!
              </p>
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            <div className="space-y-2.5">
              {trips.map((trip, i) => (
                <TripCard
                  key={`${trip.timestampNanos}`}
                  trip={trip}
                  index={i}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>

      {/* Clear Button */}
      {trips && trips.length > 0 && (
        <div className="border-t border-border bg-card p-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClear}
            disabled={clearMutation.isPending}
            className="w-full gap-2 border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            {clearMutation.isPending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
            {clearMutation.isPending ? "Clearing..." : "Clear History"}
          </Button>
        </div>
      )}
    </div>
  );
}
