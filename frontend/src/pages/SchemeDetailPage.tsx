import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookmarkPlus,
  CheckCircle2,
  ClipboardPlus,
  ExternalLink,
  FileText,
  Route,
  Scale,
} from "lucide-react";
import { api } from "../api/client";
import { AppShell } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardContent, CardHeader, Skeleton } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { localizeCategory, localizeLevel, localizeSchemeDisplay } from "../i18n/schemeTranslations";
import { tr } from "../i18n/translations";
import { SchemeDetail } from "../types";
import { getSchemeImage } from "../utils/schemeImages";

export const SchemeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, language } = useAuth();
  const navigate = useNavigate();

  const [scheme, setScheme] = useState<SchemeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api
      .get<SchemeDetail>(`/api/schemes/${id}`)
      .then((res) => setScheme(res.data))
      .catch(() =>
        setError(tr(language, "Scheme record could not be found.", "ಯೋಜನೆ ದಾಖಲೆ ಕಂಡುಬಂದಿಲ್ಲ.", "योजना रिकॉर्ड नहीं मिला।"))
      )
      .finally(() => setLoading(false));
  }, [id, language]);

  const handleSaveScheme = async () => {
    if (!user || !scheme) {
      navigate("/auth");
      return;
    }
    try {
      await api.post("/api/recommendations/save", {
        scheme_id: scheme.id,
        eligibility_status: "UNKNOWN",
        explanation: `Saved by citizen from Scheme Details (${scheme.name}).`,
        is_saved: true,
      });
      setActionMsg(
        tr(
          language,
          "Scheme saved to your Citizen Dashboard.",
          "ಯೋಜನೆಯನ್ನು ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಉಳಿಸಲಾಗಿದೆ.",
          "योजना आपके डैशबोर्ड में सहेजी गई।"
        )
      );
    } catch {
      setError(tr(language, "Could not save scheme.", "ಯೋಜನೆಯನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.", "योजना सहेजी नहीं जा सकी।"));
    }
  };

  const handleStartTracking = async () => {
    if (!user || !scheme) {
      navigate("/auth");
      return;
    }
    try {
      await api.post("/api/progress", {
        scheme_id: scheme.id,
        status: "Not Started",
        notes: "Added from Scheme Details page.",
      });
      setActionMsg(
        tr(
          language,
          "Added to Application Progress Tracker.",
          "ಅರ್ಜಿ ಪ್ರಗತಿ ಟ್ರ್ಯಾಕರ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ.",
          "आवेदन प्रगति ट्रैकर में जोड़ा गया।"
        )
      );
    } catch {
      setError(tr(language, "Could not add scheme to tracker.", "ಟ್ರ್ಯಾಕರ್‌ಗೆ ಸೇರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.", "ट्रैकर में नहीं जोड़ा जा सका।"));
    }
  };

  if (loading) {
    return (
      <AppShell>
        <Card>
          <CardContent className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  if (!scheme) {
    return (
      <AppShell>
        <Alert variant="danger">{error || tr(language, "Scheme not found.", "ಯೋಜನೆ ಕಂಡುಬಂದಿಲ್ಲ.", "योजना नहीं मिली।")}</Alert>
      </AppShell>
    );
  }

  const loc = localizeSchemeDisplay(scheme.id, language, scheme.name, scheme.benefits);
  const visual = getSchemeImage(scheme.category, scheme.name);

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/schemes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#252C29]/75 hover:text-[#102D26]">
          <ArrowLeft className="h-4 w-4" />
          {tr(language, "Back to Scheme Discovery", "ಯೋಜನೆ ಅನ್ವೇಷಕಕ್ಕೆ ಹಿಂತಿರುಗಿ", "योजना खोज पर लौटें")}
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleSaveScheme}>
            <BookmarkPlus className="h-4 w-4" />
            {tr(language, "Save Scheme", "ಯೋಜನೆ ಉಳಿಸಿ", "योजना सहेजें")}
          </Button>
          <Button variant="secondary" size="sm" onClick={handleStartTracking}>
            <ClipboardPlus className="h-4 w-4" />
            {tr(language, "Track Progress", "ಪ್ರಗತಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ", "प्रगति ट्रैक करें")}
          </Button>
        </div>
      </div>

      {actionMsg && <Alert variant="success">{actionMsg}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Card className="overflow-hidden">
        <div className="relative h-48 sm:h-56 w-full overflow-hidden border-b border-[#252C29]/10 bg-[#F6F2E9]">
          <img src={visual.src} alt={visual.alt} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102D26]/65 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-6 flex flex-wrap items-center gap-2">
            <Badge variant={scheme.government_level === "Central" ? "info" : "teal"}>
              {localizeLevel(scheme.government_level, language)}
            </Badge>
            <Badge variant="default" className="bg-white/95">
              {localizeCategory(scheme.category, language)}
            </Badge>
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" />
              {tr(language, "Verified", "ಪರಿಶೀಲಿತ", "सत्यापित")} {scheme.last_verified_at}
            </Badge>
          </div>
        </div>
        <CardContent className="space-y-5 p-7">

          <div>
            <h1 className="font-display text-2xl font-semibold text-[#102D26] sm:text-3xl">{loc.name}</h1>
            <p className="mt-1 text-sm font-medium text-[#252C29]/65">{scheme.department}</p>
          </div>

          <p className="text-sm text-[#252C29]/85 leading-relaxed">{scheme.description}</p>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 pt-1">
            <div className="rounded-xl bg-[#F6F2E9]/80 p-3.5 text-xs">
              <div className="tech-label text-[#252C29]/55">{tr(language, "Applicable States", "ಅನ್ವಯಿಸುವ ರಾಜ್ಯಗಳು", "लागू राज्य")}</div>
              <div className="mt-1 font-semibold text-[#102D26]">{scheme.state_applicability.join(", ")}</div>
            </div>
            <div className="rounded-xl bg-[#F6F2E9]/80 p-3.5 text-xs">
              <div className="tech-label text-[#252C29]/55">{tr(language, "Income Criteria", "ಆದಾಯ ಮಿತಿ", "आय मानदंड")}</div>
              <div className="mt-1 text-[#252C29]">{scheme.income_summary || tr(language, "See official rules", "ಅಧಿಕೃತ ನಿಯಮ ನೋಡಿ", "आधिकारिक नियम देखें")}</div>
            </div>
            <div className="rounded-xl bg-[#F6F2E9]/80 p-3.5 text-xs">
              <div className="tech-label text-[#252C29]/55">{tr(language, "Age Criteria", "ವಯಸ್ಸಿನ ಮಿತಿ", "आयु मानदंड")}</div>
              <div className="mt-1 text-[#252C29]">{scheme.age_summary || tr(language, "See official rules", "ಅಧಿಕೃತ ನಿಯಮ ನೋಡಿ", "आधिकारिक नियम देखें")}</div>
            </div>
            <div className="rounded-xl bg-[#F6F2E9]/80 p-3.5 text-xs">
              <div className="tech-label text-[#252C29]/55">{tr(language, "Application Window", "ಅರ್ಜಿ ಅವಧಿ", "आवेदन अवधि")}</div>
              <div className="mt-1 text-[#252C29]">{scheme.application_deadline || tr(language, "Verify on portal", "ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ", "पोर्टल पर जांचें")}</div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#173F35]/15 bg-[#D9E9D9]/45 p-4 text-sm text-[#102D26]">
            <span className="font-semibold">{tr(language, "Benefits", "ಪ್ರಯೋಜನಗಳು", "लाभ")}: </span>
            {loc.benefits}
          </div>

          {scheme.application_process && (
            <div className="rounded-2xl border border-[#252C29]/10 bg-[#F6F2E9]/50 p-4 text-sm text-[#252C29]/85">
              <div className="mb-1 font-display font-semibold text-[#102D26]">
                {tr(language, "Application Process", "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ", "आवेदन प्रक्रिया")}
              </div>
              {scheme.application_process}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={`/guide?scheme=${scheme.id}`}>
              <Button>
                <Route className="h-4 w-4" />
                {tr(language, "Open Guided Application", "ಮಾರ್ಗದರ್ಶಿತ ಅರ್ಜಿ ತೆರೆಯಿರಿ", "आवेदन मार्गदर्शिका खोलें")}
              </Button>
            </Link>
            <Link to={`/eligibility?scheme=${scheme.id}`}>
              <Button variant="secondary">
                <Scale className="h-4 w-4" />
                {tr(language, "Check Eligibility", "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", "पात्रता जांचें")}
              </Button>
            </Link>
            <a href={scheme.application_url} target="_blank" rel="noreferrer">
              <Button variant="outline">
                {tr(language, "Official Portal", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್", "आधिकारिक पोर्टल")} <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
            <a href={scheme.source_url} target="_blank" rel="noreferrer">
              <Button variant="ghost">
                {tr(language, "Official Source", "ಅಧಿಕೃತ ಮೂಲ", "आधिकारिक स्रोत")} <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </a>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="font-display text-base font-semibold text-[#102D26] flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#173F35]" />
            {tr(language, "Published Eligibility Conditions", "ಪ್ರಕಟಿತ ಅರ್ಹತಾ ಷರತ್ತುಗಳು", "प्रकाशित पात्रता शर्तें")}
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {scheme.rules.map((r, i) => (
              <div key={i} className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/55 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#173F35]">
                    {r.field_name} {r.operator} {JSON.stringify(r.expected_value)}
                  </span>
                  <Badge variant={r.is_mandatory ? "info" : "default"}>
                    {r.is_mandatory
                      ? tr(language, "Mandatory", "ಕಡ್ಡಾಯ", "अनिवार्य")
                      : tr(language, "Advisory", "ಸಲಹಾತ್ಮಕ", "सलाहकारी")}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[#252C29]/75">{r.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="font-display text-base font-semibold text-[#102D26] flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#173F35]" />
            {tr(language, "Required Documents Checklist", "ಅಗತ್ಯ ದಾಖಲೆಗಳ ಪಟ್ಟಿ", "आवश्यक दस्तावेज़ सूची")}
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {scheme.required_documents.map((d, i) => (
              <div key={i} className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/55 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#102D26]">{d.document_name}</span>
                  <Badge variant={d.mandatory ? "warning" : "default"}>
                    {d.mandatory
                      ? tr(language, "Required", "ಅಗತ್ಯ", "आवश्यक")
                      : tr(language, "If Applicable", "ಅನ್ವಯಿಸಿದರೆ", "यदि लागू हो")}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[#252C29]/75">{d.description}</p>
                {d.obtain_from && (
                  <p className="mt-1 text-[11px] font-medium text-[#173F35]">
                    {tr(language, "Obtain from", "ಪಡೆಯುವ ಸ್ಥಳ", "कहां से प्राप्त करें")}: {d.obtain_from}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};
