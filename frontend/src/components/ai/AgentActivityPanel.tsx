import React from "react";
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Compass,
  FileSearch,
  Loader2,
  Mail,
  Route,
  Scale,
  Clock,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { tr } from "../../i18n/translations";
import { AgentStepTrace } from "../../types";
import { Badge, Card, CardContent, CardHeader } from "../ui/primitives";

export type AgentExecutionStatus =
  | "Waiting"
  | "Processing"
  | "Completed"
  | "Needs Review"
  | "Failed";

export interface AgentActivityItem {
  id: string;
  name: string;
  task: string;
  status: AgentExecutionStatus;
  progress: number;
  summary: string;
  durationMs?: number;
}

const AGENT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  discovery: Compass,
  eligibility: Scale,
  document: FileSearch,
  guidance: Route,
  monitoring: BellRing,
  email: Mail,
};

function statusBadgeConfig(status: AgentExecutionStatus) {
  switch (status) {
    case "Completed":
      return {
        variant: "success" as const,
        icon: CheckCircle2,
        barColor: "bg-[#173F35]",
      };
    case "Processing":
      return {
        variant: "saffron" as const,
        icon: Loader2,
        barColor: "bg-[#E8B95B]",
      };
    case "Needs Review":
      return {
        variant: "warning" as const,
        icon: AlertCircle,
        barColor: "bg-[#B45309]",
      };
    case "Failed":
      return {
        variant: "danger" as const,
        icon: XCircle,
        barColor: "bg-[#B91C1C]",
      };
    default:
      return {
        variant: "default" as const,
        icon: Clock,
        barColor: "bg-[#252C29]/20",
      };
  }
}

