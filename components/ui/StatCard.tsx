import type { LucideIcon } from "lucide-react";

export function StatCard({ icon: Icon, label, value, accent = "cyan" }: { icon: LucideIcon; label: string; value: string | number; accent?: "cyan" | "purple" | "gold" | "red" }) {
  return (
    <div className={`stat-card accent-${accent}`}>
      <Icon size={16} aria-hidden="true" />
      <div><span>{label}</span><strong>{value}</strong></div>
    </div>
  );
}
