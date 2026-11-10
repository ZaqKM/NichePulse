import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import GeneratorInput from "@/components/generate/GeneratorInput";
import GeneratorEmpty from "@/components/generate/GeneratorEmpty";
import GeneratorRunning from "@/components/generate/GeneratorRunning";
import GeneratorResult from "@/components/generate/GeneratorResult";
import GeneratorHistory from "@/components/generate/GeneratorHistory";

export default function ScriptGenerator() {
  const [source, setSource] = useState("");
  const [bend, setBend] = useState("");
  const [minutes, setMinutes] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [generation, setGeneration] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const navigate = useNavigate();

  const loadHistory = async () => {
    const page = await base44.entities.GeneratedScripts.list({
      sort: "-created_date",
      limit: 12,
    });
    setHistory(page.items);
  };

  useEffect(() => {
    loadHistory()
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  }, []);

  const handleGenerate = async (event) => {
    event.preventDefault();
    const rawSource = source.trim();
    const instruction = bend.trim();
    if (!rawSource || !instruction) return;

    setStatus("running");
    setError("");
    setGeneration(null);

    try {
      const response = await base44.functions.invoke("generateScript", {
        sourceScript: rawSource,
        bend: instruction,
        lengthMinutes: minutes ? Number(minutes) : null,
      });
      const data = response?.data ?? response;
      if (!data || data.error) {
        setError(data?.error || "That script could not be generated.");
        setStatus("error");
        return;
      }
      setGeneration(data.generation);
      setStatus("done");
      await loadHistory().catch(() => {});
    } catch (err) {
      setError(
        err?.response?.data?.error || err?.message || "Something went wrong while writing that script."
      );
      setStatus("error");
    }
  };

  const sendToValidator = () => {
    if (!generation?.script) return;
    navigate("/scripts", {
      state: { transcript: generation.script, minutes: generation.length_minutes || null },
    });
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Create · Script generator
        </div>
        <h1 className="mt-2 max-w-xl font-heading text-[26px] font-semibold leading-[1.15] tracking-tight sm:text-[32px]">
          Transplant the format. Not the words.
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Paste a script that already performs, say what yours is about. The structure, hook style,
          pacing and retention beats carry over — every sentence and fact is rewritten.
        </p>

        <div className="mt-5">
          <GeneratorInput
            source={source}
            onSource={setSource}
            bend={bend}
            onBend={setBend}
            minutes={minutes}
            onMinutes={setMinutes}
            onSubmit={handleGenerate}
            running={status === "running"}
          />
        </div>
      </section>

      {status === "error" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="text-[13px] font-medium text-rose-900 dark:text-rose-200">
              Generation failed
            </p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-rose-800/80 dark:text-rose-200/80">
              {error}
            </p>
          </div>
        </div>
      )}

      {status === "running" && <GeneratorRunning />}

      {status === "done" && generation && (
        <GeneratorResult generation={generation} onSendToValidator={sendToValidator} />
      )}

      {status === "idle" && !generation && <GeneratorEmpty />}

      <GeneratorHistory
        items={history}
        activeId={generation?.id}
        loading={historyLoading}
        onOpen={(item) => {
          setGeneration(item);
          setStatus("done");
          setError("");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}