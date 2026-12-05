import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Info,
  Route,
  Save,
} from "lucide-react";
import { api } from "../api/client";
import { AppShell } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardContent, CardHeader, Select, Skeleton } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { localizeCategory, localizeLevel, localizeSchemeDisplay } from "../i18n/schemeTranslations";
import { tr } from "../i18n/translations";
import { SchemeDetail, SchemeSummary } from "../types";

function buildApplicationSteps(scheme: SchemeDetail): string[] {
  if (scheme.application_process && scheme.application_process.trim()) {
    const raw = scheme.application_process
      .split(/\n|(?:\d+\.\s+)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 6);
    if (raw.length >= 2) return raw;
  }
  return [
    `Verify your preliminary eligibility criteria for ${scheme.name} using the Eligibility Assessment tool.`,
    "Gather and scan all mandatory identity, residence, and income/category documents in PDF or JPG format.",
    `Visit the official government portal (${scheme.application_url}) and register using your mobile number / citizen credentials.`,
    "Fill in household, demographic, and bank/DBT account details accurately matching your certificates.",
    "Upload the required supporting documents, review the draft form carefully, and submit to obtain your acknowledgement number.",
  ];
}

export const ApplicationGuidePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, language } = useAuth();
  const navigate = useNavigate();

  const [schemes, setSchemes] = useState<SchemeSummary[]>([]);
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>(
    id || searchParams.get("scheme") || ""
  );
  const [scheme, setScheme] = useState<SchemeDetail | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<SchemeSummary[]>("/api/schemes")
      .then((res) => {
        setSchemes(res.data);
        if (!selectedSchemeId && res.data.length > 0) {
          setSelectedSchemeId(res.data[0].id);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedSchemeId) return;
    setLoading(true);
    setMsg(null);
    setError(null);
    api
      .get<SchemeDetail>(`/api/schemes/${selectedSchemeId}`)
      .then((res) => {
        setScheme(res.data);
        try {
          const saved = localStorage.getItem(`sevasetu_guide_${selectedSchemeId}`);
          setCompletedSteps(saved ? JSON.parse(saved) : {});
        } catch {
          setCompletedSteps({});
        }
      })
      .catch(() => {
        setError(tr(language, "Could not load scheme guide.", "ಅರ್ಜಿ ಮಾರ್ಗದರ್ಶಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ.", "आवेदन मार्गदर्शिका लोड नहीं हो सकी।"));
      })
      .finally(() => setLoading(false));
  }, [selectedSchemeId, language]);

  const steps = useMemo(() => (scheme ? buildApplicationSteps(scheme) : []), [scheme]);

  const completedCount = steps.filter((_, idx) => !!completedSteps[idx]).length;
  const pct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const toggleStep = (idx: number) => {
    const next = { ...completedSteps, [idx]: !completedSteps[idx] };
    setCompletedSteps(next);
    if (selectedSchemeId) {
      try {
        localStorage.setItem(`sevasetu_guide_${selectedSchemeId}`, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleSaveProgress = async () => {
    if (!scheme) return;
    try {
      localStorage.setItem(`sevasetu_guide_${scheme.id}`, JSON.stringify(completedSteps));
    } catch {
      // ignore
    }

    if (!user) {
      setMsg(
        tr(
          language,
          "Step progress saved locally. Sign in to sync with your Application Tracker.",
          "ಹಂತದ ಪ್ರಗತಿ ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ. ಟ್ರ್ಯಾಕರ್‌ನೊಂದಿಗೆ ಸಿಂಕ್ ಮಾಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
          "चरण प्रगति स्थानीय रूप से सहेजी गई। ट्रैकर से सिंक करने के लिए लॉग इन करें।"
        )
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const derivedStatus =
        pct === 100
          ? "Ready to Apply"
          : pct > 0
          ? "Documents Pending"
          : "Not Started";
      await api.post("/api/progress", {
        scheme_id: scheme.id,
        status: derivedStatus,
        notes: `Guided checklist: ${completedCount}/${steps.length} steps completed.`,
      });
      setMsg(
        tr(
          language,
          `Progress saved (${completedCount}/${steps.length} steps) and synced with Application Tracking.`,
          `ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ (${completedCount}/${steps.length} ಹಂತಗಳು).`,
          `प्रगति सहेजी गई (${completedCount}/${steps.length} चरण) और ट्रैकर से सिंक हुई।`
        )
      );
    } catch {
      setError(tr(language, "Could not sync progress to server.", "ಪ್ರಗತಿ ಸಿಂಕ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.", "प्रगति सिंक नहीं हो सकी।"));
    } finally {
      setSaving(false);
    }
  };

  const loc = scheme
    ? localizeSchemeDisplay(scheme.id, language, scheme.name, scheme.benefits)
    : null;

  return (
    <AppShell>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="tech-label text-[#173F35]">
            {tr(language, "Step-by-Step Citizen Guide", "ಹಂತ-ಹಂತದ ನಾಗರಿಕ ಮಾರ್ಗದರ್ಶಿ", "चरण-दर-चरण नागरिक मार्गदर्शिका")}
          </span>
          <h1 className="font-display text-3xl font-semibold text-[#102D26] flex items-center gap-2.5">
            <Route className="h-7 w-7 text-[#173F35]" />
            {tr(language, "Guided Application Assistant", "ಮಾರ್ಗದರ್ಶಿತ ಅರ್ಜಿ ಸಹಾಯಕ", "निर्देशित आवेदन मार्गदर्शिका")}
          </h1>
          <p className="text-sm text-[#252C29]/75">
            {tr(
              language,
              "Follow verified submission steps, check required documents, and save your preparation progress before applying on the official portal.",
              "ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಹಂತ-ಹಂತದ ವಿಧಾನ ಮತ್ತು ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
              "आधिकारिक पोर्टल पर आवेदन करने से पहले सत्यापित चरण और आवश्यक दस्तावेज़ जांचें।"
            )}
          </p>
        </div>

        <div className="w-full sm:w-80">
          <label className="mb-1 block text-xs font-semibold text-[#102D26]">
            {tr(language, "Select Scheme Guide", "ಯೋಜನೆ ಆಯ್ಕೆಮಾಡಿ", "योजना चुनें")}
          </label>
          <Select
            value={selectedSchemeId}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedSchemeId(val);
              setSearchParams({ scheme: val }, { replace: true });
            }}
          >
            {schemes.map((s) => (
              <option key={s.id} value={s.id}>
                {localizeSchemeDisplay(s.id, language, s.name, s.benefits).name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {msg && <Alert variant="success">{msg}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {loading || !scheme || !loc ? (
        <Card>
          <CardContent className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Scheme Overview + Interactive Steps */}
          <div className="space-y-5 lg:col-span-8">
            <Card>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant={scheme.government_level === "Central" ? "info" : "teal"}>
                      {localizeLevel(scheme.government_level, language)}
                    </Badge>
                    <Badge variant="default">{localizeCategory(scheme.category, language)}</Badge>
                  </div>
                  {scheme.application_deadline && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {scheme.application_deadline}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#102D26]">{loc.name}</h2>
                  <p className="mt-0.5 text-xs font-medium text-[#252C29]/60">{scheme.department}</p>
                </div>

                <div className="rounded-xl border border-[#173F35]/15 bg-[#D9E9D9]/40 p-3.5 text-xs text-[#102D26]">
                  <span className="font-semibold">{tr(language, "Benefits", "ಪ್ರಯೋಜನಗಳು", "लाभ")}: </span>
                  {loc.benefits}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#102D26]">
                    <span>{tr(language, "Preparation Progress", "ಸಿದ್ಧತೆ ಪ್ರಗತಿ", "तैयारी प्रगति")}</span>
                    <span className="font-mono">{completedCount}/{steps.length} ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F6F2E9]">
                    <div
                      className="h-full rounded-full bg-[#173F35] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step-by-Step Procedure */}
            <Card>
              <CardHeader className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#102D26]">
                  {tr(language, "Step-by-Step Application Procedure", "ಹಂತ-ಹಂತದ ಅರ್ಜಿ ವಿಧಾನ", "चरण-दर-चरण आवेदन प्रक्रिया")}
                </h3>
                <span className="tech-label text-[#252C29]/55">
                  {tr(language, "Click steps to mark complete", "ಪೂರ್ಣಗೊಳಿಸಲು ಹಂತಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ", "पूर्ण करने के लिए चरणों पर क्लिक करें")}
                </span>
              </CardHeader>
              <CardContent className="space-y-3">
                {steps.map((stepText, idx) => {
                  const checked = !!completedSteps[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        checked
                          ? "border-[#173F35]/35 bg-[#D9E9D9]/40"
                          : "border-[#252C29]/12 bg-white hover:bg-[#F6F2E9]/60"
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {checked ? (
                          <CheckCircle2 className="h-5 w-5 text-[#173F35]" />
                        ) : (
                          <Circle className="h-5 w-5 text-[#252C29]/30" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D98252]">
                          STEP 0{idx + 1}
                        </div>
                        <p className={`text-sm leading-relaxed ${checked ? "text-[#102D26] font-medium" : "text-[#252C29]/85"}`}>
                          {stepText}
                        </p>
                      </div>
                    </button>
                  );
                })}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252C29]/10 pt-4">
                  <Button type="button" variant="outline" onClick={handleSaveProgress} disabled={saving}>
                    <Save className="h-4 w-4" />
                    {saving
                      ? tr(language, "Saving...", "ಉಳಿಸಲಾಗುತ್ತಿದೆ...", "सहेजा जा रहा है...")
                      : tr(language, "Save Progress", "ಪ್ರಗತಿ ಉಳಿಸಿ", "प्रगति सहेजें")}
                  </Button>

                  <div className="flex flex-wrap gap-2.5">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => navigate(`/tracker?scheme=${scheme.id}`)}
                    >
                      {tr(language, "Open in Tracker", "ಟ್ರ್ಯಾಕರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ", "ट्रैकर में खोलें")}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <a href={scheme.application_url} target="_blank" rel="noreferrer">
                      <Button>
                        {tr(language, "Continue Application on Portal", "ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಮುಂದುವರಿಸಿ", "पोर्टल पर आवेदन जारी रखें")}
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Required Documents + Official Instructions */}
          <div className="space-y-5 lg:col-span-4">
            <Card>
              <CardHeader className="flex items-center justify-between">
                <span className="font-display text-base font-semibold text-[#102D26] flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#173F35]" />
                  {tr(language, "Required Documents", "ಅಗತ್ಯ ದಾಖಲೆಗಳು", "आवश्यक दस्तावेज़")}
                </span>
                <Link to={`/documents?scheme=${scheme.id}`} className="text-xs font-semibold text-[#173F35] hover:underline">
                  {tr(language, "Verify OCR", "OCR ಪರಿಶೀಲಿಸಿ", "OCR जांचें")}
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {scheme.required_documents.map((doc, i) => (
                  <div key={i} className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/55 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#102D26]">{doc.document_name}</span>
                      <Badge variant={doc.mandatory ? "warning" : "default"}>
                        {doc.mandatory ? "Required" : "Optional"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[#252C29]/70">{doc.description}</p>
                    {doc.obtain_from && (
                      <p className="mt-1 text-[11px] font-medium text-[#173F35]">
                        {tr(language, "Obtain from", "ಪಡೆಯುವ ಸ್ಥಳ", "कहां से प्राप्त करें")}: {doc.obtain_from}
                      </p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-[#102D26] text-white border-[#173F35]">
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-[#E8B95B] font-mono text-[11px] uppercase tracking-wider">
                  <Info className="h-4 w-4" />
                  {tr(language, "Official Portal Instructions", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಸೂಚನೆಗಳು", "आधिकारिक पोर्टल निर्देश")}
                </div>
                <p className="text-xs leading-relaxed text-[#D9E9D9]/85">
                  {tr(
                    language,
                    "Always verify you are on the official .gov.in or .nic.in domain before entering personal information. Keep your acknowledgement slip for tracking.",
                    "ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸುವ ಮೊದಲು ನೀವು ಅಧಿಕೃತ .gov.in ಅಥವಾ .nic.in ಪೋರ್ಟಲ್‌ನಲ್ಲಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
                    "व्यक्तिगत जानकारी दर्ज करने से पहले सुनिश्चित करें कि आप आधिकारिक .gov.in या .nic.in वेबसाइट पर हैं।"
                  )}
                </p>
                <a
                  href={scheme.application_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8B95B] hover:underline break-all"
                >
                  {scheme.application_url}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
};
