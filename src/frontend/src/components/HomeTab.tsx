import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  MapPin,
  Moon,
  Navigation,
  Route,
  Sun,
  Target,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import type { RouteInfo, TabId } from "../App";

// Fix Leaflet default icon
(L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl =
  undefined;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const RANCHI_CENTER: [number, number] = [23.3441, 85.3096];

type PinMode = "origin" | "destination";

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return `${h}h ${m}m`;
}

// Custom green origin marker
const originIcon = L.divIcon({
  html: `<div style="width:14px;height:14px;border-radius:50%;background:#2e7d32;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  className: "",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

// Custom destination marker
const destIcon = L.divIcon({
  html: `<div style="width:14px;height:14px;border-radius:50%;background:#e65100;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  className: "",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

// Tapped location (loading) marker
const tapIcon = L.divIcon({
  html: `<div style="position:relative;width:16px;height:16px;">
    <div style="width:16px;height:16px;border-radius:50%;background:#6366f1;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4);animation:none;"></div>
  </div>`,
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function FitBounds({ coords }: { coords: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (coords.length >= 2) {
      const bounds = L.latLngBounds(coords.map(([lat, lng]) => [lat, lng]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
    }
  }, [coords, map]);
  return null;
}

interface MapClickHandlerProps {
  pinMode: PinMode;
  onTap: (coords: [number, number]) => void;
}

function MapClickHandler({ pinMode: _pinMode, onTap }: MapClickHandlerProps) {
  useMapEvents({
    click(e) {
      onTap([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url, {
      headers: { "Accept-Language": "en" },
    });
    const data = await res.json();
    if (data?.display_name) {
      // Prefer a short readable name
      const addr = data.address;
      if (addr) {
        const parts = [
          addr.road || addr.pedestrian || addr.path,
          addr.suburb ||
            addr.neighbourhood ||
            addr.village ||
            addr.town ||
            addr.city_district,
          addr.city || addr.town || addr.county,
        ].filter(Boolean);
        if (parts.length > 0) return parts.slice(0, 2).join(", ");
      }
      // Truncate display_name to 60 chars
      const name: string = data.display_name;
      return name.length > 60 ? `${name.slice(0, 57)}…` : name;
    }
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  }
}

async function geocode(query: string): Promise<[number, number] | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${query} Ranchi Jharkhand India`)}&format=json&limit=1&countrycodes=in`;
    const res = await fetch(url, {
      headers: { "Accept-Language": "en" },
    });
    const data = await res.json();
    if (data && data.length > 0) {
      return [Number.parseFloat(data[0].lat), Number.parseFloat(data[0].lon)];
    }
    return null;
  } catch {
    return null;
  }
}

async function getRoute(
  origin: [number, number],
  dest: [number, number],
): Promise<{
  polyline: [number, number][];
  distanceKm: number;
  durationMin: number;
} | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${origin[1]},${origin[0]};${dest[1]},${dest[0]}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      const polyline: [number, number][] = route.geometry.coordinates.map(
        ([lng, lat]: [number, number]) => [lat, lng],
      );
      const distanceKm = route.distance / 1000;
      const durationMin = route.duration / 60;
      return { polyline, distanceKm, durationMin };
    }
    return null;
  } catch {
    return null;
  }
}

interface HomeTabProps {
  currentRoute: RouteInfo | null;
  setCurrentRoute: (route: RouteInfo | null) => void;
  setActiveTab: (tab: TabId) => void;
  isDark: boolean;
  toggleDark: () => void;
}

export default function HomeTab({
  currentRoute,
  setCurrentRoute,
  setActiveTab,
  isDark,
  toggleDark,
}: HomeTabProps) {
  const [origin, setOrigin] = useState(currentRoute?.origin || "");
  const [destination, setDestination] = useState(
    currentRoute?.destination || "",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{
    distanceKm: number;
    durationMin: number;
  } | null>(
    currentRoute
      ? {
          distanceKm: currentRoute.distanceKm,
          durationMin: (currentRoute.distanceKm / 25) * 60,
        }
      : null,
  );
  const [pinMode, setPinMode] = useState<PinMode>("origin");
  const [tapCoords, setTapCoords] = useState<[number, number] | null>(null);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const originRef = useRef<HTMLInputElement>(null);

  const handleMapTap = async (coords: [number, number]) => {
    setTapCoords(coords);
    setIsReverseGeocoding(true);
    try {
      const name = await reverseGeocode(coords[0], coords[1]);
      if (pinMode === "origin") {
        setOrigin(name);
        toast.success(`Origin set: ${name.split(",")[0]}`);
      } else {
        setDestination(name);
        toast.success(`Destination set: ${name.split(",")[0]}`);
      }
    } finally {
      setIsReverseGeocoding(false);
      // Keep tap marker briefly then clear
      setTimeout(() => setTapCoords(null), 1500);
    }
  };

  const handlePlanRoute = async () => {
    if (!origin.trim() || !destination.trim()) {
      toast.error("Please enter both origin and destination");
      return;
    }

    setIsLoading(true);
    try {
      const [originCoords, destCoords] = await Promise.all([
        geocode(origin),
        geocode(destination),
      ]);

      if (!originCoords) {
        toast.error(`Could not find location: "${origin}"`);
        return;
      }
      if (!destCoords) {
        toast.error(`Could not find location: "${destination}"`);
        return;
      }

      const routeData = await getRoute(originCoords, destCoords);
      if (!routeData) {
        toast.error("Could not calculate route. Please try again.");
        return;
      }

      setCurrentRoute({
        origin: origin.trim(),
        destination: destination.trim(),
        distanceKm: routeData.distanceKm,
        polyline: routeData.polyline,
        originCoords,
        destCoords,
      });
      setRouteInfo({
        distanceKm: routeData.distanceKm,
        durationMin: routeData.durationMin,
      });
      toast.success("Route calculated!");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handlePlanRoute();
  };

  const bothFilled = origin.trim() && destination.trim();

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Leaflet Map */}
      <MapContainer
        center={RANCHI_CENTER}
        zoom={13}
        className="absolute inset-0 h-full w-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url={
            isDark
              ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          }
          attribution="© OpenStreetMap"
        />

        <MapClickHandler pinMode={pinMode} onTap={handleMapTap} />

        {/* Tap marker while reverse geocoding */}
        {tapCoords && (
          <Marker position={tapCoords} icon={tapIcon}>
            <Popup>{isReverseGeocoding ? "Locating…" : "Got it!"}</Popup>
          </Marker>
        )}

        {currentRoute && (
          <>
            <Polyline
              positions={currentRoute.polyline}
              color={isDark ? "#4ade80" : "#2e7d32"}
              weight={5}
              opacity={0.85}
            />
            <Marker position={currentRoute.originCoords} icon={originIcon}>
              <Popup>{currentRoute.origin}</Popup>
            </Marker>
            <Marker position={currentRoute.destCoords} icon={destIcon}>
              <Popup>{currentRoute.destination}</Popup>
            </Marker>
            <FitBounds
              coords={[currentRoute.originCoords, currentRoute.destCoords]}
            />
          </>
        )}
      </MapContainer>

      {/* Floating Header Card */}
      <motion.div
        className="absolute inset-x-0 top-0 z-[400] px-3 pt-3"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div className="glass-card rounded-2xl p-4 shadow-float">
          {/* Title row */}
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
              <MapPin size={16} className="text-primary" strokeWidth={2.5} />
            </div>
            <div className="flex-1">
              <h1 className="font-display text-base font-bold leading-tight text-foreground">
                Smart Trip Planner
              </h1>
              <p className="font-sans text-[10px] text-muted-foreground">
                Ranchi, Jharkhand
              </p>
            </div>
            {/* Dark mode toggle */}
            <button
              type="button"
              onClick={toggleDark}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary/70 transition-colors hover:bg-secondary"
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              <AnimatePresence mode="wait">
                {isDark ? (
                  <motion.div
                    key="sun"
                    initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun
                      size={15}
                      className="text-accent-foreground"
                      strokeWidth={2}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ opacity: 0, rotate: 90, scale: 0.5 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -90, scale: 0.5 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon
                      size={15}
                      className="text-muted-foreground"
                      strokeWidth={2}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>

          {/* Input Fields */}
          <div className="space-y-2">
            <div className="relative">
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                <div className="h-2.5 w-2.5 rounded-full bg-[oklch(0.48_0.14_145)]" />
              </div>
              <Input
                ref={originRef}
                placeholder="From: Origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-10 pl-8 pr-3 text-sm"
                aria-label="Origin location"
              />
            </div>

            <div className="relative">
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                <div className="h-2.5 w-2.5 rounded-full bg-[oklch(0.55_0.22_25)]" />
              </div>
              <Input
                placeholder="To: Destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-10 pl-8 pr-3 text-sm"
                aria-label="Destination location"
              />
            </div>

            <Button
              onClick={handlePlanRoute}
              disabled={isLoading}
              className="h-10 w-full gap-2 bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <Route size={14} />
                  Plan Route
                </>
              )}
            </Button>
          </div>

          {/* Route Info Bar */}
          <AnimatePresence>
            {routeInfo && currentRoute && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-3 overflow-hidden"
              >
                <div className="flex items-center justify-between rounded-xl bg-secondary/60 px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <Navigation size={12} className="text-primary" />
                    <span className="font-numeric text-sm font-bold text-primary">
                      {formatDistance(routeInfo.distanceKm)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      · {formatDuration(routeInfo.durationMin)} by car
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab("modes")}
                    className="h-7 gap-1 border-primary/30 bg-primary/10 px-2.5 text-xs font-semibold text-primary hover:bg-primary/20"
                  >
                    View Modes
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Plan route hint when both filled */}
          <AnimatePresence>
            {bothFilled && !currentRoute && !isLoading && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 overflow-hidden text-center text-[10px] text-muted-foreground"
              >
                Tap "Plan Route" to see your journey ↑
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Pin Mode Selector — bottom-left of map */}
      <motion.div
        className="absolute bottom-4 left-3 z-[400]"
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <div className="glass-card flex items-center gap-1 rounded-full px-1.5 py-1 shadow-float">
          <Target size={12} className="ml-1 text-muted-foreground" />
          <button
            type="button"
            onClick={() => setPinMode("origin")}
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all ${
              pinMode === "origin"
                ? "bg-[oklch(0.48_0.14_145)] text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label="Set origin by tapping map"
          >
            Origin
          </button>
          <button
            type="button"
            onClick={() => setPinMode("destination")}
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all ${
              pinMode === "destination"
                ? "bg-[oklch(0.55_0.22_25)] text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label="Set destination by tapping map"
          >
            Dest
          </button>
          {isReverseGeocoding && (
            <Loader2 size={10} className="mr-1 animate-spin text-primary" />
          )}
        </div>
        <p className="mt-1 text-[9px] text-white/80 drop-shadow">
          Tap map to set {pinMode}
        </p>
      </motion.div>

      {/* Attribution badge */}
      <div className="absolute bottom-3 right-3 z-[400] rounded-full bg-card/80 px-2 py-0.5 text-[9px] text-muted-foreground backdrop-blur-sm">
        © OpenStreetMap
      </div>
    </div>
  );
}
