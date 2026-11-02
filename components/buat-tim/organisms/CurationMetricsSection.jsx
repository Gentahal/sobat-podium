import React from "react";
import { Users, Star, Zap, Award } from "lucide-react";
import StatCard from "../molecules/StatCard";

/**
 * CurationMetricsSection Organism Component
 * Renders the 4 stat metric boxes in a responsive grid.
 */
export default function CurationMetricsSection({ className = "" }) {
  const metrics = [
    {
      id: "slot",
      icon: Users,
      iconBg: "bg-amber-100/70",
      iconColor: "text-[#D89201]",
      value: "1/3 Slot",
      label: "Terisi (Ketua)",
    },
    {
      id: "reputation",
      icon: Star,
      iconBg: "bg-amber-100/70",
      iconColor: "text-[#D89201]",
      value: "Min 4.5★",
      label: "Filter Reputasi",
    },
    {
      id: "speed",
      icon: Zap,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      value: "< 3 Mnt",
      label: "Match Speed",
    },
    {
      id: "points",
      icon: Award,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      value: "40 Poin",
      label: "Potensi SKPI/TAK",
    },
  ];

  return (
    <section aria-label="Metrik Formasi" className={className}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {metrics.map((metric) => (
          <StatCard
            key={metric.id}
            icon={metric.icon}
            iconBg={metric.iconBg}
            iconColor={metric.iconColor}
            value={metric.value}
            label={metric.label}
          />
        ))}
      </div>
    </section>
  );
}

