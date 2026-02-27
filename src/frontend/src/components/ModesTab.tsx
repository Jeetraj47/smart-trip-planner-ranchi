import { Button } from "@/components/ui/button";
import { Bus, Car, Check, Footprints, Loader2, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { RouteInfo, TabId } from "../App";
import { useAddTrip } from "../hooks/useQueries";

interface ModesTabProps {
  currentRoute: RouteInfo | null;
  setActiveTab: (tab: TabId) => void;
}

interface ModeConfig {
  id: string;
  label: string;
  icon: typeof Footprints;
  speedKmh: number;
  baseFare: number;
  perKm: number;
  co2PerKm: number;
  themeClass: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
  iconBgClass: string;
  description: string;
}

const modes: ModeConfig[] = [
  {
    id: "Walking",
    label: "Walking",
    icon: Footprints,
    speedKmh: 5,
    baseFare: 0,
    perKm: 0,
    co2PerKm: 0,
    themeClass: "text-[oklch(0.35_0.12_145)]",
    bgClass: "bg-[oklch(0.95_0.04_145)]",
    borderClass: "border-[oklch(0.78_0.1_145)]",
    badgeClass: "bg-[oklch(0.88_0.08_145)] text-[oklch(0.28_0.1_145)]",
    iconBgClass: "bg-[oklch(0.88_0.08_145)]",
    description: "Eco-friendly & free · Zero emissions",
  },
  {
    id: "Bus",
    label: "City Bus",
    icon: Bus,
    speedKmh: 20,
    baseFare: 8,
    perKm: 2,
    co2PerKm: 80,
    themeClass: "text-[oklch(0.35_0.12_240)]",
    bgClass: "bg-[oklch(0.95_0.04_240)]",
    borderClass: "border-[oklch(0.78_0.1_240)]",
    badgeClass: "bg-[oklch(0.88_0.08_240)] text-[oklch(0.28_0.1_240)]",
    iconBgClass: "bg-[oklch(0.88_0.08_240)]",
    description: "Public transport · Low cost",
  },
  {
    id: "Auto",
    label: "Auto Rickshaw",
    icon: Car,
    speedKmh: 25,
    baseFare: 30,
    perKm: 12,
    co2PerKm: 120,
    themeClass: "text-[oklch(0.38_0.14_60)]",
    bgClass: "bg-[oklch(0.96_0.05_65)]",
    borderClass: "border-[oklch(0.82_0.12_65)]",
    badgeClass: "bg-[oklch(0.92_0.1_65)] text-[oklch(0.32_0.14_55)]",
    iconBgClass: "bg-[oklch(0.92_0.1_65)]",
    description: "Door-to-door · Fastest option",
  },
];

function calculateMetrics(mode: ModeConfig, distanceKm: number) {
  const timeMin = (distanceKm / mode.speedKmh) * 60;
  const cost = mode.baseFare + mode.perKm * distanceKm;
  const co2 = mode.co2PerKm * distanceKm;
  return { timeMin, cost, co2 };
}

function formatTime(min: number): string {
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return `${h}h ${m}m`;
}

function MetricBadge({
  label,
  value,
  badgeClass,
}: {
  label: string;
  value: string;
  badgeClass: string;
}) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span
        className={`rounded-lg px-2.5 py-1 font-numeric text-sm font-bold ${badgeClass}`}
      >
        {value}
      </span>
      <span className="text-[10px] text-muted-foreground">{label}</span>
    </div>
  );
}

