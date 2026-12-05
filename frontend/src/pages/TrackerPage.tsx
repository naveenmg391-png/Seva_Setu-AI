import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileWarning,
  Plus,
  Route,
  Save,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { api } from "../api/client";
import { AppShell } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardContent, CardHeader, Input, Select } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { localizeCategory, localizeSchemeDisplay } from "../i18n/schemeTranslations";
import { tr } from "../i18n/translations";
import { ProgressItem, ProgressStatus, SchemeSummary, SupportedLanguage } from "../types";

const STATUS_OPTIONS: ProgressStatus[] = [
  "Not Started",
  "Documents Pending",
  "Ready to Apply",
  "Application Submitted (citizen-confirmed)",
  "Under Review (citizen-confirmed)",
  "Approved (citizen-confirmed)",
  "Rejected (citizen-confirmed)",
];

const STATUS_LABELS: Record<ProgressStatus, Record<SupportedLanguage, string>> = {
  "Not Started": { en: "Not Started", kn: "ಪ್ರಾರಂಭಿಸಿಲ್ಲ", hi: "शुरू नहीं हुआ" },
  "Documents Pending": { en: "Documents Pending", kn: "ದಾಖಲೆಗಳು ಬಾಕಿ ಇವೆ", hi: "दस्तावेज़ लंबित" },
  "Ready to Apply": { en: "Ready to Apply", kn: "ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಸಿದ್ಧ", hi: "आवेदन के लिए तैयार" },
  "Application Submitted (citizen-confirmed)": {
    en: "Application Submitted (citizen-confirmed)",
    kn: "ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ (ನಾಗರಿಕ ದೃಢೀಕೃತ)",
    hi: "आवेदन जमा किया गया (नागरिक द्वारा पुष्ट)",
  },
  "Under Review (citizen-confirmed)": {
    en: "Under Review (citizen-confirmed)",
    kn: "ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ (ನಾಗರಿಕ ದೃಢೀಕೃತ)",
    hi: "समीक्षाधीन (नागरिक द्वारा पुष्ट)",
  },
  "Approved (citizen-confirmed)": {
    en: "Approved (citizen-confirmed)",
    kn: "ಅನುಮೋದಿಸಲಾಗಿದೆ (ನಾಗರಿಕ ದೃಢೀಕೃತ)",
    hi: "स्वीकृत (नागरिक द्वारा पुष्ट)",
  },
  "Rejected (citizen-confirmed)": {
    en: "Rejected (citizen-confirmed)",
    kn: "ತಿರಸ್ಕರಿಸಲಾಗಿದೆ (ನಾಗರಿಕ ದೃಢೀಕೃತ)",
    hi: "अस्वीकृत (नागरिक द्वारा पुष्ट)",
  },
};

const TIMELINE_MILESTONES = [
  { key: "start", label: "Started" },
  { key: "docs", label: "Documents" },
  { key: "ready", label: "Ready" },
  { key: "submitted", label: "Submitted" },
  { key: "outcome", label: "Outcome" },
];

function getMilestoneIndex(status: ProgressStatus): number {
  switch (status) {
    case "Not Started":
      return 0;
    case "Documents Pending":
      return 1;
    case "Ready to Apply":
      return 2;
    case "Application Submitted (citizen-confirmed)":
    case "Under Review (citizen-confirmed)":
      return 3;
    case "Approved (citizen-confirmed)":
    case "Rejected (citizen-confirmed)":
      return 4;
    default:
      return 0;
  }
}

const CHART_COLORS = ["#173F35", "#D98252", "#E8B95B", "#4B7B6B", "#102D26", "#B91C1C", "#78716C"];

