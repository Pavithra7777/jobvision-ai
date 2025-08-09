import { DemandLevel } from "@/lib/ai";

export default function DemandBadge({ level }: { level: DemandLevel }) {
  const map: Record<DemandLevel, string> = {
    High: "bg-[hsl(var(--success))]",
    Medium: "bg-[hsl(var(--warning))]",
    Low: "bg-[hsl(var(--destructive))]",
  };
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium text-primary-foreground ${map[level]}`}>
      {level}
    </span>
  );
}
