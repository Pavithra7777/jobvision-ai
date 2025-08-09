import { ChevronUp } from "lucide-react";

export default function CareerPath({ steps }: { steps: string[] }) {
  return (
    <ol className="relative border-l border-border pl-6 space-y-4">
      {steps.map((s, i) => (
        <li key={s} className="ml-2">
          <div className="absolute -left-[11px] mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <ChevronUp className="h-3 w-3" />
          </div>
          <div className="rounded-lg bg-card p-3 shadow-sm">
            <p className="text-sm font-medium">{i + 1}. {s}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
