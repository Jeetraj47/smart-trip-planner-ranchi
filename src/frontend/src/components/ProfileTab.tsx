import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Check,
  Edit2,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  User,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetProfile,
  useGetTripHistory,
  useUpdateProfile,
} from "../hooks/useQueries";

function getInitials(name: string): string {
  if (!name.trim()) return "?";
  return name
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || "")
    .join("");
}

export default function ProfileTab() {
  const { data: profile, isLoading: profileLoading } = useGetProfile();
  const { data: trips } = useGetTripHistory();
  const updateProfile = useUpdateProfile();
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();

  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [bioInput, setBioInput] = useState("");

  useEffect(() => {
    if (profile) {
      setNameInput(profile.name);
      setBioInput(profile.bio);
    }
  }, [profile]);

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({ name: nameInput, bio: bioInput });
      toast.success("Profile updated!");
      setIsEditing(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const handleCancel = () => {
    if (profile) {
      setNameInput(profile.name);
      setBioInput(profile.bio);
    }
    setIsEditing(false);
  };

  const displayName = profile?.name || "Traveller";
  const displayBio = profile?.bio || "Exploring Ranchi, one trip at a time.";
  const tripCount = trips?.length || 0;

  const modeStats = trips
    ? trips.reduce(
        (acc, t) => {
          acc[t.travelMode] = (acc[t.travelMode] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      )
    : {};

  const isLoggedIn = loginStatus === "success" || !!identity;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-border bg-card px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
            <User size={16} className="text-primary" strokeWidth={2.5} />
          </div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Profile
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {/* Avatar & Name Section */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-5 shadow-xs"
        >
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <Avatar className="h-14 w-14 rounded-xl bg-primary/10 text-primary">
              <AvatarFallback className="rounded-xl bg-primary/10 font-display text-lg font-bold text-primary">
                {profileLoading ? "..." : getInitials(displayName)}
              </AvatarFallback>
            </Avatar>

            {/* Info */}
            <div className="min-w-0 flex-1">
              {profileLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              ) : isEditing ? (
                <div className="space-y-2">
                  <Input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Your name"
                    className="h-9 text-sm font-semibold"
                    autoFocus
                  />
                  <Textarea
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    placeholder="Write a short bio..."
                    rows={2}
                    className="resize-none text-xs"
                  />
                </div>
              ) : (
                <>
                  <p className="font-display text-base font-bold text-foreground">
                    {displayName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {displayBio}
                  </p>
                  {identity && (
                    <p className="mt-1.5 truncate text-[10px] text-muted-foreground/60">
                      {identity.getPrincipal().toString().slice(0, 24)}...
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Edit Controls */}
          <div className="mt-4 flex gap-2">
            {isEditing ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleSave}
                  disabled={updateProfile.isPending}
                  className="flex-1 gap-1.5 bg-primary text-xs text-primary-foreground hover:bg-primary/90"
                >
                  {updateProfile.isPending ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Check size={12} />
                  )}
                  Save
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleCancel}
                  className="flex-1 gap-1.5 text-xs"
                >
                  <X size={12} />
                  Cancel
                </Button>
              </>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsEditing(true)}
                className="gap-1.5 border-primary/30 bg-primary/5 text-xs text-primary hover:bg-primary/10"
              >
                <Edit2 size={12} />
                Edit Profile
              </Button>
            )}
          </div>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-border bg-card p-4 shadow-xs"
        >
          <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Trip Statistics
          </h3>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center gap-1 rounded-xl bg-primary/8 px-2 py-3">
              <span className="font-numeric text-2xl font-bold text-primary">
                {tripCount}
              </span>
              <span className="text-center text-[10px] text-muted-foreground">
                Total Trips
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl bg-[oklch(0.92_0.06_145)] px-2 py-3">
              <span className="font-numeric text-2xl font-bold text-[oklch(0.38_0.12_145)]">
                {modeStats.Walking || 0}
              </span>
              <span className="text-center text-[10px] text-muted-foreground">
                On Foot
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl bg-[oklch(0.92_0.06_240)] px-2 py-3">
              <span className="font-numeric text-2xl font-bold text-[oklch(0.38_0.12_240)]">
                {modeStats.Bus || 0}
              </span>
              <span className="text-center text-[10px] text-muted-foreground">
                By Bus
              </span>
            </div>
          </div>
        </motion.div>

        {/* Login Section */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-border bg-card p-4 shadow-xs"
        >
          <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Account
          </h3>
          {isInitializing ? (
            <Skeleton className="h-10 w-full rounded-xl" />
          ) : isLoggedIn ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                  <User size={14} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Logged in
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Internet Identity
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={clear}
                className="gap-1.5 border-destructive/30 text-xs text-destructive hover:bg-destructive/5"
              >
                <LogOut size={12} />
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-muted-foreground">
                Sign in to sync your trip history and profile across devices.
              </p>
              <Button
                type="button"
                onClick={login}
                disabled={loginStatus === "logging-in"}
                className="w-full gap-2 bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {loginStatus === "logging-in" ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <LogIn size={12} />
                )}
                {loginStatus === "logging-in" ? "Connecting..." : "Sign In"}
              </Button>
            </div>
          )}
        </motion.div>

        {/* Map Icon section */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[oklch(0.92_0.06_65)]">
            <MapPin size={18} className="text-[oklch(0.42_0.14_60)]" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-foreground">
              Based in Ranchi, Jharkhand
            </p>
            <p className="text-xs text-muted-foreground">
              Lat 23.3441° N · Lng 85.3096° E
            </p>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-card p-3 text-center">
        <p className="text-[10px] text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              window.location.hostname,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
