import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Play,
} from "lucide-react";
import { api } from "../api/client";
import { AgentActivityPanel } from "../components/ai/AgentActivityPanel";
import { AppShell } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardContent, CardHeader, Input } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { tr } from "../i18n/translations";
import { AgentRunResponse, AgentStepTrace } from "../types";

interface RunListItem {
  run_id: string;
  created_at: string;
  steps_count: number;
  total_time_ms: number;
  status: string;
  agents: string[];
}

const EXPECTED_PIPELINE = [
  "Intent Agent",
  "Scheme Discovery Agent",
  "Eligibility Agent",
  "Document Agent",
  "Verification Agent",
  "Guidance Agent",
];

export const InspectorPage: React.FC = () => {
  const { language } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [recentRuns, setRecentRuns] = useState<RunListItem[]>([]);
  const [selectedRunId, setSelectedRunId] = useState(
    searchParams.get("runId") || searchParams.get("run") || ""
  );
  const [traces, setTraces] = useState<AgentStepTrace[]>([]);
  const [totalMs, setTotalMs] = useState<number>(0);

  const [testPrompt, setTestPrompt] = useState(
    "I am a 20-year-old engineering student from Karnataka. My family's annual income is ₹1.5 lakh. I need financial assistance for my education."
  );
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRuns = async () => {
    try {
      const res = await api.get<RunListItem[]>("/api/agents/runs");
      setRecentRuns(res.data);
      if (!selectedRunId && res.data.length > 0) {
        setSelectedRunId(res.data[0].run_id);
      }
    } catch {
      // ignore if none yet
    }
  };

  const loadRunTrace = async (runId: string) => {
    if (!runId) return;
    try {
      const res = await api.get(`/api/agents/${runId}`);
      setTraces(res.data.traces || []);
      setTotalMs(res.data.total_execution_time_ms || 0);
    } catch {
      setError(
        tr(
          language,
          "Could not load execution trace for the selected run.",
          "ಆಯ್ದ ರನ್‌ಗಾಗಿ ಏಜೆಂಟ್ ಟ್ರೇಸ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
          "चयनित रन का निष्पादन ट्रेस लोड नहीं हो सका।"
        )
      );
    }
  };

  useEffect(() => {
    loadRuns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedRunId) {
      loadRunTrace(selectedRunId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRunId]);

  const handleRunLiveDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPrompt.trim()) return;
    setRunning(true);
    setError(null);
    try {
      const res = await api.post<AgentRunResponse>("/api/agents/run", {
        message: testPrompt,
        language,
        save_recommendations: false,
      });
      setSelectedRunId(res.data.run_id);
      setSearchParams({ runId: res.data.run_id });
      setTraces(res.data.traces);
      setTotalMs(res.data.total_execution_time_ms);
      await loadRuns();
    } catch {
      setError(
        tr(
          language,
          "Agent workflow execution failed.",
          "ಏಜೆಂಟ್ ವರ್ಕ್‌ಫ್ಲೋ ವಿಫಲವಾಗಿದೆ.",
          "एजेंट वर्कफ़्लो निष्पादन विफल रहा।"
        )
      );
    } finally {
      setRunning(false);
    }
  };

  const traceByName = new Map(traces.map((step) => [step.agent_name, step]));

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="tech-label text-[#173F35]">
            {tr(language, "Multi-Agent Telemetry", "ಬಹು-ಏಜೆಂಟ್ ಟೆಲಿಮೆಟ್ರಿ", "मल्टी-एजेंट टेलीमेट्री")}
          </span>
          <h1 className="font-display text-3xl font-semibold text-[#102D26] flex items-center gap-2.5">
            <Activity className="h-7 w-7 text-[#173F35]" />
            {tr(language, "Agent Activity & Execution Trace", "ಏಜೆಂಟ್ ಚಟುವಟಿಕೆ ಮತ್ತು ಟ್ರೇಸ್", "एजेंट गतिविधि व निष्पादन ट्रेस")}
          </h1>
          <p className="text-sm text-[#252C29]/75">
            {tr(
              language,
              "Observe how SevaSetu AI's six collaborating agents discover schemes, evaluate rules, verify official sources, and prepare citizen guidance.",
              "ಆರು ಸಹಕಾರಿ ಏಜೆಂಟ್‌ಗಳು ಹೇಗೆ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕುತ್ತವೆ ಮತ್ತು ಪರಿಶೀಲಿಸುತ್ತವೆ ಎಂಬುದನ್ನು ವೀಕ್ಷಿಸಿ.",
              "देखें कि कैसे छह सहयोगी एजेंट योजनाएँ खोजते हैं, नियम जांचते हैं और आधिकारिक स्रोतों को सत्यापित करते हैं।"
            )}
          </p>
        </div>
        {selectedRunId && (
          <Badge variant="teal" className="font-mono">
            {tr(language, "Run", "ರನ್", "रन")} {selectedRunId.slice(0, 8)} • {totalMs} ms
          </Badge>
        )}
      </div>

      {/* Live Multi-Agent Collaborating Activity Component */}
      <AgentActivityPanel traces={traces} isRunning={running} />

      {/* Live Trigger Bar */}
      <Card>
        <CardHeader className="font-display text-base font-semibold text-[#102D26] flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[#173F35]" />
          {tr(language, "Run & Inspect Live Multi-Agent Workflow", "ಲೈವ್ ಬಹು-ಏಜೆಂಟ್ ಪರಿಶೀಲನೆ ನಡೆಸಿ", "लाइव मल्टी-एजेंट निष्पादन चलाएँ")}
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={handleRunLiveDemo} className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              placeholder={tr(
                language,
                "Enter any citizen query to trace all collaborating agents...",
                "ಎಲ್ಲಾ ಏಜೆಂಟ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಪ್ರಶ್ನೆ ನಮೂದಿಸಿ...",
                "सभी एजेंटों को ट्रेस करने के लिए प्रश्न दर्ज करें..."
              )}
            />
            <Button type="submit" disabled={running} className="shrink-0">
              <Play className="h-4 w-4" />
              {running
                ? tr(language, "Executing...", "ನಡೆಯುತ್ತಿದೆ...", "चल रहा है...")
                : tr(language, "Run & Trace", "ರನ್ ಮತ್ತು ಟ್ರೇಸ್", "चलाएँ व ट्रेस करें")}
            </Button>
          </form>

          {recentRuns.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#252C29]/65">
                {tr(language, "Recent Runs", "ಇತ್ತೀಚಿನ ರನ್‌ಗಳು", "हाल के रन")}:
              </span>
              {recentRuns.slice(0, 6).map((r) => (
                <button
                  key={r.run_id}
                  type="button"
                  onClick={() => {
                    setSelectedRunId(r.run_id);
                    setSearchParams({ runId: r.run_id });
                  }}
                  className={`rounded-full px-3 py-1 font-mono transition-colors cursor-pointer ${
                    selectedRunId === r.run_id
                      ? "bg-[#173F35] text-white"
                      : "border border-[#252C29]/15 bg-[#F6F2E9]/70 text-[#252C29]/80 hover:bg-[#D9E9D9]/50"
                  }`}
                >
                  {r.run_id.slice(0, 8)} ({r.steps_count}, {r.total_time_ms}ms)
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Supervisor Pipeline Step Chain */}
      <Card>
        <CardHeader className="font-display text-base font-semibold text-[#102D26]">
          {tr(language, "Workflow Step Sequence", "ವರ್ಕ್‌ಫ್ಲೋ ಹಂತಗಳು", "वर्कफ़्लो चरण क्रम")}
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            {EXPECTED_PIPELINE.map((name, idx) => {
              const step = traceByName.get(name);
              const isExecuted = Boolean(step);
              const badgeColor = !isExecuted
                ? "border-[#252C29]/12 bg-[#F6F2E9]/60 text-[#252C29]/55"
                : step?.status === "warning"
                ? "border-[#B45309]/30 bg-[#FEF3C7]/70 text-[#78350F]"
                : step?.status === "failed"
                ? "border-[#B91C1C]/30 bg-[#FEE2E2]/70 text-[#7F1D1D]"
                : "border-[#173F35]/25 bg-[#D9E9D9]/55 text-[#102D26]";

              return (
                <React.Fragment key={name}>
                  <div className={`rounded-xl border px-3.5 py-2.5 text-xs ${badgeColor}`}>
                    <div className="font-semibold flex items-center gap-1.5">
                      {isExecuted ? (
                        step?.status === "warning" ? (
                          <AlertTriangle className="h-3.5 w-3.5 text-[#B45309]" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#173F35]" />
                        )
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {name}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] opacity-80">
                      {isExecuted
                        ? `${step?.execution_time_ms} ms • ${step?.status}`
                        : tr(language, "Waiting / Conditional", "ಬಾಕಿ", "प्रतीक्षारत")}
                    </div>
                  </div>
                  {idx < EXPECTED_PIPELINE.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-[#252C29]/35 hidden sm:block" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {traces.length > 0 && (
        <div className="space-y-4">
          {traces.map((step) => (
            <Card key={`${step.step_order}-${step.agent_name}`}>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#173F35] font-mono text-xs font-bold text-[#E8B95B]">
                    {step.step_order}
                  </span>
                  <span className="font-display font-semibold text-[#102D26]">{step.agent_name}</span>
                  <Badge
                    variant={
                      step.status === "completed"
                        ? "success"
                        : step.status === "warning"
                        ? "warning"
                        : "danger"
                    }
                  >
                    {step.status}
                  </Badge>
                </div>
                <span className="font-mono text-xs text-[#252C29]/60">{step.execution_time_ms} ms</span>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 lg:grid-cols-2 text-xs">
                  <div>
                    <div className="mb-1 tech-label text-[#252C29]/55">
                      {tr(language, "Input Summary", "ಇನ್‌ಪುಟ್ ಸಾರಾಂಶ", "इनपुट सारांश")}
                    </div>
                    <pre className="overflow-x-auto rounded-xl bg-[#F6F2E9]/70 border border-[#252C29]/10 p-3 text-[#252C29]/85">
                      {JSON.stringify(step.input_summary, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <div className="mb-1 tech-label text-[#252C29]/55">
                      {tr(language, "Output Summary", "ಔಟ್‌ಪುಟ್ ಸಾರಾಂಶ", "आउटपुट सारांश")}
                    </div>
                    <pre className="overflow-x-auto rounded-xl bg-[#F6F2E9]/70 border border-[#252C29]/10 p-3 text-[#252C29]/85">
                      {JSON.stringify(step.output_summary, null, 2)}
                    </pre>
                  </div>
                </div>

                {step.warnings && step.warnings.length > 0 && (
                  <Alert variant="warning">
                    {step.warnings.map((w, idx) => (
                      <div key={idx}>• {w}</div>
                    ))}
                  </Alert>
                )}

                {step.citations && step.citations.length > 0 && (
                  <div className="text-xs">
                    <div className="mb-1.5 font-semibold text-[#102D26]">
                      {tr(language, "Retrieved Source References", "ಪಡೆದ ಅಧಿಕೃತ ಮೂಲಗಳು", "प्राप्त स्रोत संदर्भ")} ({step.citations.length})
                    </div>
                    <div className="grid gap-2 md:grid-cols-2">
                      {step.citations.map((c, idx) => (
                        <div key={idx} className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/55 p-3">
                          <div className="font-semibold text-[#102D26]">{c.document_title}</div>
                          <div className="text-[#252C29]/65">
                            {c.department} • {tr(language, "Verified", "ಪರಿಶೀಲಿತ", "सत्यापित")} {c.last_verified_at}
                          </div>
                          <a
                            href={c.source_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#173F35] hover:underline break-all"
                          >
                            {c.source_url}
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
};
