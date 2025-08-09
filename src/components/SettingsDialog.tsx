import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Settings2 } from "lucide-react";
import { getApiKeys, setApiKeys } from "@/lib/ai";
import { toast } from "sonner";

export default function SettingsDialog() {
  const [open, setOpen] = useState(false);
  const [openaiKey, setOpenaiKey] = useState("");
  const [googleKey, setGoogleKey] = useState("");

  useEffect(() => {
    const keys = getApiKeys();
    setOpenaiKey(keys.openaiKey || "");
    setGoogleKey(keys.googleKey || "");
  }, []);

  const handleSave = () => {
    setApiKeys({ openaiKey: openaiKey.trim() || undefined, googleKey: googleKey.trim() || undefined });
    toast.success("API keys saved locally (browser only).");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="hover-scale"><Settings2 /> API Keys</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>API Keys</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="openai">OpenAI API Key</Label>
            <Input id="openai" placeholder="sk-..." value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)} />
            <p className="text-sm text-muted-foreground">Used for embeddings (text-embedding-3-small).</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="google">Google Cloud API Key</Label>
            <Input id="google" placeholder="AIza..." value={googleKey} onChange={(e) => setGoogleKey(e.target.value)} />
            <p className="text-sm text-muted-foreground">Used for Speech-to-Text and Translate.</p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="hero" onClick={handleSave}>Save Keys</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
