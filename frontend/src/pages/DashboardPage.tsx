import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  BookmarkCheck,
  Bot,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  Route,
  Scale,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../api/client";
import { AgentActivityPanel } from "../components/ai/AgentActivityPanel";
import { AppShell } from "../components/layout/AppShell";
import { NotificationCenter } from "../components/notifications/NotificationCenter";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Skeleton,
} from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { localizeSchemeDisplay } from "../i18n/schemeTranslations";
import { t, tr } from "../i18n/translations";
import { getSchemeImage } from "../utils/schemeImages";

interface DashboardData {
  user: { id: string; name: string; email: string; preferred_language: string };
  profile: Record<string, any>;
  recommended_schemes: Array<Record<string, any>>;
  saved_schemes: Array<Record<string, any>>;
  document_checklist: Array<Record<string, any>>;
  uploaded_documents_count: number;
  progress_items: Array<Record<string, any>>;
  upcoming_deadlines: Array<Record<string, any>>;
  recent_activity: Array<Record<string, any>>;
}

const CHART_BAR_COLORS = ["#173F35", "#E8B95B", "#D98252", "#4B7B6B"];

export const DashboardPage: React.FC = () => {
  const { user, language } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quickPrompt, setQuickPrompt] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .get<DashboardData>("/api/dashboard")
      .then((res) => setData(res.data))
      .catch(() =>
        setError(
          tr(
            language,
            "Unable to load dashboard summary.",
            "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಸಾರಾಂಶವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
            "डैशबोर्ड सारांश लोड करने में असमर्थ।"
          )
        )
      )
      .finally(() => setLoading(false));
  }, [user, language]);

  useEffect(() => {
    if (!loading && location.hash === "#notifications") {
      document.getElementById("notifications")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [loading, location.hash]);

  if (!user) {
    return (
      <AppShell>
        <Card>
          <CardContent className="space-y-4 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#102D26] text-[#E8B95B]">
              <Bot className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#102D26]">
              {tr(
                language,
                "Sign In for Your Personalized Citizen Dashboard",
                "ವೈಯಕ್ತಿಕ ನಾಗರಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ",
                "व्यक्तिगत नागरिक डैशबोर्ड के लिए लॉग इन करें"
              )}
            </h1>
            <p className="mx-auto max-w-lg text-sm text-[#252C29]/75">
              {tr(
                language,
                "Save scheme recommendations, verify documents with OCR, track application milestones, or run a guided eligibility check right away.",
                "ಶಿಫಾರಸುಗಳನ್ನು ಉಳಿಸಲು, ಅರ್ಜಿ ಪ್ರಗತಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲು ಖಾತೆ ತೆರೆಯಿರಿ.",
                "अनुशंसाएँ सहेजने, आवेदन ट्रैक करने और दस्तावेज़ विश्लेषण के लिए लॉग इन करें।"
              )}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link to="/auth">
                <Button>{tr(language, "Sign In / Register", "ಸೈನ್ ಇನ್ / ನೋಂದಣಿ", "लॉग इन / पंजीकरण")}</Button>
              </Link>
              <Link to="/eligibility">
                <Button variant="outline">
                  <Scale className="h-4 w-4 text-[#173F35]" />
                  {t(language, "navEligibility")}
                </Button>
              </Link>
              <Link to="/assistant">
                <Button variant="secondary">{t(language, "navAssistant")}</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const profileFields = ["age", "state", "district", "occupation", "education", "annual_income"];
  const filledCount = data
    ? profileFields.filter(
        (f) => data.profile?.[f] !== null && data.profile?.[f] !== undefined && data.profile?.[f] !== ""
      ).length
    : 0;
  const profilePct = Math.round((filledCount / profileFields.length) * 100);

  const eligibilityCounts = { PASS: 0, UNKNOWN: 0, FAIL: 0 };
  (data?.recommended_schemes || []).forEach((s) => {
    const st = s.eligibility_status as keyof typeof eligibilityCounts;
    if (st in eligibilityCounts) eligibilityCounts[st] += 1;
  });

  const chartData = [
    { name: tr(language, "Eligible", "ಅರ್ಹ", "पात्र"), count: eligibilityCounts.PASS },
    { name: tr(language, "Verify Info", "ಪರಿಶೀಲಿಸಿ", "जांचें"), count: eligibilityCounts.UNKNOWN },
    { name: tr(language, "Tracked", "ಟ್ರ್ಯಾಕ್", "ट्रैक"), count: data?.progress_items.length || 0 },
    { name: tr(language, "Docs OCR", "ದಾಖಲೆಗಳು", "दस्तावेज़"), count: data?.uploaded_documents_count || 0 },
  ];

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    navigate(`/assistant?q=${encodeURIComponent(quickPrompt.trim())}`);
  };

  const journeySteps = [
    { label: tr(language, "Discover", "ಅನ್ವೇಷಿಸಿ", "खोजें"), to: "/schemes", done: (data?.recommended_schemes.length || 0) > 0 },
    { label: tr(language, "Eligibility", "ಅರ್ಹತೆ", "पात्रता"), to: "/eligibility", done: profilePct >= 50 },
    { label: tr(language, "Documents", "ದಾಖಲೆಗಳು", "दस्तावेज़"), to: "/documents", done: (data?.uploaded_documents_count || 0) > 0 },
    { label: tr(language, "Apply", "ಅರ್ಜಿ", "आवेदन"), to: "/guide", done: (data?.progress_items.length || 0) > 0 },
    { label: tr(language, "Track", "ಟ್ರ್ಯಾಕ್", "ट्रैक"), to: "/tracker", done: (data?.progress_items.length || 0) > 0 },
    { label: tr(language, "Notify", "ಅಧಿಸೂಚನೆ", "सूचना"), to: "/notifications", done: true },
  ];

  return (
    <AppShell>
      {/* Welcome Banner + AI Assistant Shortcut */}
      <div className="rounded-3xl bg-[#102D26] p-6 text-white shadow-sm sm:p-8 border border-[#173F35]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#E8B95B]">
              {tr(language, "Citizen Service Overview", "ನಾಗರಿಕ ಸೇವಾ ಅವಲೋಕನ", "नागरिक सेवा सारांश")}
            </span>
            <h1 className="font-display text-2xl font-semibold sm:text-3xl text-white">
              {tr(language, "Welcome back,", "ಮತ್ತೆ ಸ್ವಾಗತ,", "वापसी पर स्वागत है,")} {data?.user.name || user.name}
            </h1>
            <p className="max-w-2xl text-sm text-[#D9E9D9]/85">
              {tr(
                language,
                "Review your preliminary eligibility, track active applications, verify document readiness, and collaborate with your AI Civic Assistant.",
                "ನಿಮ್ಮ ಪ್ರಾಥಮಿಕ ಅರ್ಹತೆ, ಸಕ್ರಿಯ ಅರ್ಜಿಗಳು, ದಾಖಲೆ ಸಿದ್ಧತೆ ಮತ್ತು AI ಸಹಾಯಕವನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ನಿರ್ವಹಿಸಿ.",
                "अपनी प्रारंभिक पात्रता, सक्रिय आवेदन, दस्तावेज़ तैयारी और AI सहायक को एक ही स्थान पर देखें।"
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/eligibility">
              <Button variant="accent">
                <Scale className="h-4 w-4" />
                {tr(language, "Check Eligibility", "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", "पात्रता जांचें")}
              </Button>
            </Link>
            <Link to="/assistant">
              <Button variant="secondary">
                <Bot className="h-4 w-4" />
                {t(language, "navAssistant")}
              </Button>
            </Link>
          </div>
        </div>

        {/* AI Assistant Shortcut Bar */}
        <form onSubmit={handleQuickAsk} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
            placeholder={t(language, "askPlaceholder")}
            className="flex-1 rounded-[12px] border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-[#D9E9D9]/65 focus:border-[#E8B95B] focus:outline-none"
          />
          <Button type="submit" variant="accent" size="lg">
            <Sparkles className="h-4 w-4" />
            {t(language, "send")}
          </Button>
        </form>

        {/* Citizen Journey Strip */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-6 border-t border-white/10 pt-4">
          {journeySteps.map((js, idx) => (
            <Link
              key={js.label}
              to={js.to}
              className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs transition-colors hover:bg-white/10"
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                  js.done ? "bg-[#E8B95B] text-[#102D26]" : "bg-white/15 text-[#D9E9D9]"
                }`}
              >
                {idx + 1}
              </span>
              <span className="truncate font-medium text-[#D9E9D9]">{js.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent>
                <Skeleton className="h-36 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {/* Row 1: Citizen Profile Summary + Potential Eligibility Overview Chart */}
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#102D26]">
                  <UserCheck className="h-4 w-4 text-[#173F35]" />
                  {tr(language, "Citizen Profile Summary", "ನಾಗರಿಕ ಪ್ರೊಫೈಲ್ ಸಾರಾಂಶ", "नागरिक प्रोफ़ाइल सारांश")}
                </div>
                <Badge variant={profilePct >= 80 ? "success" : "warning"}>
                  {profilePct}% {tr(language, "Complete", "ಪೂರ್ಣ", "पूर्ण")}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F6F2E9]">
                  <div
                    className="h-full rounded-full bg-[#173F35] transition-all duration-500"
                    style={{ width: `${profilePct}%` }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-[#F6F2E9]/75 p-3">
                    <span className="text-[#252C29]/60">{tr(language, "State", "ರಾಜ್ಯ", "राज्य")}</span>
                    <div className="mt-0.5 font-semibold text-[#102D26]">
                      {data?.profile.state || tr(language, "Not set", "ಸೇರಿಸಿಲ್ಲ", "सेट नहीं")}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F2E9]/75 p-3">
                    <span className="text-[#252C29]/60">{tr(language, "Age", "ವಯಸ್ಸು", "आयु")}</span>
                    <div className="mt-0.5 font-semibold text-[#102D26]">
                      {data?.profile.age ?? tr(language, "Not set", "ಸೇರಿಸಿಲ್ಲ", "सेट नहीं")}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F2E9]/75 p-3">
                    <span className="text-[#252C29]/60">{tr(language, "Occupation", "ವೃತ್ತಿ", "व्यवसाय")}</span>
                    <div className="mt-0.5 font-semibold text-[#102D26] capitalize">
                      {data?.profile.occupation || tr(language, "Not set", "ಸೇರಿಸಿಲ್ಲ", "सेट नहीं")}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F2E9]/75 p-3">
                    <span className="text-[#252C29]/60">{tr(language, "Annual Income", "ವಾರ್ಷಿಕ ಆದಾಯ", "वार्षिक आय")}</span>
                    <div className="mt-0.5 font-semibold text-[#102D26]">
                      {data?.profile.annual_income != null
                        ? `₹${Number(data.profile.annual_income).toLocaleString("en-IN")}`
                        : tr(language, "Not set", "ಸೇರಿಸಿಲ್ಲ", "सेट नहीं")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <Link
                    to="/profile"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#173F35] hover:underline"
                  >
                    {tr(language, "Update citizen profile", "ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಿ", "प्रोफ़ाइल अपडेट करें")}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link
                    to="/eligibility"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#D98252] hover:underline"
                  >
                    {tr(language, "Run assessment", "ಮೌಲ್ಯಮಾಪನ ನಡೆಸಿ", "पात्रता जांचें")}
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <span className="tech-label text-[#173F35]">
                    {tr(language, "Preliminary Guidance Metrics", "ಪ್ರಾಥಮಿಕ ಮಾರ್ಗದರ್ಶನ ಅಂಕಿಅಂಶ", "प्रारंभिक मार्गदर्शन मेट्रिक्स")}
                  </span>
                  <h2 className="font-display text-base font-semibold text-[#102D26]">
                    {tr(language, "Potential Eligibility & Readiness Overview", "ಸಂಭಾವ್ಯ ಅರ್ಹತೆ ಮತ್ತು ಸಿದ್ಧತೆ ಅವಲೋಕನ", "संभावित पात्रता एवं तैयारी अवलोकन")}
                  </h2>
                </div>
                <Badge variant="default">
                  {data?.recommended_schemes.length || 0} {tr(language, "Matched", "ಹೊಂದಾಣಿಕೆ", "मिलान")}
                </Badge>
              </CardHeader>
              <CardContent className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barSize={40}>
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#252C29" }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#252C29" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "rgba(37, 44, 41, 0.12)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" radius={[10, 10, 0, 0]}>
                      {chartData.map((_, idx) => (
                        <Cell key={idx} fill={CHART_BAR_COLORS[idx % CHART_BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Recommended Schemes + Active Applications */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#102D26]">
                  <CheckCircle2 className="h-4 w-4 text-[#173F35]" />
                  {t(language, "recommendedSchemes")}
                </div>
                <Link to="/schemes" className="text-xs font-semibold text-[#173F35] hover:underline">
                  {tr(language, "Explore all", "ಎಲ್ಲಾ ನೋಡಿ", "सभी देखें")} →
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {!data?.recommended_schemes.length ? (
                  <div className="rounded-2xl border border-dashed border-[#252C29]/15 bg-[#F6F2E9]/50 p-6 text-center space-y-2">
                    <p className="text-sm text-[#252C29]/75">
                      {tr(
                        language,
                        "No recommendations yet. Run the Guided Eligibility Assessment or ask the AI Assistant.",
                        "ಇನ್ನೂ ಶಿಫಾರಸುಗಳಿಲ್ಲ. ಮಾರ್ಗದರ್ಶಿತ ಅರ್ಹತಾ ಪರಿಶೀಲನೆ ನಡೆಸಿ ಅಥವಾ AI ಸಹಾಯಕನನ್ನು ಕೇಳಿ.",
                        "अभी कोई अनुशंसा नहीं। पात्रता मूल्यांकन चलाएँ या AI सहायक से पूछें।"
                      )}
                    </p>
                    <Link to="/eligibility">
                      <Button size="sm">{tr(language, "Start Assessment", "ಮೌಲ್ಯಮಾಪನ ಪ್ರಾರಂಭಿಸಿ", "मूल्यांकन शुरू करें")}</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {data.recommended_schemes.slice(0, 4).map((rec) => {
                      const loc = localizeSchemeDisplay(
                        rec.scheme_id,
                        language,
                        rec.scheme_name,
                        rec.benefits
                      );
                      const visual = getSchemeImage(rec.category, rec.scheme_name);
                      return (
                        <div
                          key={rec.id}
                          className="group overflow-hidden rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/45 transition-colors hover:bg-white flex flex-col justify-between"
                        >
                          <div>
                            <Link to={`/schemes/${rec.scheme_id}`} className="relative block h-28 w-full overflow-hidden border-b border-[#252C29]/10">
                              <img
                                src={visual.src}
                                alt={visual.alt}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute right-2 top-2">
                                <Badge variant={rec.eligibility_status === "PASS" ? "success" : "warning"} className="shadow-xs backdrop-blur-xs">
                                  {rec.eligibility_status === "PASS"
                                    ? tr(language, "Potentially Eligible", "ಅರ್ಹರಾಗಬಹುದು", "संभावित पात्र")
                                    : tr(language, "More Info Needed", "ಮಾಹಿತಿ ಅಗತ್ಯ", "जांच आवश्यक")}
                                </Badge>
                              </div>
                            </Link>
                            <div className="p-3.5 pb-2">
                              <Link
                                to={`/schemes/${rec.scheme_id}`}
                                className="font-display text-sm font-semibold text-[#102D26] hover:text-[#173F35] line-clamp-1"
                              >
                                {loc.name}
                              </Link>
                              <p className="mt-1 text-xs text-[#252C29]/75 line-clamp-2">{loc.benefits}</p>
                            </div>
                          </div>
                          <div className="px-3.5 pb-3 pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="font-mono text-[#252C29]/55">
                              {tr(language, "Verified", "ಪರಿಶೀಲಿತ", "सत्यापित")}: {rec.last_verified_at}
                            </span>
                            <div className="flex items-center gap-3">
                              <Link
                                to={`/guide?scheme=${rec.scheme_id}`}
                                className="inline-flex items-center gap-1 font-semibold text-[#102D26] hover:underline"
                              >
                                <Route className="h-3 w-3 text-[#D98252]" />
                                {tr(language, "Guide", "ಮಾರ್ಗದರ್ಶಿ", "गाइड")}
                              </Link>
                              <a
                                href={rec.application_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[#173F35] hover:underline"
                              >
                                {tr(language, "Portal", "ಪೋರ್ಟಲ್", "पोर्टल")}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#102D26]">
                  <BookmarkCheck className="h-4 w-4 text-[#D98252]" />
                  {t(language, "applicationProgress")}
                </div>
                <Link to="/tracker" className="text-xs font-semibold text-[#173F35] hover:underline">
                  {tr(language, "Open tracker", "ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ", "ट्रैकर खोलें")} →
                </Link>
              </CardHeader>
              <CardContent className="space-y-3">
                {!data?.progress_items.length ? (
                  <div className="rounded-2xl border border-dashed border-[#252C29]/15 bg-[#F6F2E9]/50 p-6 text-center space-y-2">
                    <p className="text-sm text-[#252C29]/75">
                      {tr(
                        language,
                        "Start tracking any scheme from Scheme Explorer or Application Guide.",
                        "ಯಾವುದೇ ಯೋಜನೆ ಪುಟ ಅಥವಾ ಟ್ರ್ಯಾಕರ್‌ನಿಂದ ಅರ್ಜಿ ಟ್ರ್ಯಾಕಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ.",
                        "किसी भी योजना पृष्ठ या ट्रैकर से आवेदन ट्रैक करना शुरू करें।"
                      )}
                    </p>
                    <Link to="/tracker">
                      <Button size="sm" variant="outline">
                        {tr(language, "Open Application Tracker", "ಟ್ರ್ಯಾಕರ್ ತೆರೆಯಿರಿ", "ट्रैकर खोलें")}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  data.progress_items.slice(0, 4).map((p) => {
                    const isSubmitted = String(p.status).includes("Submitted") || String(p.status).includes("Approved");
                    const pct = isSubmitted ? 85 : String(p.status) === "Ready to Apply" ? 65 : 35;
                    return (
                      <div
                        key={p.id}
                        className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/45 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            to={`/guide?scheme=${p.scheme_id}`}
                            className="text-sm font-semibold text-[#102D26] hover:underline"
                          >
                            {p.scheme_name}
                          </Link>
                          <Badge variant={isSubmitted ? "success" : "terracotta"}>{p.status}</Badge>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#252C29]/10">
                          <div
                            className="h-full rounded-full bg-[#173F35]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {p.notes && <div className="text-xs text-[#252C29]/70">{p.notes}</div>}
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>

          {/* Row 3: Pending Documents, Upcoming Deadlines, Recent Notifications */}
          <div className="grid gap-5 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#102D26]">
                  <FileText className="h-4 w-4 text-[#173F35]" />
                  {t(language, "documentChecklist")}
                </div>
                <Link to="/documents" className="text-xs font-semibold text-[#173F35] hover:underline">
                  {tr(language, "Verify OCR", "OCR ಪರಿಶೀಲನೆ", "OCR जांच")}
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {!data?.document_checklist.length ? (
                  <p className="text-[#252C29]/65 py-3">
                    {tr(
                      language,
                      "Checklist builds automatically when schemes are recommended.",
                      "ಯೋಜನೆಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡಿದಾಗ ದಾಖಲೆ ಪಟ್ಟಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ರಚನೆಯಾಗುತ್ತದೆ.",
                      "योजनाओं की अनुशंसा होने पर चेकलिस्ट स्वतः बन जाती है।"
                    )}
                  </p>
                ) : (
                  data.document_checklist.slice(0, 5).map((doc, idx) => (
                    <div key={idx} className="rounded-xl bg-[#F6F2E9]/70 p-3 border border-[#252C29]/8">
                      <div className="font-semibold text-[#102D26]">{doc.document_name}</div>
                      <div className="mt-0.5 text-[#252C29]/65">{doc.scheme_name}</div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#102D26]">
                  <CalendarClock className="h-4 w-4 text-[#B45309]" />
                  {t(language, "upcomingDeadlines")}
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {!data?.upcoming_deadlines.length ? (
                  <p className="text-[#252C29]/65 py-3">
                    {tr(language, "No scheme deadlines tracked yet.", "ಇನ್ನೂ ಯಾವುದೇ ಗಡುವುಗಳಿಲ್ಲ.", "अभी कोई अंतिम तिथि ट्रैक नहीं है।")}
                  </p>
                ) : (
                  data.upcoming_deadlines.slice(0, 5).map((d, idx) => (
                    <div key={idx} className="rounded-xl bg-[#F6F2E9]/70 p-3 border border-[#252C29]/8">
                      <div className="font-semibold text-[#102D26]">{d.scheme_name}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#B45309]">{d.deadline}</div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2 font-display text-base font-semibold text-[#102D26]">
                  <Bell className="h-4 w-4 text-[#D98252]" />
                  {t(language, "recentActivity")}
                </div>
                <Link to="/notifications" className="text-xs font-semibold text-[#173F35] hover:underline">
                  {tr(language, "All alerts", "ಎಲ್ಲಾ ಅಲರ್ಟ್", "सभी अलर्ट")}
                </Link>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {!data?.recent_activity.length ? (
                  <p className="text-[#252C29]/65 py-3">
                    {tr(
                      language,
                      "Your recent assistant, document, and notification activity appears here.",
                      "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
                      "आपकी हालिया गतिविधियाँ यहाँ दिखेंगी।"
                    )}
                  </p>
                ) : (
                  data.recent_activity.slice(0, 5).map((act, idx) => (
                    <div key={idx} className="rounded-xl bg-[#F6F2E9]/70 p-3 border border-[#252C29]/8">
                      <div className="font-semibold text-[#102D26]">{act.title}</div>
                      <div className="mt-0.5 text-[#252C29]/65 line-clamp-1">{act.detail}</div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Collaborating AI Agents Visual Experience */}
          <AgentActivityPanel
            compact
            title={tr(language, "Your AI Civic Agent Team", "ನಿಮ್ಮ AI ನಾಗರಿಕ ಏಜೆಂಟ್ ತಂಡ", "आपकी AI नागरिक एजेंट टीम")}
          />

          {/* Embedded Notification Center */}
          <NotificationCenter />
        </>
      )}
    </AppShell>
  );
};
