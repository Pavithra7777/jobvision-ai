import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square } from "lucide-react";
import { transcribeAndTranslate, getApiKeys } from "@/lib/ai";
import { toast } from "sonner";

interface MicRecorderProps {
  onTranscript: (text: string) => void;
}

export default function MicRecorder({ onTranscript }: MicRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (recording) {
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      setSeconds(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [recording]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => chunksRef.current.push(e.data);
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const { googleKey } = getApiKeys();
        const text = await transcribeAndTranslate(blob, googleKey);
        if (text) {
          onTranscript(text);
          toast.success("Transcribed!");
        } else {
          toast.error("No audio recognized. Try again.");
        }
      };
      rec.start();
      setRecording(true);
    } catch (e) {
      console.error(e);
      toast.error("Microphone access denied or unsupported.");
    }
  };

  const stop = () => {
    mediaRef.current?.stop();
    mediaRef.current?.stream.getTracks().forEach((t) => t.stop());
    setRecording(false);
  };

  return (
    <div className="flex items-center gap-3">
      {recording ? (
        <Button variant="destructive" onClick={stop} className="hover-scale"><Square /> Stop</Button>
      ) : (
        <Button variant="outline" onClick={start} className="hover-scale"><Mic /> Speak</Button>
      )}
      {recording && <span className="text-sm text-muted-foreground">{seconds}s</span>}
    </div>
  );
}
