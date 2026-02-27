import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import AIChatbot from "./components/AIChatbot";
import BottomNav from "./components/BottomNav";
import ExploreTab from "./components/ExploreTab";
import HistoryTab from "./components/HistoryTab";
import HomeTab from "./components/HomeTab";
import ModesTab from "./components/ModesTab";
import ProfileTab from "./components/ProfileTab";

export type TabId = "home" | "history" | "modes" | "explore" | "profile";

export interface RouteInfo {
  origin: string;
  destination: string;
  distanceKm: number;
  polyline: [number, number][];
  originCoords: [number, number];
  destCoords: [number, number];
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [currentRoute, setCurrentRoute] = useState<RouteInfo | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("tripplanner-darkmode") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("tripplanner-darkmode", String(isDark));
    } catch {
      // ignore
    }
    // Apply dark class to html element for Tailwind dark mode
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const toggleDark = () => setIsDark((prev) => !prev);

  return (
    <div
      className={`relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-background shadow-2xl${isDark ? " dark" : ""}`}
    >
      {/* Main Content Area */}
      <main className="relative flex-1 overflow-hidden">
        {activeTab === "home" && (
          <HomeTab
            currentRoute={currentRoute}
            setCurrentRoute={setCurrentRoute}
            setActiveTab={setActiveTab}
            isDark={isDark}
            toggleDark={toggleDark}
          />
        )}
        {activeTab === "history" && <HistoryTab />}
        {activeTab === "modes" && (
          <ModesTab currentRoute={currentRoute} setActiveTab={setActiveTab} />
        )}
        {activeTab === "explore" && <ExploreTab />}
        {activeTab === "profile" && <ProfileTab />}
      </main>

      {/* AI Chatbot FAB */}
      <AIChatbot />

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;
