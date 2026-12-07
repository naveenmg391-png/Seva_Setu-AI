import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BellRing,
  BookOpenCheck,
  Bot,
  Briefcase,
  ClipboardList,
  Compass,
  FileCheck2,
  Globe,
  HeartPulse,
  Home,
  Layers,
  Lock,
  Route,
  Scale,
  ShieldCheck,
  Sprout,
  Users,
  Wallet,
} from "lucide-react";
import { AgentActivityPanel } from "../components/ai/AgentActivityPanel";
import { BrandLogo } from "../components/ui/BrandLogo";
import { Badge, Button, Card, CardContent } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { t, tr } from "../i18n/translations";
import { SupportedLanguage } from "../types";
import { getSchemeImage } from "../utils/schemeImages";

const SERVICE_CATEGORIES = [
  {
    key: "Education",
    name: { en: "Education & Scholarships", kn: "ಶಿಕ್ಷಣ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ", hi: "शिक्षा एवं छात्रवृत्ति" },
    desc: {
      en: "Central NSP, AICTE Pragati & State post-matric scholarships.",
      kn: "ಕೇಂದ್ರ NSP, AICTE ಪ್ರಗತಿ ಮತ್ತು ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು.",
      hi: "केंद्रीय NSP, AICTE प्रगति एवं राज्य छात्रवृत्तियाँ।",
    },
    icon: BookOpenCheck,
  },
  {
    key: "Agriculture",
    name: { en: "Agriculture & Farmers", kn: "ಕೃಷಿ ಮತ್ತು ರೈತರು", hi: "कृषि एवं किसान" },
    desc: {
      en: "PM-KISAN DBT support, crop insurance, and KCC credit.",
      kn: "PM-KISAN ನೆರವು, ಬೆಳೆ ವಿಮೆ ಮತ್ತು KCC ಕೃಷಿ ಸಾಲ.",
      hi: "PM-KISAN सहायता, फसल बीमा और KCC कृषि ऋण।",
    },
    icon: Sprout,
  },
  {
    key: "Employment",
    name: { en: "Employment & Skills", kn: "ಉದ್ಯೋಗ ಮತ್ತು ಕೌಶಲ್ಯ", hi: "रोजगार व कौशल" },
    desc: {
      en: "PMKVY 4.0 training, NAPS apprenticeships & PMEGP.",
      kn: "PMKVY 4.0 ತರಬೇತಿ, NAPS ಮತ್ತು PMEGP ನೆರವು.",
      hi: "PMKVY 4.0 प्रशिक्षण, NAPS और PMEGP सहायता।",
    },
    icon: Briefcase,
  },
  {
    key: "Healthcare",
    name: { en: "Healthcare Coverage", kn: "ಆರೋಗ್ಯ ರಕ್ಷಣೆ", hi: "स्वास्थ्य सुरक्षा" },
    desc: {
      en: "Ayushman Bharat PM-JAY cashless hospital care & 70+ cover.",
      kn: "ಆಯುಷ್ಮಾನ್ ಭಾರತ್ PM-JAY ನಗದು-ರಹಿತ ಚಿಕಿತ್ಸೆ.",
      hi: "आयुष्मान भारत PM-JAY कैशलेस अस्पताल उपचार।",
    },
    icon: HeartPulse,
  },
  {
    key: "Housing",
    name: { en: "Housing & Shelter", kn: "ವಸತಿ ಸೌಲಭ್ಯ", hi: "आवास सहायता" },
    desc: {
      en: "PMAY-Urban & PMAY-Gramin pucca home assistance.",
      kn: "PMAY-ನಗರ ಮತ್ತು PMAY-ಗ್ರಾಮೀಣ ಪಕ್ಕಾ ಮನೆ ನೆರವು.",
      hi: "PMAY-शहरी व PMAY-ग्रामीण पक्का घर अनुदान।",
    },
    icon: Home,
  },
  {
    key: "Women",
    name: { en: "Women & Child Welfare", kn: "ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಕಲ್ಯಾಣ", hi: "महिला एवं बाल कल्याण" },
    desc: {
      en: "Ujjwala LPG, PMMVY maternity aid & Gruha Lakshmi.",
      kn: "ಉಜ್ವಲ LPG, PMMVY ಮತ್ತು ಗೃಹಲಕ್ಷ್ಮಿ ಯೋಜನೆ.",
      hi: "उज्ज्वला एलपीजी, PMMVY और गृहलक्ष्मी योजना।",
    },
    icon: Users,
  },
  {
    key: "Financial",
    name: { en: "Pensions & Social Security", kn: "ಪಿಂಚಣಿ ಮತ್ತು ಸಾಮಾಜಿಕ ಭದ್ರತೆ", hi: "पेंशन एवं सामाजिक सुरक्षा" },
    desc: {
      en: "IGNOAPS senior pensions, Atal Pension & Vayoshri aids.",
      kn: "IGNOAPS ವೃದ್ಧಾಪ್ಯ ಪಿಂಚಣಿ ಮತ್ತು ಅಟಲ್ ಪಿಂಚಣಿ.",
      hi: "IGNOAPS वृद्धावस्था पेंशन और अटल पेंशन।",
    },
    icon: Wallet,
  },
  {
    key: "Skill",
    name: { en: "Civic Certificates & Docs", kn: "ನಾಗರಿಕ ಪ್ರಮಾಣಪತ್ರಗಳು", hi: "नागरिक प्रमाण पत्र" },
    desc: {
      en: "Aadhaar, Ration Card, Income & Caste certificates via official portals.",
      kn: "ಆಧಾರ್, ರೇಷನ್ ಕಾರ್ಡ್, ಆದಾಯ ಮತ್ತು ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಮಾರ್ಗದರ್ಶನ.",
      hi: "आधार, राशन कार्ड, आय और जाति प्रमाण पत्र मार्गदर्शन।",
    },
    icon: Layers,
  },
];

