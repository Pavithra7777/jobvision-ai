import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DemandBadge from "@/components/DemandBadge";
import CareerPath from "@/components/CareerPath";
import { BadgeCheck, Briefcase, Hash } from "lucide-react";
import type { MatchResult } from "@/lib/ai";

export default function ResultCard({ result }: { result: MatchResult }) {
  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex flex-col gap-2">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Briefcase /> {result.job_title}
          <DemandBadge level={result.demand_level} />
        </CardTitle>
        <div className="flex items-center gap-3 text-muted-foreground text-sm">
          <span className="inline-flex items-center gap-1"><Hash className="h-4 w-4" /> NCO: {result.nco_code}</span>
          <span className="inline-flex items-center gap-1"><BadgeCheck className="h-4 w-4" /> Match: {(result.score * 100).toFixed(1)}%</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <section>
          <h3 className="mb-2 text-sm font-semibold">Required Skills</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {result.skills.map((s) => (
              <li key={s} className="flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm">
                <span>🔧</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="mb-2 text-sm font-semibold">Career Path</h3>
          <CareerPath steps={result.career_path} />
        </section>
      </CardContent>
    </Card>
  );
}
