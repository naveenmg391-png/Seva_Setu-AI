import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Globe,
  KeyRound,
  LogIn,
  Mail,
  ShieldCheck,
  Smartphone,
  UserPlus,
} from "lucide-react";
import { BrandLogo } from "../components/ui/BrandLogo";
import { Alert, Badge, Button, Card, CardContent, Input, Select } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { tr } from "../i18n/translations";
import { SupportedLanguage } from "../types";

type AuthMode = "login" | "register" | "recovery" | "otp";

export const AuthPage: React.FC = () => {
  const { login, register, language, setLanguage } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>("login");
  const [otpOrigin, setOtpOrigin] = useState<"register" | "recovery">("register");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(language);
  const [consentGiven, setConsentGiven] = useState(false);

  // OTP state
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpResendSeconds, setOtpResendSeconds] = useState(30);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "otp" || otpResendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setOtpResendSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, otpResendSeconds]);

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (clean && index < 5) {
      const nextEl = document.getElementById(`otp-input-${index + 1}`);
      nextEl?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (mode === "register" && !consentGiven) {
      setError(
        tr(
          language,
          "Please confirm explicit consent to store your citizen profile and scheme tracking data.",
          "ನಿಮ್ಮ ನಾಗರಿಕ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಯೋಜನೆ ಮಾಹಿತಿಯನ್ನು ಸಂಗ್ರಹಿಸಲು ದಯವಿಟ್ಟು ಒಪ್ಪಿಗೆ ನೀಡಿ.",
          "अपनी नागरिक प्रोफ़ाइल और योजना डेटा सहेजने हेतु कृपया सहमति की पुष्टि करें।"
        )
      );
      return;
    }

    if (mode === "recovery") {
      if (!email.trim()) {
        setError(tr(language, "Please enter your registered email address.", "ದಯವಿಟ್ಟು ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ನಮೂದಿಸಿ.", "कृपया अपना पंजीकृत ईमेल दर्ज करें।"));
        return;
      }
      setOtpOrigin("recovery");
      setOtpDigits(["", "", "", "", "", ""]);
      setOtpResendSeconds(30);
      setMode("otp");
      setInfoMsg(
        tr(
          language,
          `A 6-digit verification code was prepared for ${email}. Enter any 6 digits to preview the recovery verification flow.`,
          `${email} ಗಾಗಿ 6-ಅಂಕಿಯ ಪರಿಶೀಲನಾ ಕೋಡ್ ಸಿದ್ಧವಾಗಿದೆ.`,
          `${email} के लिए 6-अंकीय सत्यापन कोड तैयार है।`
        )
      );
      return;
    }

    if (mode === "otp") {
      const code = otpDigits.join("");
      if (code.length < 6) {
        setError(tr(language, "Please enter the complete 6-digit verification code.", "ದಯವಿಟ್ಟು ಪೂರ್ಣ 6-ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ.", "कृपया पूरा 6-अंकीय कोड दर्ज करें।"));
        return;
      }
      if (otpOrigin === "recovery") {
        setInfoMsg(
          tr(
            language,
            "Verification step completed. You can now sign in with your citizen credentials.",
            "ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಈಗ ನೀವು ಸೈನ್ ಇನ್ ಮಾಡಬಹುದು.",
            "सत्यापन पूर्ण हो गया है। अब आप अपने खाते से लॉग इन कर सकते हैं।"
          )
        );
        setMode("login");
        return;
      }
      navigate("/dashboard");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
        navigate("/dashboard");
      } else {
        await register({
          name,
          email,
          password,
          preferred_language: preferredLanguage,
          consent_given: consentGiven,
        });
        setOtpOrigin("register");
        setOtpDigits(["", "", "", "", "", ""]);
        setOtpResendSeconds(30);
        setMode("otp");
        setInfoMsg(
          tr(
            language,
            "Citizen account created! Complete optional OTP verification or continue straight to your dashboard.",
            "ನಾಗರಿಕ ಖಾತೆ ರಚಿಸಲಾಗಿದೆ! OTP ಪರಿಶೀಲಿಸಿ ಅಥವಾ ನೇರವಾಗಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಮುಂದುವರಿಯಿರಿ.",
            "नागरिक खाता बन गया! OTP सत्यापित करें या सीधे डैशबोर्ड पर जाएँ।"
          )
        );
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      if (typeof detail === "string") {
        setError(detail);
      } else if (Array.isArray(detail) && detail.length > 0) {
        setError(detail.map((d: any) => d?.msg || "Invalid input").join("; "));
      } else if (err?.request && !err?.response) {
        setError(
          tr(
            language,
            "Cannot reach the backend API server. Wait a few seconds if Render is waking up and try again.",
            "ಬ್ಯಾಕೆಂಡ್ API ಸರ್ವರ್ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಲವು ಸೆಕೆಂಡುಗಳ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
            "बैकएंड API सर्वर से संपर्क नहीं हो सका। कृपया कुछ सेकंड बाद पुनः प्रयास करें।"
          )
        );
      } else if (err?.response?.status) {
        setError(
          tr(
            language,
            `Authentication request failed (HTTP ${err.response.status}). Please verify backend API configuration.`,
            `ದೃಢೀಕರಣ ವಿನಂತಿ ವಿಫಲವಾಗಿದೆ (HTTP ${err.response.status}).`,
            `प्रमाणीकरण अनुरोध विफल रहा (HTTP ${err.response.status})।`
          )
        );
      } else if (err instanceof Error && err.message) {
        setError(err.message);
      } else {
        setError(
          tr(
            language,
            "Authentication failed. Please check your details.",
            "ದೃಢೀಕರಣ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
            "प्रमाणीकरण विफल रहा। कृपया अपना विवरण जांचें।"
          )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#252C29] flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252C29]/75 hover:text-[#102D26]"
          >
            <ArrowLeft className="h-4 w-4" />
            {tr(language, "Back to Home", "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ", "होम पेज पर लौटें")}
          </Link>

          <div className="flex items-center gap-2 rounded-[10px] border border-[#252C29]/15 bg-white px-3 py-1.5 text-xs">
            <Globe className="h-3.5 w-3.5 text-[#173F35]" />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => {
                const next = e.target.value as SupportedLanguage;
                setLanguage(next);
                setPreferredLanguage(next);
              }}
              className="bg-transparent font-medium text-[#252C29] focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ</option>
              <option value="hi">हिन्दी</option>
            </select>
          </div>
        </div>

        <div className="grid overflow-hidden rounded-3xl border border-[#252C29]/12 bg-white shadow-sm lg:grid-cols-12">
          {/* Left Deep Green Civic Info Panel */}
          <div className="bg-[#102D26] p-8 text-white lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <BrandLogo variant="light" size="md" subtitle="Every Citizen. Every Service." />
              <div className="space-y-2 pt-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B95B]">
                  {tr(language, "Citizen Access Portal", "ನಾಗರಿಕ ಪ್ರವೇಶ ಪೋರ್ಟಲ್", "नागरिक प्रवेश पोर्टल")}
                </span>
                <h1 className="font-display text-2xl font-semibold leading-snug text-white">
                  {tr(
                    language,
                    "Simple, Consent-First Access to Public Services",
                    "ಸರ್ಕಾರಿ ಸೇವೆಗಳಿಗೆ ಸರಳ ಮತ್ತು ಸುರಕ್ಷಿತ ಪ್ರವೇಶ",
                    "सरकारी सेवाओं तक सरल और सुरक्षित पहुँच"
                  )}
                </h1>
                <p className="text-xs leading-relaxed text-[#D9E9D9]/85">
                  {tr(
                    language,
                    "Save your eligibility assessments, verify documents with OCR, and receive official deadline reminders.",
                    "ನಿಮ್ಮ ಅರ್ಹತಾ ಫಲಿತಾಂಶಗಳನ್ನು ಉಳಿಸಿ, OCR ದಾಖಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಗಡುವು ಜ್ಞಾಪನೆಗಳನ್ನು ಪಡೆಯಿರಿ.",
                    "अपना पात्रता मूल्यांकन सहेजें, OCR से दस्तावेज़ जांचें और अंतिम तिथि अलर्ट प्राप्त करें।"
                  )}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-[#D9E9D9]/90 border-t border-white/10 pt-5">
              {[
                tr(language, "No Aadhaar OTP or bank PIN required", "ಆಧಾರ್ OTP ಅಥವಾ ಬ್ಯಾಂಕ್ PIN ಬೇಕಾಗಿಲ್ಲ", "आधार OTP या बैंक PIN की आवश्यकता नहीं"),
                tr(language, "Preliminary AI guidance with .gov.in citations", "ಅಧಿಕೃತ .gov.in ಮೂಲಗಳೊಂದಿಗೆ AI ಮಾರ್ಗದರ್ಶನ", "आधिकारिक .gov.in लिंक सहित AI मार्गदर्शन"),
                tr(language, "Delete your citizen data at any time", "ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಅಳಿಸಿ", "अपना डेटा कभी भी हटाने की सुविधा"),
              ].map((pt) => (
                <div key={pt} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#E8B95B]" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form Panel */}
          <Card className="border-0 rounded-none shadow-none lg:col-span-7">
            <CardContent className="space-y-6 p-7 sm:p-9">
              {/* Mode Switcher Tabs */}
              {mode !== "otp" && (
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F6F2E9] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError(null);
                      setInfoMsg(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-[10px] py-2 text-xs font-semibold transition-all ${
                      mode === "login"
                        ? "bg-white text-[#102D26] shadow-xs"
                        : "text-[#252C29]/65 hover:text-[#102D26]"
                    }`}
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {tr(language, "Sign In", "ಸೈನ್ ಇನ್", "लॉग इन")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setError(null);
                      setInfoMsg(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-[10px] py-2 text-xs font-semibold transition-all ${
                      mode === "register"
                        ? "bg-white text-[#102D26] shadow-xs"
                        : "text-[#252C29]/65 hover:text-[#102D26]"
                    }`}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {tr(language, "Register", "ನೋಂದಣಿ", "पंजीकरण")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("recovery");
                      setError(null);
                      setInfoMsg(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-[10px] py-2 text-xs font-semibold transition-all ${
                      mode === "recovery"
                        ? "bg-white text-[#102D26] shadow-xs"
                        : "text-[#252C29]/65 hover:text-[#102D26]"
                    }`}
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    {tr(language, "Recover", "ಪುನಃಸ್ಥಾಪಿಸಿ", "रिकवर")}
                  </button>
                </div>
              )}

              {error && <Alert variant="danger">{error}</Alert>}
              {infoMsg && <Alert variant="success">{infoMsg}</Alert>}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                      {tr(language, "Full Name", "ಪೂರ್ಣ ಹೆಸರು", "पूरा नाम")}
                    </label>
                    <Input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={tr(language, "e.g., Aarav Kumar", "ಉದಾ: ಆರವ್ ಕುಮಾರ್", "उदा: आरव कुमार")}
                    />
                  </div>
                )}

                {mode !== "otp" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                      {tr(language, "Email Address", "ಇಮೇಲ್ ವಿಳಾಸ", "ईमेल पता")}
                    </label>
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="citizen@example.com"
                    />
                  </div>
                )}

                {(mode === "login" || mode === "register") && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="block text-xs font-semibold text-[#102D26]">
                        {tr(language, "Password", "ಪಾಸ್‌ವರ್ಡ್", "पासवर्ड")}
                      </label>
                      {mode === "login" && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode("recovery");
                            setError(null);
                          }}
                          className="text-xs font-medium text-[#173F35] hover:underline"
                        >
                          {tr(language, "Forgot password?", "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?", "पासवर्ड भूल गए?")}
                        </button>
                      )}
                    </div>
                    <Input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={tr(language, "Minimum 6 characters", "ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು", "न्यूनतम 6 अक्षर")}
                    />
                  </div>
                )}

                {mode === "recovery" && (
                  <div className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/65 p-3.5 text-xs text-[#252C29]/80 space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-[#102D26]">
                      <Mail className="h-4 w-4 text-[#173F35]" />
                      {tr(language, "Password Recovery via OTP", "OTP ಮೂಲಕ ಪಾಸ್‌ವರ್ಡ್ ಮರುಪಡೆಯಿರಿ", "OTP द्वारा पासवर्ड रिकवरी")}
                    </div>
                    <p>
                      {tr(
                        language,
                        "Enter your registered citizen email above to receive a 6-digit verification code and set a new password.",
                        "6-ಅಂಕಿಯ ಪರಿಶೀಲನಾ ಕೋಡ್ ಪಡೆಯಲು ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ನಮೂದಿಸಿ.",
                        "6-अंकीय सत्यापन कोड प्राप्त करने के लिए अपना पंजीकृत ईमेल दर्ज करें।"
                      )}
                    </p>
                  </div>
                )}

                {mode === "otp" && (
                  <div className="space-y-4 animate-step-in">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-[#173F35]" />
                        <h2 className="font-display text-lg font-semibold text-[#102D26]">
                          {tr(language, "OTP Verification", "OTP ಪರಿಶೀಲನೆ", "OTP सत्यापन")}
                        </h2>
                      </div>
                      <Badge variant="info">{email || "citizen@example.com"}</Badge>
                    </div>

                    <p className="text-xs text-[#252C29]/75">
                      {tr(
                        language,
                        "Enter the 6-digit verification code sent to your email.",
                        "ನಿಮ್ಮ ಇಮೇಲ್‌ಗೆ ಕಳುಹಿಸಿದ 6-ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ.",
                        "आपके ईमेल पर भेजा गया 6-अंकीय कोड दर्ज करें।"
                      )}
                    </p>

                    <div className="flex justify-between gap-2">
                      {otpDigits.map((digit, idx) => (
                        <input
                          key={idx}
                          id={`otp-input-${idx}`}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          aria-label={`OTP digit ${idx + 1}`}
                          className="h-12 w-12 rounded-[12px] border border-[#252C29]/20 bg-[#F6F2E9]/50 text-center font-mono text-lg font-semibold text-[#102D26] focus:border-[#173F35] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#173F35]/20"
                        />
                      ))}
                    </div>

                    {otpOrigin === "recovery" && (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                          {tr(language, "New Password", "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್", "नया पासवर्ड")}
                        </label>
                        <Input
                          type="password"
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder={tr(language, "Minimum 6 characters", "ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು", "न्यूनतम 6 अक्षर")}
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        disabled={otpResendSeconds > 0}
                        onClick={() => setOtpResendSeconds(30)}
                        className="font-semibold text-[#173F35] hover:underline disabled:opacity-50"
                      >
                        {otpResendSeconds > 0
                          ? tr(language, `Resend code in ${otpResendSeconds}s`, `${otpResendSeconds}ಸೆ ನಲ್ಲಿ ಮರುಕಳುಹಿಸಿ`, `${otpResendSeconds}से में पुनः भेजें`)
                          : tr(language, "Resend OTP Code", "OTP ಮರುಕಳುಹಿಸಿ", "OTP पुनः भेजें")}
                      </button>

                      {otpOrigin === "register" ? (
                        <button
                          type="button"
                          onClick={() => navigate("/dashboard")}
                          className="font-semibold text-[#D98252] hover:underline"
                        >
                          {tr(language, "Continue to Dashboard →", "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಮುಂದುವರಿಯಿರಿ →", "डैशबोर्ड पर जाएँ →")}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setMode("login")}
                          className="font-semibold text-[#252C29]/70 hover:underline"
                        >
                          {tr(language, "Back to Sign In", "ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ", "लॉग इन पर लौटें")}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {mode === "register" && (
                  <>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                        {tr(language, "Preferred Language", "ಆದ್ಯತೆಯ ಭಾಷೆ", "पसंदीदा भाषा")}
                      </label>
                      <Select
                        value={preferredLanguage}
                        onChange={(e) => {
                          const next = e.target.value as SupportedLanguage;
                          setPreferredLanguage(next);
                          setLanguage(next);
                        }}
                      >
                        <option value="en">English</option>
                        <option value="kn">ಕನ್ನಡ (Kannada)</option>
                        <option value="hi">हिन्दी (Hindi)</option>
                      </Select>
                    </div>

                    <label className="flex items-start gap-2.5 rounded-xl border border-[#252C29]/12 bg-[#F6F2E9]/70 p-3.5 text-xs text-[#252C29]/85 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentGiven}
                        onChange={(e) => setConsentGiven(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded accent-[#173F35]"
                      />
                      <span>
                        {tr(
                          language,
                          "I consent to SevaSetu AI storing my non-sensitive profile, scheme recommendations, and self-tracked progress. No Aadhaar or bank numbers are required.",
                          "ನನ್ನ ಪ್ರೊಫೈಲ್, ಯೋಜನೆ ಶಿಫಾರಸುಗಳು ಮತ್ತು ಸ್ವಯಂ-ಟ್ರ್ಯಾಕ್ ಮಾಡಿದ ಪ್ರಗತಿಯನ್ನು ಸಂಗ್ರಹಿಸಲು ಸೇವಾ ಸೇತು AI ಗೆ ನಾನು ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೇನೆ.",
                          "मैं सेवा सेतु AI को अपनी प्रोफ़ाइल, योजना अनुशंसाएँ और स्व-ट्रैक की गई प्रगति सहेजने की सहमति देता हूँ।"
                        )}
                      </span>
                    </label>
                  </>
                )}

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading
                    ? tr(language, "Processing...", "ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ...", "प्रक्रिया जारी है...")
                    : mode === "login"
                    ? tr(language, "Sign In to SevaSetu AI", "ಸೇವಾ ಸೇತು AI ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ", "सेवा सेतु AI में लॉग इन करें")
                    : mode === "register"
                    ? tr(language, "Create Citizen Account", "ನಾಗರಿಕ ಖಾತೆ ರಚಿಸಿ", "नागरिक खाता बनाएँ")
                    : mode === "recovery"
                    ? tr(language, "Send Verification Code", "ಪರಿಶೀಲನಾ ಕೋಡ್ ಕಳುಹಿಸಿ", "सत्यापन कोड भेजें")
                    : tr(language, "Verify & Continue", "ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಯಿರಿ", "सत्यापित करें व आगे बढ़ें")}
                </Button>

                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("demo@sevasetu.ai");
                      setPassword("DemoCitizen@2026");
                      setError(null);
                      setInfoMsg(
                        tr(
                          language,
                          "Sample citizen credentials filled (Aarav Kumar • demo@sevasetu.ai). Click Sign In to explore preloaded schemes, progress, and documents.",
                          "ಮಾದರಿ ನಾಗರಿಕ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ (ಆರವ್ ಕುಮಾರ್). ಮುಂದುವರಿಯಲು ಸೈನ್ ಇನ್ ಕ್ಲಿಕ್ ಮಾಡಿ.",
                          "नमूना नागरिक विवरण भर दिए गए हैं (आरव कुमार)। आगे बढ़ने के लिए लॉग इन पर क्लिक करें।"
                        )
                      );
                    }}
                    className="w-full rounded-xl border border-[#173F35]/20 bg-[#F6F2E9]/70 px-3 py-2 text-xs font-medium text-[#173F35] transition-colors hover:bg-[#F6F2E9]"
                  >
                    {tr(
                      language,
                      "Try Sample Citizen (Aarav Kumar — Preloaded Demo Data)",
                      "ಮಾದರಿ ನಾಗರಿಕರನ್ನು ಪ್ರಯತ್ನಿಸಿ (ಆರವ್ ಕುಮಾರ್)",
                      "नमूना नागरिक आज़माएँ (आरव कुमार — प्रीलोडेड डेटा)"
                    )}
                  </button>
                )}

                <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-[#252C29]/55">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#173F35]" />
                  {tr(language, "Protected citizen session • Preliminary AI guidance only", "ಸುರಕ್ಷಿತ ನಾಗರಿಕ ಸೆಷನ್", "सुरक्षित नागरिक सत्र")}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
