import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import MicRecorder from "@/components/MicRecorder";
import { matchNCO, getApiKeys } from "@/lib/ai";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

const Index = () => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { openaiKey, googleKey } = getApiKeys();

  useEffect(() => {
    document.title = "CareerVision AI – Your AI Career Classifier";
  }, []);

  const onSubmit = async () => {
    if (!text.trim()) {
      toast.warning("Please describe your job first.");
      return;
    }
    setLoading(true);
    try {
      const res = await matchNCO(text);
      if (res) {
        navigate("/results", { state: { result: res } });
      } else {
        toast.error("No suitable match found.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden border-b">
        <div className="pointer-events-none absolute inset-0 bg-gradient-primary opacity-20" />
        <div className="container mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-16 lg:grid-cols-2">
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-4xl font-extrabold leading-tight">CareerVision AI – Your AI Career Classifier</h1>
            <p className="text-lg text-muted-foreground">
              Describe your job in your own words and discover the official occupation name, skills needed, and career growth path.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1"><Sparkles className="h-4 w-4 text-primary" /> Instant insights</span>
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1">🎤 Voice or ✍️ Text</span>
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1">🔎 NCO-aligned</span>
            </div>
          </div>
          <div className="relative z-10 animate-scale-in">
            <div className="rounded-xl bg-card p-4 shadow-elev sm:p-6">
              <label htmlFor="desc" className="mb-2 block text-sm font-medium">Job description</label>
              <Textarea id="desc" rows={6} placeholder="e.g., I drive long-haul trucks, manage cargo loading, and ensure vehicle safety checks." value={text} onChange={(e) => setText(e.target.value)} />
              <div className="mt-4 flex items-center justify-between">
                <MicRecorder onTranscript={(t) => setText(t)} />
                <Button variant="hero" className="hover-scale" onClick={onSubmit} disabled={loading}>
                  {loading ? "Finding..." : "Find My Career"}
                </Button>
              </div>
              {(!openaiKey || !googleKey) && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Tip: Add your OpenAI and Google API keys from the top-right “API Keys” to enable voice, translate, and AI matching. Works with basic matching without keys.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Index;