export const LandingPage: React.FC = () => {
  const { user, language, setLanguage } = useAuth();

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#252C29]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#252C29]/10 bg-[#F6F2E9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/">
            <BrandLogo
              variant="dark"
              size="md"
              subtitle={t(language, "taglineShort")}
            />
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/schemes" className="text-sm font-medium text-[#252C29]/80 hover:text-[#173F35] transition-colors">
              {t(language, "navSchemes")}
            </Link>
            <Link to="/eligibility" className="text-sm font-medium text-[#252C29]/80 hover:text-[#173F35] transition-colors">
              {t(language, "navEligibility")}
            </Link>
            <Link to="/assistant" className="text-sm font-medium text-[#252C29]/80 hover:text-[#173F35] transition-colors">
              {t(language, "navAssistant")}
            </Link>
            <Link to="/portals" className="text-sm font-medium text-[#252C29]/80 hover:text-[#173F35] transition-colors">
              {t(language, "navPortals")}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-[10px] border border-[#252C29]/15 bg-white px-2.5 py-1.5 text-xs">
              <Globe className="h-3.5 w-3.5 text-[#173F35]" />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="bg-transparent font-medium text-[#252C29] focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ</option>
                <option value="hi">हिन्दी</option>
              </select>
            </div>
            <Link to={user ? "/dashboard" : "/auth"}>
              <Button size="sm">
                {user ? t(language, "navDashboard") : t(language, "signIn")}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* 1. Editorial Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#173F35]/20 bg-[#D9E9D9]/65 px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#173F35]" />
              <span className="tech-label text-[#102D26]">{t(language, "heroBadge")}</span>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[1.12] text-[#102D26] sm:text-5xl lg:text-[3.35rem]">
              {t(language, "heroTitle")}
            </h1>

            <p className="text-base leading-relaxed text-[#252C29]/80 sm:text-lg">
              {t(language, "heroSubtitle")}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to={user ? "/dashboard" : "/eligibility"}>
                <Button size="lg">
                  {t(language, "getStarted")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/schemes">
                <Button variant="outline" size="lg">
                  <Compass className="h-4 w-4 text-[#173F35]" />
                  {t(language, "exploreSchemes")}
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#252C29]/12 pt-6 text-xs">
              <div>
                <div className="font-display text-2xl font-semibold text-[#102D26]">6</div>
                <div className="text-[#252C29]/70">
                  {tr(language, "Collaborating AI Agents", "ಸಹಕಾರಿ AI ಏಜೆಂಟ್‌ಗಳು", "सहयोगी AI एजेंट")}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-semibold text-[#102D26]">36</div>
                <div className="text-[#252C29]/70">
                  {tr(language, "States & Union Territories", "ರಾಜ್ಯಗಳು ಮತ್ತು ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶಗಳು", "राज्य व केंद्र शासित प्रदेश")}
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-semibold text-[#102D26]">3</div>
                <div className="text-[#252C29]/70">
                  {tr(language, "Languages (EN / KN / HI)", "ಭಾಷೆಗಳು (EN / KN / HI)", "भाषाएँ (EN / KN / HI)")}
                </div>
              </div>
            </div>
          </div>

          {/* Connected Government Services Architectural Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#102D26] p-6 text-white shadow-xl sm:p-8 border border-[#173F35]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B95B]">
                    {tr(language, "Connected Civic Architecture", "ಸಂಪರ್ಕಿತ ನಾಗರಿಕ ವ್ಯವಸ್ಥೆ", "एकीकृत नागरिक सेवा नेटवर्क")}
                  </span>
                  <h2 className="mt-0.5 font-display text-lg font-semibold text-white">
                    {tr(language, "Citizen Journey Blueprint", "ನಾಗರಿಕ ಸೇವಾ ಮಾರ್ಗಸೂಚಿ", "नागरिक सेवा कार्यप्रणाली")}
                  </h2>
                </div>
                <span className="rounded-full border border-[#E8B95B]/40 bg-[#E8B95B]/15 px-3 py-1 font-mono text-[11px] font-medium text-[#E8B95B]">
                  .gov.in Verified
                </span>
              </div>

              {/* Hero Community Welfare Photo */}
              <div className="mt-4 overflow-hidden rounded-2xl border border-white/12 bg-[#173F35]/40">
                <div className="relative h-44 sm:h-52 w-full overflow-hidden">
                  <img
                    src="/images/hero-welfare-desk.jpg"
                    alt={tr(
                      language,
                      "Indian citizens assisted at a SevaSetu community welfare desk",
                      "ಸೇವಾ ಸೇತು ನಾಗರಿಕ ಸೇವಾ ಕೇಂದ್ರದಲ್ಲಿ ಸಹಾಯ ಪಡೆಯುತ್ತಿರುವ ನಾಗರಿಕರು",
                      "सेवा सेतु नागरिक सहायता केंद्र पर सहायता प्राप्त करते नागरिक"
                    )}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#102D26]/90 via-[#102D26]/55 to-transparent px-4 py-2.5 text-[11px] text-white/95">
                    <span className="font-medium">
                      {tr(language, "Community Welfare Desk • Guided Intake", "ನಾಗರಿಕ ಕಲ್ಯಾಣ ಕೇಂದ್ರ • ಮಾರ್ಗದರ್ಶಿತ ನೆರವು", "सामुदायिक कल्याण केंद्र • मार्गदर्शन")}
                    </span>
                    <span className="font-mono text-[#E8B95B]">19+ Verified Schemes</span>
                  </div>
                </div>
              </div>

              {/* Citizen Context Input */}
              <div className="mt-4 rounded-2xl border border-white/12 bg-[#173F35]/60 p-4">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#D9E9D9]/75">
                  <span>{tr(language, "Citizen Query", "ನಾಗರಿಕ ವಿನಂತಿ", "नागरिक प्रश्न")}</span>
                  <span>Karnataka • ₹1.5L</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-white/95">
                  {tr(
                    language,
                    '"Engineering student from Karnataka, annual family income ₹1.5 lakh. Which scholarships and portals apply?"',
                    '"ಕರ್ನಾಟಕದ ಇಂಜಿನಿಯರಿಂಗ್ ವಿದ್ಯಾರ್ಥಿ, ವಾರ್ಷಿಕ ಆದಾಯ ₹1.5 ಲಕ್ಷ. ಯಾವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಲಭ್ಯವಿವೆ?"',
                    '"कर्नाटक से इंजीनियरिंग छात्र, वार्षिक पारिवारिक आय ₹1.5 लाख। कौन सी छात्रवृत्तियाँ लागू होती हैं?"'
                  )}
                </p>
              </div>

              {/* Connected Service Nodes */}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  {
                    step: "01",
                    label: tr(language, "Scheme Discovery", "ಯೋಜನೆ ಅನ್ವೇಷಣೆ", "योजना खोज"),
                    detail: "PM-USP CSSS • Vidyasiri SSP • Pragati",
                    icon: Compass,
                  },
                  {
                    step: "02",
                    label: tr(language, "Eligibility Assessment", "ಅರ್ಹತೆ ಮೌಲ್ಯಮಾಪನ", "पात्रता मूल्यांकन"),
                    detail: "Income < ₹4.5L • PASS (Preliminary)",
                    icon: Scale,
                  },
                  {
                    step: "03",
                    label: tr(language, "Document Intelligence", "ದಾಖಲೆ ಬುದ್ಧಿಮತ್ತೆ", "दस्तावेज़ OCR"),
                    detail: "Income Cert • Caste Cert • Marksheet",
                    icon: FileCheck2,
                  },
                  {
                    step: "04",
                    label: tr(language, "Portal & Alerts", "ಪೋರ್ಟಲ್ ಮತ್ತು ಅಲರ್ಟ್", "पोर्टल व अलर्ट"),
                    detail: "scholarships.gov.in • Deadline Digest",
                    icon: BellRing,
                  },
                ].map(({ step, label, detail, icon: Icon }) => (
                  <div
                    key={step}
                    className="rounded-xl border border-white/10 bg-white/5 p-3.5 transition-colors hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#E8B95B]">NODE {step}</span>
                      <Icon className="h-4 w-4 text-[#D9E9D9]" />
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-white">{label}</div>
                    <div className="mt-0.5 text-xs text-[#D9E9D9]/80">{detail}</div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
                <span className="text-[#D9E9D9]/85">
                  {tr(language, "Try the guided 3-step assessment now", "3-ಹಂತದ ಅರ್ಹತೆ ಮೌಲ್ಯಮಾಪನ ಪ್ರಯತ್ನಿಸಿ", "3-चरणीय पात्रता मूल्यांकन आज़माएँ")}
                </span>
                <Link
                  to="/eligibility"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#E8B95B] hover:underline"
                >
                  {tr(language, "Launch Assessment", "ಮೌಲ್ಯಮಾಪನ ಪ್ರಾರಂಭಿಸಿ", "मूल्यांकन शुरू करें")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Citizen Journey Features */}
      <section className="border-y border-[#252C29]/10 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <span className="tech-label text-[#173F35]">
              {tr(language, "End-to-End Civic Workflow", "ಸಂಪೂರ್ಣ ನಾಗರಿಕ ಸೇವಾ ಪಯಣ", "संपूर्ण नागरिक सेवा यात्रा")}
            </span>
            <h2 className="font-display text-3xl font-semibold text-[#102D26]">
              {tr(language, "One Guided Path from Discovery to Submission", "ಅನ್ವೇಷಣೆಯಿಂದ ಅರ್ಜಿ ಸಲ್ಲಿಕೆಯವರೆಗೆ ಒಂದು ಸ್ಪಷ್ಟ ಮಾರ್ಗ", "खोज से आवेदन तक एक स्पष्ट मार्गदर्शन")}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                title: tr(language, "Discover Schemes", "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ", "योजनाएँ खोजें"),
                desc: tr(
                  language,
                  "Search Central & State schemes by category, state, or plain-language query.",
                  "ವಿಭಾಗ, ರಾಜ್ಯ ಅಥವಾ ಸರಳ ಭಾಷೆಯಲ್ಲಿ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ.",
                  "श्रेणी, राज्य या सरल भाषा में केंद्र व राज्य योजनाएँ खोजें।"
                ),
                to: "/schemes",
              },
              {
                icon: Scale,
                title: tr(language, "Check Eligibility", "ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", "पात्रता जांचें"),
                desc: tr(
                  language,
                  "Guided 3-step assessment evaluates household, income & occupation rules transparently.",
                  "3-ಹಂತದ ಮಾರ್ಗದರ್ಶಿತ ಮೌಲ್ಯಮಾಪನದಿಂದ ಕುಟುಂಬ, ಆದಾಯ ಮತ್ತು ವೃತ್ತಿ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
                  "3-चरणीय मूल्यांकन से परिवार, आय और व्यवसाय मानदंडों की जांच करें।"
                ),
                to: "/eligibility",
              },
              {
                icon: FileCheck2,
                title: tr(language, "Prepare Documents", "ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ", "दस्तावेज़ तैयार करें"),
                desc: tr(
                  language,
                  "Extract fields via OCR, check certificate expiry dates, and spot missing proofs.",
                  "OCR ಮೂಲಕ ವಿವರಗಳನ್ನು ಪಡೆಯಿರಿ, ಅವಧಿ ಮುಕ್ತಾಯ ದಿನಾಂಕ ಮತ್ತು ಬಾಕಿ ದಾಖಲೆಗಳನ್ನು ಗುರುತಿಸಿ.",
                  "OCR से विवरण निकालें, वैधता जांचें और लंबित दस्तावेज़ पहचानें।"
                ),
                to: "/documents",
              },
              {
                icon: Route,
                title: tr(language, "Follow Application Guide", "ಅರ್ಜಿ ಮಾರ್ಗದರ್ಶಿ ಅನುಸರಿಸಿ", "आवेदन मार्गदर्शिका"),
                desc: tr(
                  language,
                  "Step-by-step instructions and verified official portal links for every scheme.",
                  "ಪ್ರತಿ ಯೋಜನೆಗೆ ಹಂತ-ಹಂತದ ವಿಧಾನ ಮತ್ತು ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಲಿಂಕ್‌ಗಳು.",
                  "प्रत्येक योजना के लिए चरण-दर-चरण प्रक्रिया और आधिकारिक पोर्टल लिंक।"
                ),
                to: "/guide",
              },
              {
                icon: ClipboardList,
                title: tr(language, "Track Progress", "ಪ್ರಗತಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ", "प्रगति ट्रैक करें"),
                desc: tr(
                  language,
                  "Maintain citizen-confirmed milestones from preparation through submission.",
                  "ದಾಖಲೆ ಸಿದ್ಧತೆಯಿಂದ ಅರ್ಜಿ ಸಲ್ಲಿಕೆಯವರೆಗೆ ಪ್ರತಿ ಹಂತವನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.",
                  "तैयारी से लेकर जमा करने तक हर चरण की प्रगति सहेजें।"
                ),
                to: "/tracker",
              },
              {
                icon: BellRing,
                title: tr(language, "Receive Notifications", "ಅಧಿಸೂಚನೆಗಳನ್ನು ಪಡೆಯಿರಿ", "सूचनाएँ प्राप्त करें"),
                desc: tr(
                  language,
                  "Automated deadline alerts, scheme circular updates, and incomplete application reminders.",
                  "ಗಡುವು ಜ್ಞಾಪನೆಗಳು, ಯೋಜನೆ ನವೀಕರಣಗಳು ಮತ್ತು ಅಪೂರ್ಣ ಅರ್ಜಿ ಎಚ್ಚರಿಕೆಗಳು.",
                  "अंतिम तिथि अनुस्मारक, योजना अपडेट और अधूरे आवेदन अलर्ट।"
                ),
                to: "/notifications",
              },
            ].map(({ icon: Icon, title, desc, to }) => (
              <Link
                key={title}
                to={to}
                className="group rounded-2xl border border-[#252C29]/10 bg-[#F6F2E9]/50 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#173F35]/30 hover:bg-white hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#173F35] text-[#E8B95B]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-[#102D26] group-hover:text-[#173F35]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#252C29]/75">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="tech-label text-[#D98252]">
            {tr(language, "How It Works", "ಕಾರ್ಯವಿಧಾನ", "यह कैसे काम करता है")}
          </span>
          <h2 className="font-display text-3xl font-semibold text-[#102D26]">
            {tr(language, "Designed for Clarity at Every Step", "ಪ್ರತಿ ಹಂತದಲ್ಲೂ ಸರಳ ಮತ್ತು ಸ್ಪಷ್ಟ ಅನುಭವ", "हर चरण में सरलता और स्पष्टता")}
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "STEP 01",
              title: tr(language, "Share Your Household Profile", "ನಿಮ್ಮ ಕುಟುಂಬದ ವಿವರ ನೀಡಿ", "अपना परिवार विवरण साझा करें"),
              desc: tr(
                language,
                "Complete a 3-step guided assessment or converse naturally with our multilingual AI Assistant.",
                "3-ಹಂತದ ಮಾರ್ಗದರ್ಶಿತ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಳಿಸಿ ಅಥವಾ AI ಸಹಾಯಕನೊಂದಿಗೆ ಮಾತನಾಡಿ.",
                "3-चरणीय पात्रता मूल्यांकन भरें या हमारे बहुभाषी AI सहायक से बात करें।"
              ),
            },
            {
              step: "STEP 02",
              title: tr(language, "Review Preliminary Matches", "ಪ್ರಾಥಮಿಕ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ", "प्रारंभिक मिलान की समीक्षा करें"),
              desc: tr(
                language,
                "See schemes categorized transparently into Potentially Eligible, More Info Needed, or Criteria Not Met.",
                "ಅರ್ಹರಾಗಬಹುದು, ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯ ಅಥವಾ ಮಾನದಂಡ ಪೂರೈಸಿಲ್ಲ ಎಂಬ ಸ್ಪಷ್ಟ ಫಲಿತಾಂಶ ನೋಡಿ.",
                "संभावित पात्र, अतिरिक्त जानकारी आवश्यक या मानदंड अपूर्ण में स्पष्ट परिणाम देखें।"
              ),
            },
            {
              step: "STEP 03",
              title: tr(language, "Verify Docs & Apply Officially", "ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ", "दस्तावेज़ जांचें और आवेदन करें"),
              desc: tr(
                language,
                "Validate documents with OCR, follow the step-by-step Application Guide, and submit on official portals.",
                "OCR ನಿಂದ ದಾಖಲೆ ಪರಿಶೀಲಿಸಿ, ಅರ್ಜಿ ಮಾರ್ಗದರ್ಶಿ ಅನುಸರಿಸಿ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಸಲ್ಲಿಸಿ.",
                "OCR से दस्तावेज़ जांचें, आवेदन मार्गदर्शिका का पालन करें और आधिकारिक पोर्टल पर जमा करें।"
              ),
            },
          ].map((item) => (
            <Card key={item.step} interactive>
              <CardContent className="space-y-3">
                <span className="font-mono text-xs font-semibold text-[#D98252]">{item.step}</span>
                <h3 className="font-display text-xl font-semibold text-[#102D26]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[#252C29]/75">{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. AI-Powered Multi-Agent Assistance */}
      <section className="border-y border-[#252C29]/10 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="tech-label text-[#173F35]">
                {tr(language, "Agentic AI Orchestration", "ಏಜೆಂಟಿಕ್ AI ಸಂಯೋಜನೆ", "एजेंटिक AI समन्वय")}
              </span>
              <h2 className="font-display text-3xl font-semibold text-[#102D26]">
                {tr(language, "Six Specialized Civic Agents Working Together", "ಒಟ್ಟಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುವ ಆರು ವಿಶೇಷ ನಾಗರಿಕ ಏಜೆಂಟ್‌ಗಳು", "नागरिक सहायता के लिए 6 विशेषज्ञ AI एजेंट")}
              </h2>
            </div>
            <Link to="/assistant">
              <Button variant="secondary">
                <Bot className="h-4 w-4" />
                {tr(language, "Open AI Assistant", "AI ಸಹಾಯಕ ತೆರೆಯಿರಿ", "AI सहायक खोलें")}
              </Button>
            </Link>
          </div>

          <AgentActivityPanel compact />
        </div>
      </section>

      {/* 5. Service Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <span className="tech-label text-[#173F35]">
              {tr(language, "Welfare & Service Domains", "ಕಲ್ಯಾಣ ಮತ್ತು ಸೇವಾ ವಿಭಾಗಗಳು", "कल्याण एवं सेवा क्षेत्र")}
            </span>
            <h2 className="font-display text-3xl font-semibold text-[#102D26]">
              {tr(language, "Browse Verified Citizen Services", "ಪರಿಶೀಲಿಸಿದ ನಾಗರಿಕ ಸೇವೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ", "सत्यापित नागरिक सेवाएँ ब्राउज़ करें")}
            </h2>
          </div>
          <Link to="/schemes" className="text-sm font-semibold text-[#173F35] hover:underline inline-flex items-center gap-1">
            {tr(language, "View all schemes", "ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ", "सभी योजनाएँ देखें")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map(({ key, name, desc, icon: Icon }) => {
            const visual = getSchemeImage(key, name.en);
            return (
              <Link
                key={key}
                to={`/schemes?category=${encodeURIComponent(key)}`}
                className="group overflow-hidden rounded-2xl border border-[#252C29]/10 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#173F35]/30 hover:shadow-md flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F6F2E9]">
                  <img
                    src={visual.src}
                    alt={visual.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#102D26]/90 text-[#E8B95B] shadow-xs backdrop-blur-xs">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#102D26] group-hover:text-[#173F35]">
                      {name[language]}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#252C29]/70">{desc[language]}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#173F35]">
                    {tr(language, "Explore domain", "ವಿಭಾಗ ನೋಡಿ", "योजनाएँ देखें")}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. Trust & Transparency */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#173F35]/15 bg-[#102D26] p-8 text-white lg:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-5">
              <Badge variant="saffron">
                <ShieldCheck className="h-3.5 w-3.5" />
                {tr(language, "Trust & Transparency", "ನಂಬಿಕೆ ಮತ್ತು ಪಾರದರ್ಶಕತೆ", "विश्वास एवं पारदर्शिता")}
              </Badge>
              <h2 className="font-display text-3xl font-semibold text-white">
                {tr(
                  language,
                  "Preliminary AI Guidance, Never Unverified Promises",
                  "ಪ್ರಾಥಮಿಕ AI ಮಾರ್ಗದರ್ಶನ, ಅಧಿಕೃತ ಮೂಲಗಳೊಂದಿಗೆ",
                  "सत्यापित आधिकारिक स्रोतों पर आधारित प्रारंभिक मार्गदर्शन"
                )}
              </h2>
              <p className="text-sm leading-relaxed text-[#D9E9D9]/85">
                {tr(
                  language,
                  "Every scheme recommendation and eligibility check cites published government criteria and official portals. SevaSetu AI never acts as an official approval authority.",
                  "ಪ್ರತಿ ಶಿಫಾರಸು ಮತ್ತು ಅರ್ಹತಾ ಪರಿಶೀಲನೆಯು ಪ್ರಕಟಿತ ಸರ್ಕಾರಿ ನಿಯಮಗಳು ಮತ್ತು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳನ್ನು ಉಲ್ಲೇಖಿಸುತ್ತದೆ.",
                  "प्रत्येक योजना अनुशंसा और पात्रता जांच प्रकाशित सरकारी नियमों व आधिकारिक पोर्टल का हवाला देती है।"
                )}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7 text-sm">
              {[
                tr(
                  language,
                  "Verified .gov.in and .nic.in portal citations on every scheme.",
                  "ಪ್ರತಿ ಯೋಜನೆಗೂ ಪರಿಶೀಲಿಸಿದ .gov.in ಮತ್ತು .nic.in ಉಲ್ಲೇಖಗಳು.",
                  "प्रत्येक योजना पर सत्यापित .gov.in और .nic.in लिंक।"
                ),
                tr(
                  language,
                  "Missing profile attributes remain 'More Info Needed' — never guessed.",
                  "ನೀಡದ ವಿವರಗಳನ್ನು ಎಂದಿಗೂ ಊಹಿಸುವುದಿಲ್ಲ — ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಲಾಗುತ್ತದೆ.",
                  "अधूरी जानकारी का कभी अनुमान नहीं लगाया जाता।"
                ),
                tr(
                  language,
                  "OCR extracts text for convenience only; never fakes authentication.",
                  "OCR ಕೇವಲ ಸಹಾಯಕ್ಕಾಗಿ; ದಾಖಲೆಗಳನ್ನು ಅಧಿಕೃತವಾಗಿ ದೃಢೀಕರಿಸುವುದಿಲ್ಲ.",
                  "OCR केवल सुविधा के लिए है; आधिकारिक प्रमाणीकरण का दावा नहीं करता।"
                ),
                tr(
                  language,
                  "No Aadhaar OTPs, PINs, or bank passwords required; delete data anytime.",
                  "ಆಧಾರ್ OTP, PIN ಅಥವಾ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ.",
                  "आधार OTP, PIN या बैंक पासवर्ड कभी नहीं मांगा जाता।"
                ),
              ].map((rule) => (
                <div
                  key={rule}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#173F35]/60 p-4"
                >
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#E8B95B]" />
                  <span className="text-xs leading-relaxed text-[#D9E9D9]">{rule}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-[#252C29]/12 bg-white py-10 text-xs text-[#252C29]/70">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1">
            <BrandLogo variant="dark" size="sm" subtitle={t(language, "tagline")} />
          </div>
          <div className="flex flex-wrap gap-5 font-medium text-[#102D26]">
            <Link to="/schemes" className="hover:text-[#173F35] hover:underline">{t(language, "navSchemes")}</Link>
            <Link to="/eligibility" className="hover:text-[#173F35] hover:underline">{t(language, "navEligibility")}</Link>
            <Link to="/documents" className="hover:text-[#173F35] hover:underline">{t(language, "navDocuments")}</Link>
            <Link to="/guide" className="hover:text-[#173F35] hover:underline">{t(language, "navGuide")}</Link>
            <Link to="/notifications" className="hover:text-[#173F35] hover:underline">{t(language, "navNotifications")}</Link>
            <Link to="/settings" className="hover:text-[#173F35] hover:underline">{t(language, "navSettings")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
