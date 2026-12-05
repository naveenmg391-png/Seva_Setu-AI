import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  Info,
  RotateCcw,
  Route,
  Scale,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { api } from "../api/client";
import { AgentActivityPanel } from "../components/ai/AgentActivityPanel";
import { AppShell } from "../components/layout/AppShell";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  Select,
  Skeleton,
} from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { localizeCategory, localizeLevel, localizeSchemeDisplay } from "../i18n/schemeTranslations";
import { tr } from "../i18n/translations";
import { SchemeEligibilityResult, SchemeSummary } from "../types";

type WizardStep = 1 | 2 | 3;
type ResultFilter = "ALL" | "PASS" | "UNKNOWN" | "FAIL";

const INDIAN_STATES = [
  "Karnataka",
  "Maharashtra",
  "Tamil Nadu",
  "Kerala",
  "Andhra Pradesh",
  "Telangana",
  "Delhi",
  "Uttar Pradesh",
  "Gujarat",
  "Rajasthan",
  "West Bengal",
  "Madhya Pradesh",
  "Bihar",
  "Odisha",
  "Punjab",
  "Haryana",
  "Assam",
];

export const EligibilityPage: React.FC = () => {
  const { user, language } = useAuth();
  const [searchParams] = useSearchParams();
  const [schemes, setSchemes] = useState<SchemeSummary[]>([]);
  const [schemeId, setSchemeId] = useState(searchParams.get("scheme") || "");

  // 3-step wizard state
  const [step, setStep] = useState<WizardStep>(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [resultFilter, setResultFilter] = useState<ResultFilter>("ALL");

  // Step 1: Household & State
  const [stateName, setStateName] = useState("Karnataka");
  const [areaType, setAreaType] = useState("urban");
  const [age, setAge] = useState<string>("20");
  const [gender, setGender] = useState("");
  const [socialCategory, setSocialCategory] = useState("");
  const [bplStatus, setBplStatus] = useState<string>("");
  const [ownsPucca, setOwnsPucca] = useState<string>("");
  const [hasLpg, setHasLpg] = useState<string>("");

  // Step 2: Income & Occupation
  const [occupation, setOccupation] = useState("student");
  const [annualIncome, setAnnualIncome] = useState<string>("150000");
  const [education, setEducation] = useState("engineering");
  const [ownsLand, setOwnsLand] = useState<string>("");
  const [taxPayer, setTaxPayer] = useState<string>("false");
  const [class12Pct, setClass12Pct] = useState<string>("");

  // Step 3: Results
  const [results, setResults] = useState<SchemeEligibilityResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasEvaluated, setHasEvaluated] = useState(false);

  useEffect(() => {
    api.get<SchemeSummary[]>("/api/schemes").then((res) => setSchemes(res.data)).catch(() => {});
    if (user) {
      api
        .get("/api/citizen/profile")
        .then((res) => {
          const p = res.data;
          if (p.age != null) setAge(String(p.age));
          if (p.state) setStateName(p.state);
          if (p.occupation) setOccupation(p.occupation);
          if (p.education) setEducation(p.education);
          if (p.annual_income != null) setAnnualIncome(String(p.annual_income));
          if (p.gender) setGender(p.gender);
          if (p.social_category) setSocialCategory(p.social_category);
          if (p.area_type) setAreaType(p.area_type);
        })
        .catch(() => {});
    }
  }, [user]);

  const toBool = (val: string): boolean | null =>
    val === "true" ? true : val === "false" ? false : null;

  const validateStep = (currentStep: WizardStep): boolean => {
    setValidationError(null);
    if (currentStep === 1) {
      if (!stateName.trim()) {
        setValidationError(
          tr(language, "Please select or enter your state of residence.", "ದಯವಿಟ್ಟು ನಿಮ್ಮ ರಾಜ್ಯವನ್ನು ನಮೂದಿಸಿ.", "कृपया अपना निवास राज्य चुनें।")
        );
        return false;
      }
      if (!areaType) {
        setValidationError(
          tr(language, "Please select your area type (Rural or Urban).", "ದಯವಿಟ್ಟು ಪ್ರದೇಶದ ವಿಧವನ್ನು (ಗ್ರಾಮೀಣ / ನಗರ) ಆಯ್ಕೆಮಾಡಿ.", "कृपया क्षेत्र प्रकार (ग्रामीण या शहरी) चुनें।")
        );
        return false;
      }
      if (age && (Number(age) < 0 || Number(age) > 120)) {
        setValidationError(
          tr(language, "Please enter a valid age between 0 and 120.", "0 ರಿಂದ 120 ರ ನಡುವಿನ ಮಾನ್ಯ ವಯಸ್ಸನ್ನು ನಮೂದಿಸಿ.", "कृपया 0 से 120 के बीच मान्य आयु दर्ज करें।")
        );
        return false;
      }
    }
    if (currentStep === 2) {
      if (!occupation) {
        setValidationError(
          tr(language, "Please select your primary occupation.", "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪ್ರಾಥಮಿಕ ವೃತ್ತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.", "कृपया अपना प्राथमिक व्यवसाय चुनें।")
        );
        return false;
      }
      if (annualIncome === "" || Number(annualIncome) < 0) {
        setValidationError(
          tr(language, "Please enter a valid annual household income (0 or more).", "ದಯವಿಟ್ಟು ಮಾನ್ಯ ವಾರ್ಷಿಕ ಕುಟುಂಬ ಆದಾಯವನ್ನು ನಮೂದಿಸಿ.", "कृपया मान्य वार्षिक पारिवारिक आय दर्ज करें।")
        );
        return false;
      }
    }
    return true;
  };

  const runAssessment = async () => {
    setLoading(true);
    setError(null);
    setHasEvaluated(true);
    try {
      const res = await api.post<SchemeEligibilityResult[]>("/api/eligibility/check", {
        scheme_id: schemeId || null,
        profile: {
          age: age ? Number(age) : null,
          state: stateName || null,
          occupation: occupation || null,
          education: education || null,
          annual_income: annualIncome ? Number(annualIncome) : null,
          gender: gender || null,
          social_category: socialCategory || null,
          area_type: areaType || null,
          bpl_status: toBool(bplStatus),
          owns_cultivable_land: toBool(ownsLand),
          owns_pucca_house: toBool(ownsPucca),
          has_existing_lpg: toBool(hasLpg),
          is_income_tax_payer: toBool(taxPayer),
          class12_percentile: class12Pct ? Number(class12Pct) : null,
        },
      });
      setResults(res.data);
    } catch {
      setError(
        tr(
          language,
          "Failed to evaluate eligibility criteria. Please verify the backend API is running.",
          "ಅರ್ಹತಾ ಮಾನದಂಡಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ವಿಫಲವಾಗಿದೆ.",
          "पात्रता मानदंडों की जांच करने में विफल।"
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (!validateStep(step)) return;
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      setStep(3);
      await runAssessment();
    }
  };

  const handleBack = () => {
    setValidationError(null);
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const handleStepClick = (target: WizardStep) => {
    if (target < step) {
      setValidationError(null);
      setStep(target);
    } else if (target === 2 && validateStep(1)) {
      setStep(2);
    } else if (target === 3 && validateStep(1) && validateStep(2)) {
      setStep(3);
      if (!hasEvaluated) runAssessment();
    }
  };

  const passCount = results.filter((r) => r.overall_status === "PASS").length;
  const unknownCount = results.filter((r) => r.overall_status === "UNKNOWN").length;
  const failCount = results.filter((r) => r.overall_status === "FAIL").length;

  const filteredResults = results.filter(
    (r) => resultFilter === "ALL" || r.overall_status === resultFilter
  );

  const stepsMeta = [
    {
      num: 1 as WizardStep,
      code: "STEP 01",
      title: tr(language, "Household & State", "ಕುಟುಂಬ ಮತ್ತು ರಾಜ್ಯ", "परिवार एवं राज्य"),
      subtitle: tr(language, "Residence & family profile", "ವಾಸಸ್ಥಳ ಮತ್ತು ಕುಟುಂಬ ವಿವರ", "निवास व परिवार विवरण"),
    },
    {
      num: 2 as WizardStep,
      code: "STEP 02",
      title: tr(language, "Income & Occupation", "ಆದಾಯ ಮತ್ತು ವೃತ್ತಿ", "आय एवं व्यवसाय"),
      subtitle: tr(language, "Earnings & education", "ಆದಾಯ ಮತ್ತು ಶಿಕ್ಷಣ", "आय व शिक्षा विवरण"),
    },
    {
      num: 3 as WizardStep,
      code: "STEP 03",
      title: tr(language, "Review & Results", "ಪರಿಶೀಲನೆ ಮತ್ತು ಫಲಿತಾಂಶ", "समीक्षा एवं परिणाम"),
      subtitle: tr(language, "Preliminary AI guidance", "ಪ್ರಾಥಮಿಕ AI ಮಾರ್ಗದರ್ಶನ", "प्रारंभिक AI मार्गदर्शन"),
    },
  ];

  const statusMeta = (status: string) => {
    if (status === "PASS") {
      return {
        label: tr(language, "Potentially Eligible", "ಅರ್ಹರಾಗಬಹುದು", "संभावित पात्र"),
        variant: "success" as const,
        border: "border-[#173F35]/25",
      };
    }
    if (status === "FAIL") {
      return {
        label: tr(language, "Criteria Not Met", "ಮಾನದಂಡ ಪೂರೈಸಿಲ್ಲ", "मानदंड अपूर्ण"),
        variant: "danger" as const,
        border: "border-[#B91C1C]/20",
      };
    }
    return {
      label: tr(language, "More Information Needed", "ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯ", "अतिरिक्त जानकारी आवश्यक"),
      variant: "warning" as const,
      border: "border-[#B45309]/25",
    };
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="tech-label text-[#173F35]">
              {tr(language, "Guided Eligibility Assessment", "ಮಾರ್ಗದರ್ಶಿತ ಅರ್ಹತೆ ಮೌಲ್ಯಮಾಪನ", "निर्देशित पात्रता मूल्यांकन")}
            </span>
            <Badge variant="saffron">
              {tr(language, "Preliminary AI Guidance", "ಪ್ರಾಥಮಿಕ AI ಮಾರ್ಗದರ್ಶನ", "प्रारंभिक AI मार्गदर्शन")}
            </Badge>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#102D26]">
            {tr(language, "Check Your Scheme Eligibility", "ನಿಮ್ಮ ಯೋಜನಾ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ", "अपनी योजना पात्रता जांचें")}
          </h1>
          <p className="max-w-2xl text-sm text-[#252C29]/75">
            {tr(
              language,
              "Answer a few structured questions about your household, state, and income. Unprovided fields stay marked as needing more information — never guessed.",
              "ನಿಮ್ಮ ಕುಟುಂಬ, ರಾಜ್ಯ ಮತ್ತು ಆದಾಯದ ಬಗ್ಗೆ ಕೆಲವು ಸರಳ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ. ನೀಡದ ವಿವರಗಳನ್ನು ಎಂದಿಗೂ ಊಹಿಸುವುದಿಲ್ಲ.",
              "अपने परिवार, राज्य और आय के बारे में कुछ प्रश्नों के उत्तर दें। अज्ञात जानकारी का कभी अनुमान नहीं लगाया जाता।"
            )}
          </p>
        </div>

        <Link to="/assistant">
          <Button variant="outline" size="sm">
            <Sparkles className="h-3.5 w-3.5 text-[#D98252]" />
            {tr(language, "Ask AI Assistant Instead", "AI ಸಹಾಯಕನನ್ನು ಕೇಳಿ", "AI सहायक से पूछें")}
          </Button>
        </Link>
      </div>

      {/* 3-Step Progress Stepper Card */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 sm:p-6">
          <div className="grid gap-3 md:grid-cols-3">
            {stepsMeta.map((item) => {
              const isActive = step === item.num;
              const isDone = step > item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => handleStepClick(item.num)}
                  className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    isActive
                      ? "border-[#173F35] bg-[#D9E9D9]/40 shadow-xs"
                      : isDone
                      ? "border-[#173F35]/20 bg-[#F6F2E9]/60 hover:bg-white"
                      : "border-[#252C29]/10 bg-white hover:border-[#252C29]/25"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-[#173F35] text-[#E8B95B]"
                        : isDone
                        ? "bg-[#102D26] text-white"
                        : "bg-[#F6F2E9] text-[#252C29]/60"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-5 w-5 text-[#E8B95B]" /> : `0${item.num}`}
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#252C29]/55">
                      {item.code}
                    </div>
                    <div className="font-display text-sm font-semibold text-[#102D26] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#252C29]/65 truncate">{item.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {validationError && <Alert variant="danger">{validationError}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {/* Step 1: Household & State */}
      {step === 1 && (
        <Card className="animate-step-in">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2 bg-[#F6F2E9]/45">
            <div>
              <span className="tech-label text-[#173F35]">STEP 01 / 03</span>
              <h2 className="font-display text-xl font-semibold text-[#102D26]">
                {tr(language, "Household & State Details", "ಕುಟುಂಬ ಮತ್ತು ರಾಜ್ಯದ ವಿವರಗಳು", "परिवार एवं राज्य विवरण")}
              </h2>
            </div>
            <Badge variant="default">
              {tr(language, "Required fields marked *", "ಅಗತ್ಯವಿರುವ ಕ್ಷೇತ್ರಗಳು *", "आवश्यक फ़ील्ड *")}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Assessment Scope", "ಮೌಲ್ಯಮಾಪನ ವ್ಯಾಪ್ತಿ", "मूल्यांकन दायरा")}
                </label>
                <Select value={schemeId} onChange={(e) => setSchemeId(e.target.value)}>
                  <option value="">
                    {tr(language, "Evaluate All Verified Central & State Schemes", "ಎಲ್ಲಾ ಪರಿಶೀಲಿತ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ", "सभी सत्यापित केंद्र व राज्य योजनाओं का मूल्यांकन करें")}
                  </option>
                  {schemes.map((s) => (
                    <option key={s.id} value={s.id}>
                      {localizeSchemeDisplay(s.id, language, s.name, s.benefits).name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "State / UT of Residence *", "ವಾಸಿಸುವ ರಾಜ್ಯ *", "निवास राज्य *")}
                </label>
                <Select value={stateName} onChange={(e) => setStateName(e.target.value)}>
                  <option value="">{tr(language, "Select state", "ರಾಜ್ಯ ಆಯ್ಕೆಮಾಡಿ", "राज्य चुनें")}</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Area Type *", "ಪ್ರದೇಶದ ವಿಧ *", "क्षेत्र प्रकार *")}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: "rural", label: tr(language, "Rural", "ಗ್ರಾಮೀಣ", "ग्रामीण") },
                    { value: "urban", label: tr(language, "Urban", "ನಗರ", "शहरी") },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAreaType(opt.value)}
                      className={`rounded-[12px] border py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                        areaType === opt.value
                          ? "border-[#173F35] bg-[#173F35] text-white"
                          : "border-[#252C29]/15 bg-white text-[#252C29] hover:bg-[#F6F2E9]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Citizen Age (Years)", "ನಾಗರಿಕ ವಯಸ್ಸು", "आयु (वर्ष)")}
                </label>
                <Input
                  type="number"
                  min={0}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="e.g., 20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Gender", "ಲಿಂಗ", "लिंग")}
                </label>
                <Select value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="">{tr(language, "Prefer not to say / Unknown", "ತಿಳಿಸಿಲ್ಲ", "निर्दिष्ट नहीं")}</option>
                  <option value="female">{tr(language, "Female", "ಮಹಿಳೆ", "महिला")}</option>
                  <option value="male">{tr(language, "Male", "ಪುರುಷ", "पुरुष")}</option>
                  <option value="other">{tr(language, "Other", "ಇತರೆ", "अन्य")}</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Social Category", "ಸಾಮಾಜಿಕ ಪ್ರವರ್ಗ", "सामाजिक श्रेणी")}
                </label>
                <Select value={socialCategory} onChange={(e) => setSocialCategory(e.target.value)}>
                  <option value="">{tr(language, "Not specified", "ತಿಳಿಸಿಲ್ಲ", "निर्दिष्ट नहीं")}</option>
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="Category-1">Category-1</option>
                  <option value="2A">2A</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "BPL Household Card?", "BPL ಕುಟುಂಬ ಕಾರ್ಡ್ ಇದೆಯೇ?", "क्या BPL परिवार कार्ड है?")}
                </label>
                <Select value={bplStatus} onChange={(e) => setBplStatus(e.target.value)}>
                  <option value="">{tr(language, "Unknown / Not sure", "ತಿಳಿದಿಲ್ಲ", "अज्ञात")}</option>
                  <option value="true">{tr(language, "Yes (BPL Household)", "ಹೌದು (BPL)", "हाँ (BPL)")}</option>
                  <option value="false">{tr(language, "No (APL / Non-BPL)", "ಇಲ್ಲ", "नहीं")}</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Owns Pucca House?", "ಪಕ್ಕಾ ಮನೆ ಹೊಂದಿದ್ದೀರಾ?", "क्या पक्का मकान है?")}
                </label>
                <Select value={ownsPucca} onChange={(e) => setOwnsPucca(e.target.value)}>
                  <option value="">{tr(language, "Unknown", "ತಿಳಿದಿಲ್ಲ", "अज्ञात")}</option>
                  <option value="false">{tr(language, "No Pucca House", "ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲ", "पक्का मकान नहीं")}</option>
                  <option value="true">{tr(language, "Yes", "ಹೌದು", "हाँ")}</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Existing LPG Connection?", "ಈಗಾಗಲೇ LPG ಗ್ಯಾಸ್ ಇದೆಯೇ?", "क्या पहले से LPG कनेक्शन है?")}
                </label>
                <Select value={hasLpg} onChange={(e) => setHasLpg(e.target.value)}>
                  <option value="">{tr(language, "Unknown", "ತಿಳಿದಿಲ್ಲ", "अज्ञात")}</option>
                  <option value="false">{tr(language, "No Existing LPG", "LPG ಸಂಪರ್ಕ ಇಲ್ಲ", "LPG नहीं है")}</option>
                  <option value="true">{tr(language, "Yes", "ಹೌದು", "हाँ")}</option>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#252C29]/10 pt-5">
              <span className="text-xs text-[#252C29]/60">
                {tr(language, "Step 1 of 3 • Household & Location", "ಹಂತ 1 / 3 • ಕುಟುಂಬ ಮತ್ತು ಸ್ಥಳ", "चरण 1 / 3 • परिवार व स्थान")}
              </span>
              <Button type="button" size="lg" onClick={handleNext}>
                {tr(language, "Continue to Income & Occupation", "ಆದಾಯ ಮತ್ತು ವೃತ್ತಿಗೆ ಮುಂದುವರಿಯಿರಿ", "आय व व्यवसाय पर आगे बढ़ें")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Income & Occupation */}
      {step === 2 && (
        <Card className="animate-step-in">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2 bg-[#F6F2E9]/45">
            <div>
              <span className="tech-label text-[#173F35]">STEP 02 / 03</span>
              <h2 className="font-display text-xl font-semibold text-[#102D26]">
                {tr(language, "Income, Occupation & Profile Questions", "ಆದಾಯ, ವೃತ್ತಿ ಮತ್ತು ಪ್ರೊಫೈಲ್ ಪ್ರಶ್ನೆಗಳು", "आय, व्यवसाय एवं प्रोफ़ाइल प्रश्न")}
              </h2>
            </div>
            <Badge variant="info">{stateName || "India"} • {areaType || "—"}</Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Primary Occupation *", "ಪ್ರಾಥಮಿಕ ವೃತ್ತಿ *", "प्राथमिक व्यवसाय *")}
                </label>
                <Select value={occupation} onChange={(e) => setOccupation(e.target.value)}>
                  <option value="">{tr(language, "Select occupation", "ವೃತ್ತಿ ಆಯ್ಕೆಮಾಡಿ", "व्यवसाय चुनें")}</option>
                  <option value="student">{tr(language, "Student", "ವಿದ್ಯಾರ್ಥಿ", "छात्र")}</option>
                  <option value="farmer">{tr(language, "Farmer", "ರೈತ", "किसान")}</option>
                  <option value="unemployed">{tr(language, "Unemployed", "ನಿರುದ್ಯೋಗಿ", "बेरोज़गार")}</option>
                  <option value="homemaker">{tr(language, "Homemaker", "ಗೃಹಿಣಿ", "गृहिणी")}</option>
                  <option value="retired">{tr(language, "Retired / Senior Citizen", "ನಿವೃತ್ತ / ಹಿರಿಯ ನಾಗರಿಕ", "सेवानिवृत्त / वरिष्ठ नागरिक")}</option>
                  <option value="worker">{tr(language, "Worker / Self-Employed", "ಕಾರ್ಮಿಕ / ಸ್ವಯಂ ಉದ್ಯೋಗಿ", "श्रमिक / स्व-रोजगार")}</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Annual Household Income (₹) *", "ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ (₹) *", "वार्षिक पारिवारिक आय (₹) *")}
                </label>
                <Input
                  type="number"
                  min={0}
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(e.target.value)}
                  placeholder="e.g., 150000"
                />
                {annualIncome && (
                  <p className="mt-1 font-mono text-[11px] text-[#173F35]">
                    ₹{Number(annualIncome).toLocaleString("en-IN")} / year
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Education Level", "ಶಿಕ್ಷಣ ಮಟ್ಟ", "शिक्षा स्तर")}
                </label>
                <Select value={education} onChange={(e) => setEducation(e.target.value)}>
                  <option value="">{tr(language, "Not specified", "ತಿಳಿಸಿಲ್ಲ", "निर्दिष्ट नहीं")}</option>
                  <option value="engineering">{tr(language, "Engineering (B.E./B.Tech)", "ಇಂಜಿನಿಯರಿಂಗ್", "इंजीनियरिंग")}</option>
                  <option value="undergraduate">{tr(language, "Undergraduate", "ಪದವಿ", "स्नातक छात्र")}</option>
                  <option value="graduate">{tr(language, "Graduate", "ಪದವೀಧರ", "स्नातक")}</option>
                  <option value="postgraduate">{tr(language, "Postgraduate", "ಸ್ನಾತಕೋತ್ತರ", "स्नातकोत्तर")}</option>
                  <option value="diploma">{tr(language, "Diploma / Polytechnic", "ಡಿಪ್ಲೊಮಾ", "डिप्लोमा")}</option>
                  <option value="12th">{tr(language, "12th / PUC", "12ನೇ / ಪಿಯುಸಿ", "12वीं / पीयूसी")}</option>
                  <option value="10th">{tr(language, "10th / SSLC", "10ನೇ / ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ", "10वीं / एसएसएलसी")}</option>
                  <option value="8th">{tr(language, "8th Pass", "8ನೇ ತರಗತಿ", "8वीं पास")}</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Owns Cultivable Land?", "ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿದ್ದೀರಾ?", "क्या कृषि भूमि है?")}
                </label>
                <Select value={ownsLand} onChange={(e) => setOwnsLand(e.target.value)}>
                  <option value="">{tr(language, "Unknown", "ತಿಳಿದಿಲ್ಲ", "अज्ञात")}</option>
                  <option value="true">{tr(language, "Yes", "ಹೌದು", "हाँ")}</option>
                  <option value="false">{tr(language, "No", "ಇಲ್ಲ", "नहीं")}</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Income Tax Payer?", "ಆದಾಯ ತೆರಿಗೆ ಪಾವತಿದಾರರೇ?", "आयकर दाता?")}
                </label>
                <Select value={taxPayer} onChange={(e) => setTaxPayer(e.target.value)}>
                  <option value="">{tr(language, "Unknown", "ತಿಳಿದಿಲ್ಲ", "अज्ञात")}</option>
                  <option value="false">{tr(language, "No", "ಇಲ್ಲ", "नहीं")}</option>
                  <option value="true">{tr(language, "Yes", "ಹೌದು", "हाँ")}</option>
                </Select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                  {tr(language, "Class 12 Percentile (Optional)", "12ನೇ ತರಗತಿ ಶೇಕಡಾವಾರು", "12वीं पर्सेंटाइल (वैकल्पिक)")}
                </label>
                <Input
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={class12Pct}
                  onChange={(e) => setClass12Pct(e.target.value)}
                  placeholder="e.g., 85"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252C29]/10 pt-5">
              <Button type="button" variant="outline" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" />
                {tr(language, "Back", "ಹಿಂದೆ", "वापस")}
              </Button>
              <Button type="button" size="lg" onClick={handleNext} disabled={loading}>
                <Scale className="h-4 w-4" />
                {loading
                  ? tr(language, "Evaluating...", "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...", "मूल्यांकन हो रहा है...")
                  : tr(language, "Continue to Review & Results", "ಫಲಿತಾಂಶಗಳನ್ನು ವೀಕ್ಷಿಸಿ", "समीक्षा व परिणाम देखें")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & Results */}
      {step === 3 && (
        <div className="space-y-6 animate-step-in">
          {/* Mandatory Preliminary Guidance Disclaimer */}
          <Alert
            variant="info"
            title={tr(
              language,
              "Preliminary AI Guidance — Not an Official Government Decision",
              "ಪ್ರಾಥಮಿಕ AI ಮಾರ್ಗದರ್ಶನ — ಇದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ನಿರ್ಧಾರವಲ್ಲ",
              "प्रारंभिक AI मार्गदर्शन — यह आधिकारिक सरकारी निर्णय नहीं है"
            )}
          >
            <div className="flex items-start gap-2 text-xs leading-relaxed">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#173F35]" />
              <span>
                {tr(
                  language,
                  "Results below compare your self-reported profile against published scheme eligibility rules. Final approval is determined solely by the respective Central or State department on the official portal.",
                  "ಕೆಳಗಿನ ಫಲಿತಾಂಶಗಳು ಪ್ರಕಟಿತ ನಿಯಮಗಳ ಆಧಾರದ ಮೇಲೆ ಪ್ರಾಥಮಿಕ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತವೆ. ಅಂತಿಮ ಅನುಮೋದನೆಯು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಇಲಾಖೆಗೆ ಒಳಪಟ್ಟಿರುತ್ತದೆ.",
                  "नीचे दिए गए परिणाम आपकी दी गई जानकारी की प्रकाशित योजना शर्तों से तुलना करते हैं। अंतिम निर्णय संबंधित सरकारी विभाग द्वारा ही किया जाता है।"
                )}
              </span>
            </div>
          </Alert>

          {/* Profile Summary & Actions */}
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="tech-label text-[#252C29]/60 mr-1">
                  {tr(language, "Profile Input:", "ಪ್ರೊಫೈಲ್:", "प्रोफ़ाइल:")}
                </span>
                <Badge variant="default">{stateName || "All States"}</Badge>
                <Badge variant="default" className="capitalize">{areaType || "Any Area"}</Badge>
                <Badge variant="default" className="capitalize">{occupation || "Any Occupation"}</Badge>
                <Badge variant="default">
                  {annualIncome ? `₹${Number(annualIncome).toLocaleString("en-IN")}/yr` : "Income N/A"}
                </Badge>
                {age && <Badge variant="default">{age} yrs</Badge>}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={handleBack}>
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {tr(language, "Edit Answers", "ಉತ್ತರ ಬದಲಿಸಿ", "उत्तर बदलें")}
                </Button>
                <Button type="button" size="sm" onClick={runAssessment} disabled={loading}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  {tr(language, "Re-Evaluate", "ಮರುಪರಿಶೀಲಿಸಿ", "पुनः जांचें")}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Loading State */}
          {loading ? (
            <div className="space-y-4">
              <AgentActivityPanel isRunning compact />
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="space-y-3">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Skeleton className="h-16" />
                      <Skeleton className="h-16" />
                      <Skeleton className="h-16" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Outcome Summary Filter Cards */}
              {results.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-4">
                  {[
                    {
                      key: "ALL" as ResultFilter,
                      label: tr(language, "All Evaluated", "ಎಲ್ಲಾ ಯೋಜನೆಗಳು", "सभी मूल्यांकित"),
                      count: results.length,
                      tone: "bg-white text-[#102D26] border-[#252C29]/15",
                    },
                    {
                      key: "PASS" as ResultFilter,
                      label: tr(language, "Potentially Eligible", "ಅರ್ಹರಾಗಬಹುದು", "संभावित पात्र"),
                      count: passCount,
                      tone: "bg-[#D9E9D9]/55 text-[#173F35] border-[#173F35]/25",
                    },
                    {
                      key: "UNKNOWN" as ResultFilter,
                      label: tr(language, "More Info Needed", "ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯ", "अधिक जानकारी आवश्यक"),
                      count: unknownCount,
                      tone: "bg-[#FEF3C7]/75 text-[#B45309] border-[#B45309]/25",
                    },
                    {
                      key: "FAIL" as ResultFilter,
                      label: tr(language, "Criteria Not Met", "ಮಾನದಂಡ ಪೂರೈಸಿಲ್ಲ", "मानदंड अपूर्ण"),
                      count: failCount,
                      tone: "bg-[#FEE2E2]/70 text-[#B91C1C] border-[#B91C1C]/20",
                    },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setResultFilter(tab.key)}
                      className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${tab.tone} ${
                        resultFilter === tab.key ? "ring-2 ring-[#173F35]" : "opacity-85 hover:opacity-100"
                      }`}
                    >
                      <div className="font-display text-2xl font-semibold">{tab.count}</div>
                      <div className="mt-0.5 text-xs font-semibold">{tab.label}</div>
                    </button>
                  ))}
                </div>
              )}

              {/* Assessment Result Cards */}
              <div className="space-y-4">
                {filteredResults.map((r) => {
                  const loc = localizeSchemeDisplay(r.scheme_id, language, r.scheme_name, "");
                  const meta = statusMeta(r.overall_status);
                  return (
                    <Card key={r.scheme_id} className={meta.border}>
                      <CardContent className="space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="default">{localizeLevel(r.government_level, language)}</Badge>
                              <Badge variant="info">{localizeCategory(r.category, language)}</Badge>
                              <span className="font-mono text-[11px] text-[#252C29]/55">
                                {tr(language, "Verified", "ಪರಿಶೀಲಿತ", "सत्यापित")} {r.last_verified_at}
                              </span>
                            </div>
                            <Link to={`/schemes/${r.scheme_id}`} className="block">
                              <h3 className="font-display text-lg font-semibold text-[#102D26] hover:text-[#173F35]">
                                {loc.name}
                              </h3>
                            </Link>
                          </div>
                          <Badge variant={meta.variant} className="px-3 py-1 text-xs">
                            {meta.label}
                          </Badge>
                        </div>

                        <p className="text-sm leading-relaxed text-[#252C29]/85">{r.explanation}</p>

                        <div className="grid gap-3 sm:grid-cols-3 text-xs">
                          <div className="rounded-xl border border-[#173F35]/15 bg-[#D9E9D9]/35 p-3.5 space-y-1">
                            <div className="font-semibold text-[#173F35] flex items-center gap-1.5">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {tr(language, "Matched Criteria", "ಹೊಂದಿಕೆಯಾದವು", "पूर्ण शर्तें")} ({r.passed_conditions.length})
                            </div>
                            {r.passed_conditions.length === 0 ? (
                              <div className="text-[#252C29]/55">—</div>
                            ) : (
                              r.passed_conditions.map((c, idx) => (
                                <div key={idx} className="text-[#102D26]/90">• {c.description}</div>
                              ))
                            )}
                          </div>

                          <div className="rounded-xl border border-[#B45309]/20 bg-[#FEF3C7]/45 p-3.5 space-y-1">
                            <div className="font-semibold text-[#B45309] flex items-center gap-1.5">
                              <HelpCircle className="h-3.5 w-3.5" />
                              {tr(language, "More Info Needed", "ದೃಢೀಕರಿಸಿ", "अतिरिक्त जानकारी")} ({r.unknown_conditions.length})
                            </div>
                            {r.unknown_conditions.length === 0 ? (
                              <div className="text-[#252C29]/55">—</div>
                            ) : (
                              r.unknown_conditions.map((c, idx) => (
                                <div key={idx} className="text-[#78350F]">
                                  • <span className="font-mono text-[11px]">{c.field_name}</span>: {c.description}
                                </div>
                              ))
                            )}
                          </div>

                          <div className="rounded-xl border border-[#B91C1C]/15 bg-[#FEE2E2]/45 p-3.5 space-y-1">
                            <div className="font-semibold text-[#B91C1C] flex items-center gap-1.5">
                              <XCircle className="h-3.5 w-3.5" />
                              {tr(language, "Not Met", "ಪೂರೈಸಿಲ್ಲ", "असफल")} ({r.failed_conditions.length})
                            </div>
                            {r.failed_conditions.length === 0 ? (
                              <div className="text-[#252C29]/55">—</div>
                            ) : (
                              r.failed_conditions.map((c, idx) => (
                                <div key={idx} className="text-[#7F1D1D]">• {c.description}</div>
                              ))
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252C29]/10 pt-3 text-xs">
                          <span className="text-[#252C29]/60 flex items-center gap-1.5">
                            <ShieldAlert className="h-3.5 w-3.5 text-[#D98252]" />
                            {r.official_notice}
                          </span>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                              to={`/documents?scheme=${r.scheme_id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#252C29]/15 bg-[#F6F2E9]/70 px-2.5 py-1.5 font-semibold text-[#102D26] hover:bg-[#D9E9D9]/50"
                            >
                              <FileText className="h-3.5 w-3.5 text-[#173F35]" />
                              {tr(language, "Required Documents", "ಅಗತ್ಯ ದಾಖಲೆಗಳು", "आवश्यक दस्तावेज़")}
                            </Link>
                            <Link
                              to={`/guide?scheme=${r.scheme_id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#252C29]/15 bg-[#F6F2E9]/70 px-2.5 py-1.5 font-semibold text-[#102D26] hover:bg-[#D9E9D9]/50"
                            >
                              <Route className="h-3.5 w-3.5 text-[#173F35]" />
                              {tr(language, "Application Guide", "ಅರ್ಜಿ ಮಾರ್ಗದರ್ಶಿ", "आवेदन गाइड")}
                            </Link>
                            <a
                              href={r.application_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-[#173F35] px-3 py-1.5 font-semibold text-white hover:bg-[#102D26]"
                            >
                              {tr(language, "Official Portal", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್", "आधिकारिक पोर्टल")}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
};
