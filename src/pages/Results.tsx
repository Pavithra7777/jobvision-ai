import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ResultCard from "@/components/ResultCard";
import { Button } from "@/components/ui/button";
import type { MatchResult } from "@/lib/ai";

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState<MatchResult | null>(null);

  useEffect(() => {
    const stateResult = (location.state as any)?.result as MatchResult | undefined;
    if (stateResult) {
      setResult(stateResult);
      localStorage.setItem("careervision_last_result", JSON.stringify(stateResult));
    } else {
      const last = localStorage.getItem("careervision_last_result");
      if (last) setResult(JSON.parse(last));
    }
  }, [location.state]);

  useEffect(() => {
    document.title = "CareerVision AI – Results";
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <section className="container mx-auto max-w-3xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold">Your Career Match</h1>
        {result ? (
          <div className="space-y-6">
            <ResultCard result={result} />
            <div className="flex justify-end">
              <Button variant="hero" onClick={() => navigate("/")}>Try Another Search</Button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border p-6 text-muted-foreground">No result found. Go back and try again.</div>
        )}
      </section>
    </main>
  );
}
