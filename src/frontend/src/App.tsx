import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import BottomNav from "./components/BottomNav";
import HomeTab from "./components/HomeTab";
import HistoryTab from "./components/HistoryTab";
import ModesTab from "./components/ModesTab";
import ExploreTab from "./components/ExploreTab";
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

  return (
    <div className="relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-background shadow-2xl">
      {/* Main Content Area */}
      <main className="relative flex-1 overflow-hidden">
        {activeTab === "home" && (
          <HomeTab
            currentRoute={currentRoute}
            setCurrentRoute={setCurrentRoute}
            setActiveTab={setActiveTab}
          />
        )}
        {activeTab === "history" && <HistoryTab />}
        {activeTab === "modes" && (
          <ModesTab
            currentRoute={currentRoute}
            setActiveTab={setActiveTab}
          />
        )}
        {activeTab === "explore" && <ExploreTab />}
        {activeTab === "profile" && <ProfileTab />}
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;
