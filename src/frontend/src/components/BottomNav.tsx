import { MapPin, Clock, Car, Compass, User } from "lucide-react";
import type { TabId } from "../App";
import { motion, AnimatePresence } from "motion/react";

interface BottomNavProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: typeof MapPin }[] = [
  { id: "home", label: "Home", icon: MapPin },
  { id: "history", label: "History", icon: Clock },
  { id: "modes", label: "Modes", icon: Car },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "profile", label: "Profile", icon: User },
];

export default function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  return (
    <nav
      className="relative z-50 flex items-stretch border-t border-border bg-card pb-safe"
      style={{ boxShadow: "0 -4px 24px rgba(0,0,0,0.08)" }}
      aria-label="Main navigation"
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2 transition-colors duration-200"
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
          >
            <AnimatePresence>
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-x-2 top-0 h-0.5 rounded-full bg-primary"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </AnimatePresence>

            <motion.div
              animate={{
                scale: isActive ? 1.1 : 1,
                y: isActive ? -1 : 0,
              }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            >
              <Icon
                size={22}
                className={
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                }
                strokeWidth={isActive ? 2.5 : 1.8}
              />
            </motion.div>

            <span
              className={`font-sans text-[10px] font-medium leading-none transition-colors duration-200 ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
