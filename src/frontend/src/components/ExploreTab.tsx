import { Compass, MapPin } from "lucide-react";
import { motion } from "motion/react";

interface Place {
  name: string;
  image: string;
  description: string;
  distance: string;
  category: string;
}

const places: Place[] = [
  {
    name: "Hundru Falls",
    image: "/assets/generated/hundru-falls.dim_400x300.jpg",
    description: "Spectacular 98m waterfall, 45km from Ranchi",
    distance: "45 km",
    category: "Nature",
  },
  {
    name: "Jagannath Temple",
    image: "/assets/generated/jagannath-temple.dim_400x300.jpg",
    description: "17th century temple, replica of Puri's Jagannath",
    distance: "3 km",
    category: "Heritage",
  },
  {
    name: "Ranchi Lake",
    image: "/assets/generated/ranchi-lake.dim_400x300.jpg",
    description: "Scenic artificial lake in the heart of the city",
    distance: "2 km",
    category: "Leisure",
  },
  {
    name: "Birsa Zoo",
    image: "/assets/generated/birsa-zoo.dim_400x300.jpg",
    description: "Birsa Munda Zoological Park with diverse wildlife",
    distance: "8 km",
    category: "Wildlife",
  },
  {
    name: "Pahari Mandir",
    image: "/assets/generated/pahari-mandir.dim_400x300.jpg",
    description: "Temple atop a rocky hill with panoramic city views",
    distance: "1.5 km",
    category: "Heritage",
  },
  {
    name: "Dassam Falls",
    image: "/assets/generated/dassam-falls.dim_400x300.jpg",
    description: "Scenic waterfall on the Kanchi River, 40km away",
    distance: "40 km",
    category: "Nature",
  },
];

const categoryColors: Record<string, string> = {
  Nature: "bg-[oklch(0.9_0.08_145)] text-[oklch(0.32_0.12_145)]",
  Heritage: "bg-[oklch(0.92_0.08_65)] text-[oklch(0.35_0.14_55)]",
  Leisure: "bg-[oklch(0.9_0.08_240)] text-[oklch(0.32_0.12_240)]",
  Wildlife: "bg-[oklch(0.92_0.07_25)] text-[oklch(0.38_0.14_25)]",
};

function PlaceCard({ place, index }: { place: Place; index: number }) {
  const categoryStyle =
    categoryColors[place.category] || "bg-muted text-muted-foreground";

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="group overflow-hidden rounded-2xl bg-card shadow-card"
    >
      <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
        <img
          src={place.image}
          alt={place.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Category badge on image */}
        <div className="absolute left-2 top-2">
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${categoryStyle}`}
          >
            {place.category}
          </span>
        </div>

        {/* Distance badge */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 backdrop-blur-sm">
          <MapPin size={9} className="text-white" />
          <span className="font-numeric text-[10px] font-bold text-white">
            {place.distance}
          </span>
        </div>
      </div>

      <div className="p-3">
        <h3 className="font-display text-sm font-bold leading-tight text-foreground">
          {place.name}
        </h3>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground line-clamp-2">
          {place.description}
        </p>
      </div>
    </motion.article>
  );
}

export default function ExploreTab() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-border bg-card px-4 pb-3 pt-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
            <Compass size={16} className="text-primary" strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Things to Explore
            </h2>
            <p className="text-xs text-muted-foreground">
              Famous places in Ranchi
            </p>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4 pb-4">
        <div className="grid grid-cols-2 gap-3">
          {places.map((place, i) => (
            <PlaceCard key={place.name} place={place} index={i} />
          ))}
        </div>

        {/* Footer attribution */}
        <p className="mt-4 text-center text-[10px] text-muted-foreground">
          Explore the rich cultural and natural heritage of Jharkhand
        </p>
      </div>
    </div>
  );
}