export default function ModesTab({
  currentRoute,
  setActiveTab,
}: ModesTabProps) {
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const addTrip = useAddTrip();

  const handleSaveTrip = async () => {
    if (!currentRoute || !selectedMode) return;
    try {
      await addTrip.mutateAsync({
        origin: currentRoute.origin,
        destination: currentRoute.destination,
        distanceInKm: currentRoute.distanceKm,
        travelMode: selectedMode,
      });
      toast.success(
        `Trip saved! ${currentRoute.origin} → ${currentRoute.destination}`,
      );
      setSelectedMode(null);
    } catch {
      toast.error("Failed to save trip");
    }
  };

  if (!currentRoute) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <MapPin size={28} className="text-primary/60" />
          </div>
          <div>
            <p className="font-display text-lg font-bold text-foreground">
              No route planned
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Plan a route on the Home tab to compare travel modes
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setActiveTab("home")}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <MapPin size={14} />
            Go to Home
          </Button>
        </motion.div>
      </div>
    );
  }

  const maxCo2 = Math.max(
    ...modes.map((m) => m.co2PerKm * currentRoute.distanceKm),
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-border bg-card px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
            <Car size={16} className="text-primary" strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-foreground">
              Travel Modes
            </h2>
            <p className="truncate text-xs text-muted-foreground">
              {currentRoute.origin} → {currentRoute.destination} ·{" "}
              <span className="font-numeric font-semibold text-primary">
                {currentRoute.distanceKm.toFixed(1)} km
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Mode Cards */}
      <div className="flex-1 overflow-y-auto space-y-3 p-4 pb-2">
        {modes.map((mode, idx) => {
          const { timeMin, cost, co2 } = calculateMetrics(
            mode,
            currentRoute.distanceKm,
          );
          const isSelected = selectedMode === mode.id;
          const ModeIcon = mode.icon;
          const co2Pct = maxCo2 > 0 ? (co2 / maxCo2) * 100 : 0;

          return (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.35 }}
            >
              <button
                type="button"
                onClick={() => setSelectedMode(isSelected ? null : mode.id)}
                className={`w-full rounded-2xl border-2 p-4 text-left transition-all duration-200 ${
                  isSelected
                    ? `${mode.bgClass} ${mode.borderClass} shadow-card-hover`
                    : "border-border bg-card shadow-xs hover:shadow-card"
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${mode.iconBgClass}`}
                  >
                    <ModeIcon
                      size={22}
                      className={mode.themeClass}
                      strokeWidth={2}
                    />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-display text-sm font-bold text-foreground">
                          {mode.label}
                        </span>
                        <p className="text-[11px] text-muted-foreground">
                          {mode.description}
                        </p>
                      </div>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className={`flex h-6 w-6 items-center justify-center rounded-full ${mode.iconBgClass}`}
                        >
                          <Check
                            size={13}
                            className={mode.themeClass}
                            strokeWidth={2.5}
                          />
                        </motion.div>
                      )}
                    </div>

                    {/* Metrics */}
                    <div className="mt-3 flex items-end justify-between">
                      <div className="flex gap-3">
                        <MetricBadge
                          label="Time"
                          value={formatTime(timeMin)}
                          badgeClass={mode.badgeClass}
                        />
                        <MetricBadge
                          label="Cost"
                          value={cost === 0 ? "Free" : `₹${Math.ceil(cost)}`}
                          badgeClass={mode.badgeClass}
                        />
                        <MetricBadge
                          label="CO₂"
                          value={co2 === 0 ? "0g" : `${Math.round(co2)}g`}
                          badgeClass={mode.badgeClass}
                        />
                      </div>
                    </div>

                    {/* Pollution bar */}
                    <div className="mt-2.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${co2Pct}%` }}
                          transition={{
                            delay: idx * 0.1 + 0.2,
                            duration: 0.5,
                            ease: "easeOut",
                          }}
                          className={`h-full rounded-full ${
                            mode.id === "Walking"
                              ? "bg-[oklch(0.48_0.14_145)]"
                              : mode.id === "Bus"
                                ? "bg-[oklch(0.48_0.14_240)]"
                                : "bg-[oklch(0.58_0.18_60)]"
                          }`}
                        />
                      </div>
                      <p className="mt-0.5 text-[9px] text-muted-foreground">
                        Pollution level relative to Auto
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            </motion.div>
          );
        })}

        {/* Pollution Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.35 }}
          className="rounded-2xl border border-border bg-card p-4"
        >
          <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
            CO₂ Emission Comparison
          </h3>
          <div className="space-y-2.5">
            {modes.map((mode) => {
              const { co2 } = calculateMetrics(mode, currentRoute.distanceKm);
              const pct = maxCo2 > 0 ? (co2 / maxCo2) * 100 : 0;
              return (
                <div key={mode.id} className="flex items-center gap-2">
                  <span className="w-20 text-xs font-medium text-foreground">
                    {mode.label}
                  </span>
                  <div
                    className="flex-1 overflow-hidden rounded-full bg-border"
                    style={{ height: 8 }}
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        delay: 0.5,
                        duration: 0.6,
                        ease: "easeOut",
                      }}
                      className={`h-full rounded-full ${
                        mode.id === "Walking"
                          ? "bg-[oklch(0.48_0.14_145)]"
                          : mode.id === "Bus"
                            ? "bg-[oklch(0.48_0.14_240)]"
                            : "bg-[oklch(0.58_0.18_60)]"
                      }`}
                    />
                  </div>
                  <span className="w-14 text-right font-numeric text-xs font-semibold text-foreground">
                    {co2 === 0 ? "0g" : `${Math.round(co2)}g`}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Save Trip Button */}
      <AnimatePresence>
        {selectedMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="border-t border-border bg-card p-3"
          >
            <Button
              type="button"
              onClick={handleSaveTrip}
              disabled={addTrip.isPending}
              className="w-full gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {addTrip.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Check size={14} />
              )}
              {addTrip.isPending ? "Saving..." : `Save Trip · ${selectedMode}`}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
