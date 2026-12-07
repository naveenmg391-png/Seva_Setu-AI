import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  Compass,
  ExternalLink,
  Route,
  Search,
  Sparkles,
} from "lucide-react";
import { api } from "../api/client";
import { AppShell } from "../components/layout/AppShell";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Select,
  Skeleton,
} from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { localizeCategory, localizeLevel, localizeSchemeDisplay } from "../i18n/schemeTranslations";
import { tr } from "../i18n/translations";
import { RecommendationItem, SchemeSummary } from "../types";
import { getSchemeImage } from "../utils/schemeImages";

const CATEGORIES = [
  "All",
  "Education",
  "Agriculture",
  "Employment",
  "Skill development",
  "Healthcare",
  "Housing",
  "Women and child welfare",
  "Financial assistance",
  "Social welfare",
];

export const SchemesPage: React.FC = () => {
  const { user, language } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [schemes, setSchemes] = useState<SchemeSummary[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [level, setLevel] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");
  const [ragEvidence, setRagEvidence] = useState<Array<Record<string, any>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const fetchSchemes = async (searchQuery?: string) => {
    setLoading(true);
    setError(null);
    try {
      const qVal = (searchQuery ?? query).trim();
      if (qVal.length >= 2) {
        const res = await api.get("/api/schemes/search", {
          params: {
            q: qVal,
            category: category !== "All" ? category : undefined,
            government_level: level !== "All" ? level : undefined,
            state: stateFilter !== "All" ? stateFilter : undefined,
          },
        });
        setSchemes(res.data.schemes || []);
        setRagEvidence(res.data.rag_evidence || []);
      } else {
        const res = await api.get<SchemeSummary[]>("/api/schemes", {
          params: {
            category: category !== "All" ? category : undefined,
            government_level: level !== "All" ? level : undefined,
            state: stateFilter !== "All" ? stateFilter : undefined,
          },
        });
        setSchemes(res.data);
        setRagEvidence([]);
      }
    } catch {
      setError(
        tr(
          language,
          "Failed to fetch government schemes.",
          "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಪಡೆಯಲು ವಿಫಲವಾಗಿದೆ.",
          "सरकारी योजनाएँ प्राप्त करने में विफल।"
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const urlQ = searchParams.get("q");
    if (urlQ !== null && urlQ !== query) {
      setQuery(urlQ);
      fetchSchemes(urlQ);
    } else {
      fetchSchemes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, level, stateFilter, searchParams]);

  useEffect(() => {
    if (!user) return;
    api
      .get<RecommendationItem[]>("/api/recommendations")
      .then((res) => {
        setRecommendations(res.data);
        const map: Record<string, boolean> = {};
        res.data.forEach((r) => {
          if (r.is_saved) map[r.scheme_id] = true;
        });
        setSavedIds(map);
      })
      .catch(() => {});
  }, [user]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSchemes(query);
  };

  const handleSaveScheme = async (scheme: SchemeSummary) => {
    if (!user) {
      navigate("/auth");
      return;
    }
    setSavingId(scheme.id);
    setToast(null);
    try {
      await api.post("/api/recommendations/save", {
        scheme_id: scheme.id,
        eligibility_status: "UNKNOWN",
        explanation: `Saved by citizen from Scheme Discovery (${scheme.name}).`,
        is_saved: true,
      });
      setSavedIds((prev) => ({ ...prev, [scheme.id]: true }));
      setToast(
        tr(
          language,
          `"${scheme.name}" saved to your Citizen Dashboard.`,
          `"${scheme.name}" ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಉಳಿಸಲಾಗಿದೆ.`,
          `"${scheme.name}" आपके डैशबोर्ड में सहेजा गया।`
        )
      );
    } catch {
      setError(tr(language, "Could not save scheme.", "ಯೋಜನೆಯನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.", "योजना सहेजी नहीं जा सकी।"));
    } finally {
      setSavingId(null);
    }
  };

  const recStatusByScheme = new Map(
    recommendations.map((r) => [r.scheme_id, r.eligibility_status])
  );

  return (
    <AppShell>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="tech-label text-[#173F35]">
            {tr(language, "Central & State Registry", "ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಯೋಜನೆಗಳ ಪಟ್ಟಿ", "केंद्र व राज्य योजना रजिस्ट्री")}
          </span>
          <h1 className="font-display text-3xl font-semibold text-[#102D26] flex items-center gap-2.5">
            <Compass className="h-7 w-7 text-[#173F35]" />
            {tr(language, "Discover Government Schemes", "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ", "सरकारी योजनाएँ खोजें")}
          </h1>
          <p className="text-sm text-[#252C29]/75">
            {tr(
              language,
              "Search verified schemes indexed with official portals, benefits, deadlines, and preliminary eligibility checks.",
              "ಅಧಿಕೃತ ಪೋರ್ಟಲ್, ಪ್ರಯೋಜನಗಳು, ಗಡುವುಗಳು ಮತ್ತು ಅರ್ಹತೆ ಮಾಹಿತಿಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿದ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ.",
              "आधिकारिक पोर्टल, लाभ, अंतिम तिथि और प्रारंभिक पात्रता जानकारी के साथ सत्यापित योजनाएँ खोजें।"
            )}
          </p>
        </div>

        <Link to="/eligibility">
          <Button variant="secondary" size="sm">
            <Sparkles className="h-3.5 w-3.5 text-[#173F35]" />
            {tr(language, "Check My Eligibility", "ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", "मेरी पात्रता जांचें")}
          </Button>
        </Link>
      </div>

      {/* Citizen-Specific Recommendations Strip */}
      {recommendations.length > 0 && (
        <Card className="border-[#173F35]/20 bg-[#D9E9D9]/30">
          <CardContent className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#173F35]" />
                <span className="font-display text-base font-semibold text-[#102D26]">
                  {tr(language, "Recommended for Your Profile", "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಶಿಫಾರಸು ಮಾಡಲಾದವು", "आपकी प्रोफ़ाइल के लिए अनुशंसित")}
                </span>
              </div>
              <Link to="/eligibility" className="text-xs font-semibold text-[#173F35] hover:underline">
                {tr(language, "Update assessment", "ಮೌಲ್ಯಮಾಪನ ನವೀಕರಿಸಿ", "मूल्यांकन अपडेट करें")} →
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recommendations.slice(0, 3).map((rec) => {
                const loc = localizeSchemeDisplay(rec.scheme_id, language, rec.scheme_name, "");
                return (
                  <Link
                    key={rec.id}
                    to={`/schemes/${rec.scheme_id}`}
                    className="rounded-xl border border-[#173F35]/15 bg-white p-3.5 transition-all hover:border-[#173F35]/40 hover:shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-xs text-[#102D26] line-clamp-1">{loc.name}</span>
                      <Badge variant={rec.eligibility_status === "PASS" ? "success" : "warning"}>
                        {rec.eligibility_status === "PASS" ? "Eligible" : "Verify"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-[#252C29]/65 line-clamp-2">{rec.explanation}</p>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter Card */}
      <Card>
        <CardContent className="space-y-4">
          <form onSubmit={handleSearchSubmit} className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#252C29]/45" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr(
                  language,
                  "Search schemes (e.g., engineering scholarship, crop insurance, pension)...",
                  "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ (ಉದಾ: ವಿದ್ಯಾರ್ಥಿವೇತನ, ಬೆಳೆ ವಿಮೆ, ಪಿಂಚಣಿ)...",
                  "योजनाएँ खोजें (उदा: छात्रवृत्ति, फसल बीमा, पेंशन)..."
                )}
                className="pl-10"
              />
            </div>
            <div className="md:col-span-2">
              <Select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="All">{tr(language, "All Levels", "ಎಲ್ಲಾ ಹಂತಗಳು", "सभी स्तर")}</option>
                <option value="Central">{localizeLevel("Central", language)}</option>
                <option value="State">{localizeLevel("State", language)}</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
                <option value="All">{tr(language, "All States", "ಎಲ್ಲಾ ರಾಜ್ಯಗಳು", "सभी राज्य")}</option>
                <option value="Karnataka">{tr(language, "Karnataka", "ಕರ್ನಾಟಕ", "कर्नाटक")}</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Button type="submit" className="w-full">
                {tr(language, "Search", "ಹುಡುಕಿ", "खोजें")}
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  category === cat
                    ? "bg-[#173F35] text-white"
                    : "border border-[#252C29]/15 bg-[#F6F2E9]/70 text-[#252C29]/80 hover:bg-[#D9E9D9]/50"
                }`}
              >
                {localizeCategory(cat, language)}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {toast && <Alert variant="success">{toast}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {ragEvidence.length > 0 && (
        <Alert
          variant="info"
          title={tr(language, "Semantic Policy Evidence Retrieved", "ಅಧಿಕೃತ ಆಧಾರಗಳು ಲಭ್ಯವಿವೆ", "सत्यापित नीति साक्ष्य प्राप्त")}
        >
          <div className="grid gap-2.5 mt-2 md:grid-cols-2">
            {ragEvidence.slice(0, 4).map((ev, i) => (
              <div key={i} className="rounded-xl bg-white p-3 text-xs border border-[#173F35]/15">
                <div className="font-semibold text-[#102D26]">{ev.document_title}</div>
                <div className="mt-0.5 text-[#252C29]/75 line-clamp-2">{ev.excerpt}</div>
                <div className="mt-1.5 font-mono text-[10px] text-[#173F35]">
                  Score: {ev.score} • {ev.source_url}
                </div>
              </div>
            ))}
          </div>
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="space-y-3">
                <Skeleton className="h-5 w-1/3" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : schemes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[#252C29]/70">
            {tr(
              language,
              'No schemes matched your filters. Try clearing your query or selecting "All" categories.',
              'ಯಾವುದೇ ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ.',
              'कोई योजना मेल नहीं खाई। कृपया फ़िल्टर साफ़ करें।'
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {schemes.map((s) => {
            const loc = localizeSchemeDisplay(s.id, language, s.name, s.benefits);
            const recStatus = recStatusByScheme.get(s.id);
            const isSaved = !!savedIds[s.id];
            const visual = getSchemeImage(s.category, s.name);

            return (
              <Card key={s.id} interactive className="group flex flex-col justify-between overflow-hidden">
                <Link to={`/schemes/${s.id}`} className="relative block h-44 w-full overflow-hidden border-b border-[#252C29]/10 bg-[#F6F2E9]">
                  <img
                    src={visual.src}
                    alt={visual.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <Badge variant={s.government_level === "Central" ? "info" : "teal"} className="shadow-xs backdrop-blur-xs">
                      {localizeLevel(s.government_level, language)}
                    </Badge>
                    <Badge variant="default" className="bg-white/95 shadow-xs backdrop-blur-xs">
                      {localizeCategory(s.category, language)}
                    </Badge>
                  </div>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#173F35] shadow-xs backdrop-blur-xs">
                    <CheckCircle2 className="h-3 w-3" />
                    {s.last_verified_at}
                  </span>
                </Link>

                <CardContent className="flex flex-1 flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    {recStatus && (
                      <div>
                        <Badge variant={recStatus === "PASS" ? "success" : recStatus === "FAIL" ? "danger" : "warning"}>
                          {recStatus === "PASS"
                            ? tr(language, "Potentially Eligible", "ಅರ್ಹರಾಗಬಹುದು", "संभावित पात्र")
                            : recStatus === "FAIL"
                            ? tr(language, "Not Met", "ಅನರ್ಹ", "अपूर्ण")
                            : tr(language, "Check Rules", "ಪರಿಶೀಲಿಸಿ", "जांचें")}
                        </Badge>
                      </div>
                    )}

                    <div>
                      <Link to={`/schemes/${s.id}`} className="block">
                        <h3 className="font-display text-lg font-semibold text-[#102D26] hover:text-[#173F35]">
                          {loc.name}
                        </h3>
                      </Link>
                      <p className="mt-0.5 text-xs font-medium text-[#252C29]/60">{s.department}</p>
                    </div>

                    <p className="text-sm leading-relaxed text-[#252C29]/80 line-clamp-2">{s.description}</p>

                    <div className="rounded-xl border border-[#173F35]/10 bg-[#F6F2E9]/70 p-3.5 text-xs text-[#252C29]">
                      <span className="font-semibold text-[#102D26]">
                        {tr(language, "Benefits", "ಪ್ರಯೋಜನಗಳು", "लाभ")}:{" "}
                      </span>
                      {loc.benefits}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#252C29]/65">
                      <span>
                        {tr(language, "States", "ರಾಜ್ಯಗಳು", "राज्य")}: {s.state_applicability.join(", ")}
                      </span>
                      {s.application_deadline && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#B45309]">
                          <CalendarClock className="h-3.5 w-3.5" />
                          {s.application_deadline}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252C29]/10 pt-3.5">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant={isSaved ? "secondary" : "outline"}
                        size="sm"
                        disabled={savingId === s.id}
                        onClick={() => handleSaveScheme(s)}
                      >
                        {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                        {isSaved
                          ? tr(language, "Saved", "ಉಳಿಸಲಾಗಿದೆ", "सहेजा गया")
                          : tr(language, "Save Scheme", "ಉಳಿಸಿ", "सहेजें")}
                      </Button>

                      <Link to={`/schemes/${s.id}`}>
                        <Button variant="outline" size="sm">
                          {tr(language, "View Details", "ವಿವರ ನೋಡಿ", "विवरण देखें")}
                        </Button>
                      </Link>
                    </div>

                    <div className="flex items-center gap-2.5 text-xs">
                      <Link
                        to={`/guide?scheme=${s.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#D98252] hover:underline"
                      >
                        <Route className="h-3.5 w-3.5" />
                        {tr(language, "Guide", "ಮಾರ್ಗದರ್ಶಿ", "गाइड")}
                      </Link>
                      <a
                        href={s.application_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#173F35] hover:underline"
                      >
                        {tr(language, "Official Portal", "ಅಧಿಕೃತ ತಾಣ", "आधिकारिक साइट")}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
};