export function buildAgentActivitiesFromTraces(
  traces?: AgentStepTrace[],
  isRunning = false,
  language: "en" | "kn" | "hi" = "en"
): AgentActivityItem[] {
  const findTrace = (keywords: string[]) =>
    traces?.find((t) =>
      keywords.some((k) => t.agent_name.toLowerCase().includes(k))
    );

  const mapStatus = (trace?: AgentStepTrace, fallback: AgentExecutionStatus = "Waiting"): AgentExecutionStatus => {
    if (!trace) return isRunning ? "Processing" : fallback;
    if (trace.status === "completed" || trace.status === "success") return "Completed";
    if (trace.status === "warning" || trace.status === "needs_review") return "Needs Review";
    if (trace.status === "failed" || trace.status === "error") return "Failed";
    return "Completed";
  };

  const discoveryTrace = findTrace(["discovery", "intent"]);
  const eligibilityTrace = findTrace(["eligibility"]);
  const documentTrace = findTrace(["document"]);
  const guidanceTrace = findTrace(["guidance", "verification"]);

  return [
    {
      id: "discovery",
      name: tr(language, "Scheme Discovery Agent", "ಯೋಜನೆ ಅನ್ವೇಷಣೆ ಏಜೆಂಟ್", "योजना खोज एजेंट"),
      task: tr(
        language,
        "Matching citizen profile against verified Central & State schemes",
        "ಪರಿಶೀಲಿಸಿದ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕುತ್ತಿದೆ",
        "सत्यापित केंद्र व राज्य योजनाओं से मिलान कर रहा है"
      ),
      status: mapStatus(discoveryTrace, traces && traces.length > 0 ? "Completed" : "Waiting"),
      progress: discoveryTrace ? 100 : isRunning ? 65 : 0,
      durationMs: discoveryTrace?.execution_time_ms,
      summary: discoveryTrace
        ? tr(
            language,
            `Indexed ${discoveryTrace.citations?.length || 0} verified official scheme references.`,
            `${discoveryTrace.citations?.length || 0} ಅಧಿಕೃತ ಯೋಜನಾ ಉಲ್ಲೇಖಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗಿದೆ.`,
            `${discoveryTrace.citations?.length || 0} सत्यापित योजना संदर्भ प्राप्त किए गए।`
          )
        : tr(
            language,
            "Ready to scan Qdrant & verified scheme registry.",
            "ಪರಿಶೀಲಿತ ಯೋಜನಾ ಪಟ್ಟಿಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಸಿದ್ಧ.",
            "सत्यापित योजना रजिस्ट्री स्कैन करने के लिए तैयार।"
          ),
    },
    {
      id: "eligibility",
      name: tr(language, "Eligibility Assessment Agent", "ಅರ್ಹತೆ ಮೌಲ್ಯಮಾಪನ ಏಜೆಂಟ್", "पात्रता मूल्यांकन एजेंट"),
      task: tr(
        language,
        "Evaluating income, state, occupation & household criteria",
        "ಆದಾಯ, ರಾಜ್ಯ, ವೃತ್ತಿ ಮತ್ತು ಕುಟುಂಬದ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ",
        "आय, राज्य, व्यवसाय व परिवार मानदंडों का मूल्यांकन"
      ),
      status: mapStatus(eligibilityTrace, "Waiting"),
      progress: eligibilityTrace ? 100 : isRunning ? 45 : 0,
      durationMs: eligibilityTrace?.execution_time_ms,
      summary: eligibilityTrace
        ? tr(
            language,
            "Deterministic rule pass/fail/unknown breakdown computed.",
            "ನಿಖರ ನಿಯಮ ಆಧಾರಿತ ಅರ್ಹತಾ ಫಲಿತಾಂಶ ಸಿದ್ಧವಾಗಿದೆ.",
            "नियम आधारित पात्रता परिणाम तैयार किए गए।"
          )
        : tr(
            language,
            "Awaiting citizen profile or assessment inputs.",
            "ನಾಗರಿಕ ಪ್ರೊಫೈಲ್ ವಿವರಗಳಿಗಾಗಿ ಕಾಯುತ್ತಿದೆ.",
            "नागरिक प्रोफ़ाइल विवरण की प्रतीक्षा में।"
          ),
    },
    {
      id: "document",
      name: tr(language, "Document Intelligence Agent", "ದಾಖಲೆ ಬುದ್ಧಿಮತ್ತೆ ಏಜೆಂಟ್", "दस्तावेज़ इंटेलिजेंस एजेंट"),
      task: tr(
        language,
        "Extracting OCR fields, validity dates & checklist gaps",
        "OCR ವಿವರಗಳು, ಮಾನ್ಯತೆ ದಿನಾಂಕ ಮತ್ತು ಬಾಕಿ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ",
        "OCR विवरण, वैधता तिथि व आवश्यक दस्तावेज़ों की जांच"
      ),
      status: mapStatus(documentTrace, "Waiting"),
      progress: documentTrace ? 100 : isRunning ? 30 : 0,
      durationMs: documentTrace?.execution_time_ms,
      summary: documentTrace
        ? tr(
            language,
            "Personalized document checklist & validity checks generated.",
            "ವೈಯಕ್ತಿಕ ದಾಖಲೆ ಪಟ್ಟಿ ಮತ್ತು ಮಾನ್ಯತೆ ಪರಿಶೀಲನೆ ಸಿದ್ಧವಾಗಿದೆ.",
            "व्यक्तिगत दस्तावेज़ चेकलिस्ट व वैधता जांच तैयार।"
          )
        : tr(
            language,
            "Monitors uploaded certificates & expiry windows.",
            "ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ದಾಖಲೆಗಳು ಮತ್ತು ಮುಕ್ತಾಯ ದಿನಾಂಕವನ್ನು ಗಮನಿಸುತ್ತದೆ.",
            "अपलोड दस्तावेज़ों व वैधता अवधि की निगरानी करता है।"
          ),
    },
    {
      id: "guidance",
      name: tr(language, "Application Guidance Agent", "ಅರ್ಜಿ ಮಾರ್ಗದರ್ಶನ ಏಜೆಂಟ್", "आवेदन मार्गदर्शन एजेंट"),
      task: tr(
        language,
        "Structuring step-by-step portal instructions & citations",
        "ಹಂತ-ಹಂತದ ಪೋರ್ಟಲ್ ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಲಿಂಕ್‌ಗಳನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ",
        "चरण-दर-चरण पोर्टल निर्देश व आधिकारिक लिंक तैयार कर रहा है"
      ),
      status: mapStatus(guidanceTrace, "Waiting"),
      progress: guidanceTrace ? 100 : isRunning ? 20 : 0,
      durationMs: guidanceTrace?.execution_time_ms,
      summary: guidanceTrace
        ? tr(
            language,
            "Official .gov.in / .nic.in application roadmap compiled.",
            "ಅಧಿಕೃತ .gov.in / .nic.in ಅರ್ಜಿ ಮಾರ್ಗದರ್ಶಿ ಸಿದ್ಧವಾಗಿದೆ.",
            "आधिकारिक .gov.in / .nic.in आवेदन मार्गदर्शिका तैयार।"
          )
        : tr(
            language,
            "Prepares verified submission steps once scheme is chosen.",
            "ಯೋಜನೆ ಆಯ್ಕೆಯಾದ ನಂತರ ಅರ್ಜಿ ಹಂತಗಳನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ.",
            "योजना चयन के बाद आवेदन चरण तैयार करता है।"
          ),
    },
    {
      id: "monitoring",
      name: tr(language, "Scheme Monitoring Agent", "ಯೋಜನೆ ಮೇಲ್ವಿಚಾರಣಾ ಏಜೆಂಟ್", "योजना निगरानी एजेंट"),
      task: tr(
        language,
        "Tracking circular updates, deadline extensions & portal health",
        "ಹೊಸ ಅಧಿಸೂಚನೆಗಳು ಮತ್ತು ಗಡುವು ವಿಸ್ತರಣೆಗಳನ್ನು ಗಮನಿಸುತ್ತಿದೆ",
        "योजना अपडेट व अंतिम तिथि विस्तार की निगरानी"
      ),
      status: "Completed",
      progress: 100,
      summary: tr(
        language,
        "Verified registry synced with official portal metadata.",
        "ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮಾಹಿತಿಯೊಂದಿಗೆ ಪರಿಶೀಲಿತ ಪಟ್ಟಿ ಸಿಂಕ್ ಆಗಿದೆ.",
        "आधिकारिक पोर्टल मेटाडेटा के साथ सत्यापित रजिस्ट्री सिंक है।"
      ),
    },
    {
      id: "email",
      name: tr(language, "Email Notification Agent", "ಇಮೇಲ್ ಅಧಿಸೂಚನೆ ಏಜೆಂಟ್", "ईमेल सूचना एजेंट"),
      task: tr(
        language,
        "Preparing deadline & incomplete application digest alerts",
        "ಗಡುವು ಮತ್ತು ಅಪೂರ್ಣ ಅರ್ಜಿ ಜ್ಞಾಪನೆ ಇಮೇಲ್‌ಗಳನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ",
        "अंतिम तिथि व अधूरे आवेदन अनुस्मारक तैयार कर रहा है"
      ),
      status: "Completed",
      progress: 100,
      summary: tr(
        language,
        "Ready to dispatch reminders based on your notification schedule.",
        "ನಿಮ್ಮ ಆದ್ಯತೆಯ ಪ್ರಕಾರ ಜ್ಞಾಪನೆಗಳನ್ನು ಕಳುಹಿಸಲು ಸಿದ್ಧವಾಗಿದೆ.",
        "आपकी प्राथमिकताओं के अनुसार अलर्ट भेजने के लिए तैयार।"
      ),
    },
  ];
}