export const TrackerPage: React.FC = () => {
  const { user, language } = useAuth();
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState<ProgressItem[]>([]);
  const [schemes, setSchemes] = useState<SchemeSummary[]>([]);
  const [newSchemeId, setNewSchemeId] = useState("");
  const [newStatus, setNewStatus] = useState<ProgressStatus>("Not Started");
  const [newNotes, setNewNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const loadData = async () => {
    if (!user) return;
    const [pRes, sRes] = await Promise.all([
      api.get<ProgressItem[]>("/api/progress"),
      api.get<SchemeSummary[]>("/api/schemes"),
    ]);
    setItems(pRes.data);
    setSchemes(sRes.data);
    const paramScheme = searchParams.get("scheme");
    if (paramScheme && sRes.data.some((s) => s.id === paramScheme)) {
      setNewSchemeId(paramScheme);
    } else if (!newSchemeId && sRes.data.length > 0) {
      setNewSchemeId(sRes.data[0].id);
    }
  };

  useEffect(() => {
    loadData().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchemeId) return;
    setError(null);
    setSavedMsg(null);
    try {
      await api.post("/api/progress", {
        scheme_id: newSchemeId,
        status: newStatus,
        notes: newNotes || null,
      });
      setNewNotes("");
      setSavedMsg(tr(language, "Application tracking record saved.", "ಅರ್ಜಿ ಪ್ರಗತಿ ದಾಖಲೆಯನ್ನು ಉಳಿಸಲಾಗಿದೆ.", "आवेदन प्रगति रिकॉर्ड सहेजा गया।"));
      await loadData();
    } catch {
      setError(tr(language, "Failed to save progress record.", "ಪ್ರಗತಿ ದಾಖಲೆಯನ್ನು ಉಳಿಸಲು ವಿಫಲವಾಗಿದೆ.", "प्रगति रिकॉर्ड सहेजने में विफल।"));
    }
  };

  const handleUpdate = async (id: string, statusVal: ProgressStatus, notesVal: string) => {
    setError(null);
    setSavedMsg(null);
    try {
      await api.put(`/api/progress/${id}`, {
        status: statusVal,
        notes: notesVal,
      });
      setSavedMsg(tr(language, "Progress updated.", "ಪ್ರಗತಿಯನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.", "प्रगति अपडेट की गई।"));
      await loadData();
    } catch {
      setError(tr(language, "Could not update progress status.", "ಪ್ರಗತಿ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.", "प्रगति स्थिति अपडेट नहीं की जा सकी।"));
    }
  };

  if (!user) {
    return (
      <AppShell>
        <Card>
          <CardContent className="py-14 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#102D26] text-[#E8B95B]">
              <ClipboardList className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#102D26]">
              {tr(language, "Sign In to Track Your Applications", "ನಿಮ್ಮ ಅರ್ಜಿಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ", "अपने आवेदन ट्रैक करने के लिए लॉग इन करें")}
            </h1>
            <p className="text-sm text-[#252C29]/75 max-w-md mx-auto">
              {tr(
                language,
                "Maintain your personal citizen-confirmed application timeline, pending steps, and document checks across Central & State schemes.",
                "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಯೋಜನೆಗಳಲ್ಲಿ ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಅರ್ಜಿ ಸ್ಥಿತಿಗಳನ್ನು ನಿರ್ವಹಿಸಿ.",
                "केंद्र व राज्य योजनाओं में अपने व्यक्तिगत आवेदन की स्थिति ट्रैक करें।"
              )}
            </p>
            <Link to="/auth">
              <Button>{tr(language, "Sign In / Register", "ಸೈನ್ ಇನ್ / ನೋಂದಣಿ", "लॉग इन / पंजीकरण")}</Button>
            </Link>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const statusDistribution = STATUS_OPTIONS.map((st) => ({
    name: STATUS_LABELS[st][language],
    value: items.filter((i) => i.status === st).length,
  })).filter((d) => d.value > 0);

  return (
    <AppShell>
      <div className="space-y-1">
        <span className="tech-label text-[#173F35]">
          {tr(language, "Citizen-Confirmed Progress", "ನಾಗರಿಕ ದೃಢೀಕೃತ ಪ್ರಗತಿ", "नागरिक-पुष्ट प्रगति")}
        </span>
        <h1 className="font-display text-3xl font-semibold text-[#102D26] flex items-center gap-2.5">
          <ClipboardList className="h-7 w-7 text-[#173F35]" />
          {tr(language, "Application Tracking Dashboard", "ಅರ್ಜಿ ಟ್ರ್ಯಾಕಿಂಗ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", "आवेदन ट्रैकिंग डैशबोर्ड")}
        </h1>
        <p className="text-sm text-[#252C29]/75">
          {tr(
            language,
            "Track milestones, pending documents, and citizen-confirmed submissions across all your schemes.",
            "ದಾಖಲೆ ಸಿದ್ಧತೆಯಿಂದ ಅರ್ಜಿ ಸಲ್ಲಿಕೆ ಮತ್ತು ಫಲಿತಾಂಶದವರೆಗೆ ನಿಮ್ಮ ಅರ್ಜಿಯ ಹಂತಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.",
            "दस्तावेज़ तैयारी से आवेदन जमा करने और परिणाम तक अपनी यात्रा ट्रैक करें।"
          )}
        </p>
      </div>

      <Alert variant="info" title={tr(language, "Transparency Notice", "ಪಾರದರ್ಶಕತೆ ಸೂಚನೆ", "पारदर्शिता सूचना")}>
        <span className="text-xs">
          {tr(
            language,
            "SevaSetu AI never fabricates live government approval statuses. Tracking entries reflect your citizen-confirmed milestones.",
            "ಸೇವಾ ಸೇತು AI ನಕಲಿ ಸರ್ಕಾರಿ ಅರ್ಜಿ ಸ್ಥಿತಿಗಳನ್ನು ಸೃಷ್ಟಿಸುವುದಿಲ್ಲ. ಇಲ್ಲಿನ ಸ್ಥಿತಿಗಳು ನಾಗರಿಕರೇ ದೃಢೀಕರಿಸಿದ ವೈಯಕ್ತಿಕ ದಾಖಲೆಗಳಾಗಿವೆ.",
            "सेवा सेतु AI कभी भी नकली सरकारी आवेदन स्थिति नहीं बनाता। ये स्थितियाँ नागरिक द्वारा स्वयं दर्ज की गई हैं।"
          )}
        </span>
      </Alert>

      {error && <Alert variant="danger">{error}</Alert>}
      {savedMsg && <Alert variant="success">{savedMsg}</Alert>}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="font-display text-base font-semibold text-[#102D26]">
            {tr(language, "Add or Update Tracked Application", "ಟ್ರ್ಯಾಕ್ ಮಾಡಿದ ಯೋಜನೆಯನ್ನು ಸೇರಿಸಿ / ನವೀಕರಿಸಿ", "ट्रैक किया गया आवेदन जोड़ें या अपडेट करें")}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Scheme", "ಯೋಜನೆ", "योजना")}
                </label>
                <Select value={newSchemeId} onChange={(e) => setNewSchemeId(e.target.value)}>
                  {schemes.map((s) => (
                    <option key={s.id} value={s.id}>
                      {localizeSchemeDisplay(s.id, language, s.name, s.benefits).name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Current Status", "ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ", "वर्तमान स्थिति")}
                </label>
                <Select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ProgressStatus)}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st][language]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Citizen Notes / Reference No.", "ನಾಗರಿಕ ಟಿಪ್ಪಣಿ / ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ", "नागरिक टिप्पणी / संदर्भ संख्या")}
                </label>
                <Input
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder={tr(language, "e.g., Submitted on scholarships.gov.in (Ref #KA2026...)", "ಉದಾ: scholarships.gov.in ನಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ", "उदा: scholarships.gov.in पर आवेदन किया")}
                />
              </div>
              <Button type="submit">
                <Plus className="h-4 w-4" />
                {tr(language, "Save Progress Entry", "ಪ್ರಗತಿ ದಾಖಲಿಸಿ", "प्रगति सहेजें")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="font-display text-base font-semibold text-[#102D26]">
            {tr(language, "Application Status Breakdown", "ಸ್ಥಿತಿ ವಿಂಗಡಣೆ", "स्थिति विवरण")}
          </CardHeader>
          <CardContent className="h-60">
            {statusDistribution.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[#252C29]/60">
                {tr(language, "Add an application on the left to visualize status breakdown.", "ನಿಮ್ಮ ಪ್ರಗತಿಯನ್ನು ನೋಡಲು ಎಡಭಾಗದಲ್ಲಿ ಯೋಜನೆಯನ್ನು ಸೇರಿಸಿ.", "प्रगति देखने के लिए बाईं ओर कोई आवेदन जोड़ें।")}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {statusDistribution.map((_, index) => (
                      <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Application Cards with Timeline */}
      <div className="space-y-4">
        {items.map((item) => (
          <TrackerRow key={item.id} item={item} language={language} onSave={handleUpdate} />
        ))}
      </div>
    </AppShell>
  );
};

const TrackerRow: React.FC<{
  item: ProgressItem;
  language: SupportedLanguage;
  onSave: (id: string, status: ProgressStatus, notes: string) => Promise<void>;
}> = ({ item, language, onSave }) => {
  const [statusVal, setStatusVal] = useState<ProgressStatus>(item.status);
  const [notesVal, setNotesVal] = useState(item.notes || "");
  const loc = localizeSchemeDisplay(item.scheme_id, language, item.scheme_name, "");

  const milestoneIdx = getMilestoneIndex(item.status);
  const isRejected = item.status === "Rejected (citizen-confirmed)";
  const isApproved = item.status === "Approved (citizen-confirmed)";
  const hasPendingDocs = item.status === "Documents Pending" || item.status === "Not Started";

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/schemes/${item.scheme_id}`} className="font-display text-lg font-semibold text-[#102D26] hover:underline">
                {loc.name}
              </Link>
              <Badge variant="default">{localizeCategory(item.category, language)}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#252C29]/60">
              <span>
                {tr(language, "Last Updated:", "ಕೊನೆಯ ನವೀಕರಣ:", "अंतिम अपडेट:")}{" "}
                {new Date(item.updated_at).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                isApproved
                  ? "success"
                  : isRejected
                  ? "danger"
                  : hasPendingDocs
                  ? "warning"
                  : "info"
              }
            >
              {STATUS_LABELS[item.status]?.[language] || item.status}
            </Badge>
            <Link to={`/guide?scheme=${item.scheme_id}`}>
              <Button size="sm" variant="secondary">
                <Route className="h-3.5 w-3.5" />
                {tr(language, "Continue Application", "ಅರ್ಜಿ ಮುಂದುವರಿಸಿ", "आवेदन जारी रखें")}
              </Button>
            </Link>
            <a href={item.application_url} target="_blank" rel="noreferrer">
              <Button size="sm" variant="outline">
                {tr(language, "Official Portal", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್", "आधिकारिक पोर्टल")}
                <ExternalLink className="h-3 w-3" />
              </Button>
            </a>
          </div>
        </div>

        {/* Visual Progress Timeline */}
        <div className="rounded-2xl border border-[#252C29]/10 bg-[#F6F2E9]/60 p-4">
          <div className="grid grid-cols-5 gap-2">
            {TIMELINE_MILESTONES.map((m, idx) => {
              const completed = idx <= milestoneIdx;
              return (
                <div key={m.key} className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    {completed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#173F35]" />
                    ) : (
                      <Clock className="h-4 w-4 shrink-0 text-[#252C29]/30" />
                    )}
                    <span
                      className={`text-[11px] font-semibold truncate ${
                        completed ? "text-[#102D26]" : "text-[#252C29]/45"
                      }`}
                    >
                      {m.label}
                    </span>
                  </div>
                  <div
                    className={`h-1.5 w-full rounded-full ${
                      completed ? "bg-[#173F35]" : "bg-[#252C29]/10"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {hasPendingDocs && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#252C29]/10 pt-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#B45309]">
                <FileWarning className="h-3.5 w-3.5" />
                {tr(
                  language,
                  "Pending step: Verify required documents before final portal submission.",
                  "ಬಾಕಿ ಹಂತ: ಅಂತಿಮ ಅರ್ಜಿ ಸಲ್ಲಿಕೆಗೆ ಮೊದಲು ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
                  "लंबित चरण: पोर्टल पर जमा करने से पहले आवश्यक दस्तावेज़ सत्यापित करें।"
                )}
              </span>
              <Link to={`/documents?scheme=${item.scheme_id}`} className="font-semibold text-[#173F35] hover:underline">
                {tr(language, "Check Documents →", "ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ →", "दस्तावेज़ जांचें →")}
              </Link>
            </div>
          )}
        </div>

        {/* Inline Update Controls */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Select
            value={statusVal}
            onChange={(e) => setStatusVal(e.target.value as ProgressStatus)}
            className="w-full sm:w-64"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st][language]}
              </option>
            ))}
          </Select>
          <Input
            value={notesVal}
            onChange={(e) => setNotesVal(e.target.value)}
            placeholder={tr(language, "Notes or submission date...", "ಟಿಪ್ಪಣಿ...", "टिप्पणी...")}
            className="w-full sm:flex-1"
          />
          <Button size="sm" onClick={() => onSave(item.id, statusVal, notesVal)}>
            <Save className="h-3.5 w-3.5" />
            {tr(language, "Update", "ನವೀಕರಿಸಿ", "अपडेट करें")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