interface AgentActivityPanelProps {
  items?: AgentActivityItem[];
  traces?: AgentStepTrace[];
  isRunning?: boolean;
  compact?: boolean;
  title?: string;
}

export const AgentActivityPanel: React.FC<AgentActivityPanelProps> = ({
  items,
  traces,
  isRunning = false,
  compact = false,
  title,
}) => {
  const { language } = useAuth();
  const agents = items || buildAgentActivitiesFromTraces(traces, isRunning, language);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 bg-[#F6F2E9]/55">
        <div>
          <div className="tech-label text-[#173F35]">
            {tr(language, "Multi-Agent Collaboration", "ಬಹು-ಏಜೆಂಟ್ ಸಹಯೋಗ", "मल्टी-एजेंट सहयोग")}
          </div>
          <h3 className="font-display text-base font-semibold text-[#102D26]">
            {title || tr(language, "Agentic Workflow Activity", "ಏಜೆಂಟ್ ಕಾರ್ಯ ಚಟುವಟಿಕೆ", "एजेंटिक वर्कफ़्लो गतिविधि")}
          </h3>
        </div>
        <Badge variant={isRunning ? "saffron" : "success"}>
          {isRunning
            ? tr(language, "Orchestrating", "ಸಂಯೋಜಿಸಲಾಗುತ್ತಿದೆ", "प्रगति पर")
            : tr(language, "6 Agents Ready", "6 ಏಜೆಂಟ್‌ಗಳು ಸಿದ್ಧ", "6 एजेंट सक्रिय")}
        </Badge>
      </CardHeader>
      <CardContent className={compact ? "p-4" : "p-6"}>
        <div className={`grid gap-3.5 ${compact ? "sm:grid-cols-2 lg:grid-cols-3" : "md:grid-cols-2 xl:grid-cols-3"}`}>
          {agents.map((agent) => {
            const Icon = AGENT_ICONS[agent.id] || Compass;
            const cfg = statusBadgeConfig(agent.status);
            const StatusIcon = cfg.icon;
            return (
              <div
                key={agent.id}
                className="flex flex-col justify-between rounded-[14px] border border-[#252C29]/10 bg-[#F6F2E9]/45 p-4 transition-colors hover:border-[#173F35]/25 hover:bg-white"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#102D26] text-[#E8B95B]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#102D26] truncate">
                          {agent.name}
                        </div>
                        {agent.durationMs != null && (
                          <div className="font-mono text-[10px] text-[#252C29]/55">
                            {agent.durationMs} ms
                          </div>
                        )}
                      </div>
                    </div>
                    <Badge variant={cfg.variant} className="shrink-0">
                      <StatusIcon
                        className={`h-3 w-3 ${agent.status === "Processing" ? "animate-spin" : ""}`}
                      />
                      {agent.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-[#252C29]/75 leading-relaxed">
                    {agent.task}
                  </p>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#252C29]/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${cfg.barColor}`}
                      style={{ width: `${Math.min(100, Math.max(6, agent.progress))}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-medium text-[#252C29]/70 leading-snug">
                    {agent.summary}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
