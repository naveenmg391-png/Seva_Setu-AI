import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bell, CheckCircle2, History, Mail, RefreshCw, Send } from "lucide-react";
import { api } from "../api/client";
import { AppShell } from "../components/layout/AppShell";
import { Alert, Badge, Button, Card, CardContent, CardHeader, Select, Skeleton } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { tr } from "../i18n/translations";
import {
  NotificationFrequency,
  NotificationLogItem,
  NotificationPreference,
  TestEmailResult,
} from "../types";

export const NotificationSettingsPage: React.FC = () => {
  const { user, language } = useAuth();
  const [prefs, setPrefs] = useState<NotificationPreference | null>(null);
  const [history, setHistory] = useState<NotificationLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<TestEmailResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (refreshStatus = false) => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const [prefRes, histRes] = await Promise.all([
        api.get<NotificationPreference>("/api/notifications/preferences"),
        api.get<NotificationLogItem[]>("/api/notifications/history", {
          params: refreshStatus ? { refresh: true } : undefined,
        }),
      ]);
      setPrefs(prefRes.data);
      setHistory(histRes.data);
    } catch {
      setError(
        tr(
          language,
          "Unable to load notification preferences.",
          "ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
          "सूचना प्राथमिकताएँ लोड नहीं की जा सकीं।"
        )
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prefs) return;
    setSaving(true);
    setStatusMsg(null);
    setError(null);
    try {
      const res = await api.put<NotificationPreference>("/api/notifications/preferences", {
        email_enabled: prefs.email_enabled,
        new_scheme_alerts: prefs.new_scheme_alerts,
        scheme_update_alerts: prefs.scheme_update_alerts,
        deadline_reminders: prefs.deadline_reminders,
        incomplete_application_reminders: prefs.incomplete_application_reminders,
        preferred_frequency: prefs.preferred_frequency,
      });
      setPrefs(res.data);
      setStatusMsg(
        tr(
          language,
          "Notification preferences saved.",
          "ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
          "सूचना प्राथमिकताएँ सहेजी गईं।"
        )
      );
    } catch {
      setError(
        tr(
          language,
          "Failed to update notification preferences.",
          "ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಲು ವಿಫಲವಾಗಿದೆ.",
          "सूचना प्राथमिकताएँ सहेजने में विफल।"
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    setTesting(true);
    setError(null);
    setTestResult(null);
    try {
      const res = await api.post<TestEmailResult>("/api/notifications/test-email");
      setTestResult(res.data);
      await loadData();
    } catch {
      setError(
        tr(
          language,
          "Could not trigger test notification email.",
          "ಪರೀಕ್ಷಾ ಇಮೇಲ್ ಕಳುಹಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
          "टेस्ट ईमेल भेजा नहीं जा सका।"
        )
      );
    } finally {
      setTesting(false);
    }
  };

  if (!user) {
    return (
      <AppShell>
        <Card>
          <CardContent className="py-14 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#102D26] text-[#E8B95B]">
              <Bell className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#102D26]">
              {tr(
                language,
                "Sign In to Manage Notification Preferences",
                "ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳನ್ನು ನಿರ್ವಹಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ",
                "सूचना प्राथमिकताएँ प्रबंधित करने के लिए लॉग इन करें"
              )}
            </h1>
            <Link to="/auth">
              <Button>{tr(language, "Sign In / Register", "ಸೈನ್ ಇನ್ / ನೋಂದಣಿ", "लॉग इन / पंजीकरण")}</Button>
            </Link>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-1">
        <Link to="/notifications" className="inline-flex items-center gap-1 text-xs font-semibold text-[#173F35] hover:underline mb-1">
          <ArrowLeft className="h-3.5 w-3.5" />
          {tr(language, "Back to Notification Center", "ಅಧಿಸೂಚನೆ ಕೇಂದ್ರಕ್ಕೆ ಹಿಂತಿರುಗಿ", "सूचना केंद्र पर लौटें")}
        </Link>
        <h1 className="font-display text-3xl font-semibold text-[#102D26] flex items-center gap-2.5">
          <Bell className="h-7 w-7 text-[#173F35]" />
          {tr(language, "Notification & Email Settings", "ಅಧಿಸೂಚನೆ ಮತ್ತು ಇಮೇಲ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು", "सूचना व ईमेल सेटिंग्स")}
        </h1>
        <p className="text-sm text-[#252C29]/75">
          {tr(
            language,
            "Configure email preferences for scheme announcements, deadline updates, and incomplete application reminders.",
            "ಹೊಸ ಯೋಜನೆಗಳು, ಗಡುವು ನವೀಕರಣಗಳು ಮತ್ತು ಅಪೂರ್ಣ ಅರ್ಜಿ ಜ್ಞಾಪನೆಗಳ ಇಮೇಲ್ ಆದ್ಯತೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ.",
            "नई योजना घोषणाओं, समय-सीमा अपडेट और अधूरे आवेदन अनुस्मारकों के लिए ईमेल प्राथमिकताएँ सेट करें।"
          )}
        </p>
      </div>

      {statusMsg && <Alert variant="success">{statusMsg}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {prefs && !prefs.email_provider_configured && (
        <Alert variant="warning">
          <div className="font-semibold">
            {tr(
              language,
              "External Outbound Email Not Configured Yet (In-App Mode Active)",
              "ಬಾಹ್ಯ ಇಮೇಲ್ ಪೂರೈಕೆದಾರ ಸೆಟ್ ಆಗಿಲ್ಲ (ಇನ್-ಆ್ಯಪ್ ಮೋಡ್ ಸಕ್ರಿಯ)",
              "बाहरी ईमेल प्रदाता अभी कॉन्फ़िगर नहीं है (इन-ऐप मोड सक्रिय)"
            )}
          </div>
          <div className="text-xs mt-1 space-y-1.5">
            <p>
              {tr(
                language,
                "SevaSetu AI never fakes email delivery. Configure Gmail SMTP, Brevo, or Resend credentials in .env to send live inbox emails:",
                "ನಿಜವಾದ ಇಮೇಲ್ ಕಳುಹಿಸಲು .env ಫೈಲ್‌ನಲ್ಲಿ Gmail SMTP, Brevo ಅಥವಾ Resend ವಿವರಗಳನ್ನು ಸೇರಿಸಿ:",
                "वास्तविक ईमेल भेजने के लिए .env में Gmail SMTP, Brevo या Resend विवरण जोड़ें:"
              )}
            </p>
            <code className="block rounded-lg bg-white/70 px-3 py-1.5 font-mono text-[11px] text-[#78350F]">
              EMAIL_PROVIDER=gmail • EMAIL_FROM_ADDRESS=your@gmail.com • SMTP_PASSWORD=your_app_password
            </code>
          </div>
        </Alert>
      )}

      {testResult && (
        <Alert variant={testResult.delivered ? "success" : testResult.delivery_status === "queued" ? "info" : "danger"}>
          <div className="font-semibold">
            {testResult.delivery_status === "delivered"
              ? tr(language, "Test Email Confirmed Delivered", "ಪರೀಕ್ಷಾ ಇಮೇಲ್ ತಲುಪಿದೆ", "टेस्ट ईमेल डिलीवर की पुष्टि हुई")
              : testResult.delivered
              ? tr(language, "Test Email Dispatched", "ಪರೀಕ್ಷಾ ಇಮೇಲ್ ಕಳುಹಿಸಲಾಗಿದೆ", "टेस्ट ईमेल भेजा गया")
              : testResult.delivery_status === "queued"
              ? tr(language, "Test Email Queued by Provider Relay", "ಇಮೇಲ್ ಸರದಿಯಲ್ಲಿ ಕಾಯುತ್ತಿದೆ", "टेस्ट ईमेल प्रदाता कतार में है")
              : tr(language, "Test Email Delivery Failed / Not Sent", "ಪರೀಕ್ಷಾ ಇಮೇಲ್ ವಿಫಲವಾಗಿದೆ", "टेस्ट ईमेल डिलीवरी विफल रही")}
          </div>
          <div className="text-xs mt-1">{testResult.message}</div>
        </Alert>
      )}
      {prefs?.email_provider === "brevo" && (
        <Alert variant="info">
          <div className="text-xs leading-relaxed">
            <strong>Brevo Deliverability Note:</strong> Brevo verifies delivery against live SMTP events. When sending from a free <code>@gmail.com</code> address without custom domain DKIM, Brevo rewrites the sender to <code>@*.brevosend.com</code> — check Gmail&apos;s <strong>Spam</strong> or <strong>Updates</strong> folder if an email marked <code>delivered</code> is not in Primary Inbox, or configure <code>EMAIL_PROVIDER=gmail</code> with a Google App Password.
          </div>
        </Alert>
      )}

      {testResult?.preview_html && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between font-display text-base font-semibold text-[#102D26]">
            <span>{tr(language, "Live Test Email Template Preview", "ಪರೀಕ್ಷಾ ಇಮೇಲ್ ಟೆಂಪ್ಲೇಟ್ ಪೂರ್ವವೀಕ್ಷಣೆ", "टेस्ट ईमेल टेम्पलेट प्रीव्यू")}</span>
            <Badge variant={testResult.delivered ? "success" : "info"}>
              {testResult.delivered ? "Sent" : "Preview Only"}
            </Badge>
          </CardHeader>
          <CardContent>
            <iframe
              title="SevaSetu Test Email Preview"
              srcDoc={testResult.preview_html}
              sandbox=""
              className="h-[440px] w-full rounded-xl border border-[#252C29]/12 bg-[#F6F2E9]"
            />
          </CardContent>
        </Card>
      )}

      {loading || !prefs ? (
        <Card>
          <CardContent>
            <Skeleton className="h-48 w-full" />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="font-display text-base font-semibold text-[#102D26] flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#173F35]" />
              {tr(language, "Email Notification Preferences", "ಇಮೇಲ್ ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳು", "ईमेल सूचना प्राथमिकताएँ")}
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4 text-sm">
                <label className="flex items-start justify-between gap-3 rounded-xl border border-[#173F35]/20 bg-[#D9E9D9]/35 p-4 cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#102D26]">
                      {tr(language, "Enable Email Notifications", "ಇಮೇಲ್ ಅಧಿಸೂಚನೆಗಳನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ", "ईमेल सूचनाएँ सक्षम करें")}
                    </div>
                    <div className="mt-0.5 text-xs text-[#252C29]/75">
                      {tr(
                        language,
                        "Master switch for automated citizen alert emails sent to",
                        "ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್‌ಗೆ ಸ್ವಯಂಚಾಲಿತ ಅಲರ್ಟ್‌ಗಳನ್ನು ಕಳುಹಿಸಲು ಮುಖ್ಯ ಸ್ವಿಚ್:",
                        "आपके पंजीकृत ईमेल पर स्वचालित अलर्ट भेजने का मुख्य नियंत्रण:"
                      )}{" "}
                      <span className="font-mono text-[#102D26]">{user.email}</span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.email_enabled}
                    onChange={(e) => setPrefs({ ...prefs, email_enabled: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#173F35]"
                  />
                </label>

                <div className="space-y-2.5">
                  {[
                    {
                      key: "new_scheme_alerts" as const,
                      title: tr(language, "Scheme announcements", "ಹೊಸ ಯೋಜನೆ ಪ್ರಕಟಣೆಗಳು", "नई योजना घोषणाएँ"),
                      desc: tr(
                        language,
                        "Alert when newly discovered official schemes match your verified profile.",
                        "ಹೊಸ ಅಧಿಕೃತ ಯೋಜನೆಗಳು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದಿಕೆಯಾದಾಗ ತಿಳಿಸಿ.",
                        "जब नई आधिकारिक योजनाएँ आपकी प्रोफ़ाइल से मेल खाएँ तब सूचित करें।"
                      ),
                    },
                    {
                      key: "scheme_update_alerts" as const,
                      title: tr(language, "Scheme updates", "ಯೋಜನೆ ನವೀಕರಣಗಳು", "योजना अपडेट"),
                      desc: tr(
                        language,
                        "Alert when verified eligibility criteria, documents, or portal links change.",
                        "ಪರಿಶೀಲಿಸಿದ ಅರ್ಹತೆ, ದಾಖಲೆಗಳು ಅಥವಾ ಪೋರ್ಟಲ್ ಲಿಂಕ್ ಬದಲಾದಾಗ ತಿಳಿಸಿ.",
                        "जब सत्यापित पात्रता, दस्तावेज़ या पोर्टल लिंक बदलें तब सूचित करें।"
                      ),
                    },
                    {
                      key: "deadline_reminders" as const,
                      title: tr(language, "Deadline reminders", "ಗಡುವು ಜ್ಞಾಪನೆಗಳು", "अंतिम तिथि अनुस्मारक"),
                      desc: tr(
                        language,
                        "Alert before verified closing dates and when official deadlines are extended.",
                        "ಪರಿಶೀಲಿಸಿದ ಕೊನೆಯ ದಿನಾಂಕಗಳ ಮೊದಲು ಮತ್ತು ಗಡುವು ವಿಸ್ತರಣೆಯಾದಾಗ ತಿಳಿಸಿ.",
                        "सत्यापित अंतिम तिथि से पहले और तिथि बढ़ने पर सूचित करें।"
                      ),
                    },
                    {
                      key: "incomplete_application_reminders" as const,
                      title: tr(language, "Incomplete application reminders", "ಅಪೂರ್ಣ ಅರ್ಜಿ ಜ್ಞಾಪನೆಗಳು", "अधूरे आवेदन अनुस्मारक"),
                      desc: tr(
                        language,
                        "Reminders to upload missing documents or complete tracked steps.",
                        "ಬಾಕಿ ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಅಥವಾ ಟ್ರ್ಯಾಕ್ ಮಾಡಿದ ಹಂತಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ನೆನಪಿಸಿ.",
                        "लंबित दस्तावेज़ अपलोड करने और अधूरे चरण पूरे करने के लिए अनुस्मारक भेजें।"
                      ),
                    },
                  ].map((opt) => (
                    <label
                      key={opt.key}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#252C29]/12 bg-white p-3.5 cursor-pointer hover:bg-[#F6F2E9]/50"
                    >
                      <div>
                        <div className="font-semibold text-[#102D26]">{opt.title}</div>
                        <div className="mt-0.5 text-xs text-[#252C29]/65">{opt.desc}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={prefs[opt.key]}
                        disabled={!prefs.email_enabled}
                        onChange={(e) => setPrefs({ ...prefs, [opt.key]: e.target.checked })}
                        className="mt-1 h-4 w-4 accent-[#173F35] disabled:opacity-40"
                      />
                    </label>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#102D26]">
                    {tr(language, "Notification Frequency", "ಅಧಿಸೂಚನೆ ಆವರ್ತನ", "सूचना आवृत्ति")}
                  </label>
                  <Select
                    value={prefs.preferred_frequency}
                    onChange={(e) =>
                      setPrefs({ ...prefs, preferred_frequency: e.target.value as NotificationFrequency })
                    }
                  >
                    <option value="immediate">{tr(language, "Immediate (Real-Time Verified Alerts)", "ತಕ್ಷಣ (ನೈಜ-ಸಮಯದ ಅಲರ್ಟ್)", "तुरंत (रीयल-टाइम सत्यापित अलर्ट)")}</option>
                    <option value="daily_digest">{tr(language, "Daily Digest", "ದೈನಂದಿನ ಸಾರಾಂಶ", "दैनिक सारांश")}</option>
                    <option value="weekly_digest">{tr(language, "Weekly Digest", "ಸಾಪ್ತಾಹಿಕ ಸಾರಾಂಶ", "साप्ताहिक सारांश")}</option>
                  </Select>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button type="submit" disabled={saving}>
                    <CheckCircle2 className="h-4 w-4" />
                    {saving
                      ? tr(language, "Saving...", "ಉಳಿಸಲಾಗುತ್ತಿದೆ...", "सहेजा जा रहा है...")
                      : tr(language, "Save Preferences", "ಆದ್ಯತೆಗಳನ್ನು ಉಳಿಸಿ", "प्राथमिकताएँ सहेजें")}
                  </Button>
                  <Button type="button" variant="outline" disabled={testing} onClick={handleSendTestEmail}>
                    <Send className="h-4 w-4" />
                    {testing
                      ? tr(language, "Sending Test...", "ಪರೀಕ್ಷಿಸಲಾಗುತ್ತಿದೆ...", "भेजा जा रहा है...")
                      : tr(language, "Send Test Email", "ಪರೀಕ್ಷಾ ಇಮೇಲ್ ಕಳುಹಿಸಿ", "टेस्ट ईमेल भेजें")}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2 font-display text-base font-semibold text-[#102D26]">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#173F35]" />
                {tr(language, "Email Delivery History & Audit Log", "ಇಮೇಲ್ ವಿತರಣಾ ಇತಿಹಾಸ", "ईमेल डिलीवरी इतिहास")}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={refreshing}
                  onClick={() => {
                    setRefreshing(true);
                    loadData(true);
                  }}
                >
                  <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
                  {tr(language, "Sync Status", "ಸ್ಥಿತಿ ಸಿಂಕ್", "स्थिति सिंक करें")}
                </Button>
                <Badge variant={prefs.email_provider_configured ? "success" : "warning"}>
                  {prefs.email_provider_configured
                    ? `${prefs.email_provider}`
                    : tr(language, "Provider Unset", "ಪೂರೈಕೆದಾರ ಸೆಟ್ ಆಗಿಲ್ಲ", "प्रदाता कॉन्फ़िगर नहीं")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {history.length === 0 ? (
                <p className="text-[#252C29]/60 py-8 text-center">
                  {tr(
                    language,
                    "No notification logs yet. Click 'Send Test Email' to verify template rendering.",
                    "ಇನ್ನೂ ಯಾವುದೇ ಲಾಗ್‌ಗಳಿಲ್ಲ. ಪರೀಕ್ಷಿಸಲು 'ಪರೀಕ್ಷಾ ಇಮೇಲ್ ಕಳುಹಿಸಿ' ಕ್ಲಿಕ್ ಮಾಡಿ.",
                    "अभी कोई लॉग नहीं है। परीक्षण के लिए 'टेस्ट ईमेल भेजें' पर क्लिक करें।"
                  )}
                </p>
              ) : (
                history.slice(0, 10).map((log) => (
                  <div key={log.id} className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/55 p-3.5 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-[#102D26]">{log.subject}</span>
                      <Badge
                        variant={
                          log.delivery_status === "delivered" || log.delivery_status === "sent"
                            ? "success"
                            : log.delivery_status === "failed"
                              ? "danger"
                              : log.delivery_status === "skipped_unconfigured" || log.delivery_status === "queued"
                                ? "info"
                                : "warning"
                        }
                      >
                        {log.delivery_status === "skipped_unconfigured"
                          ? tr(language, "In-App Only", "ಇನ್-ಆ್ಯಪ್ ಮಾತ್ರ", "केवल इन-ऐप")
                          : log.delivery_status}
                      </Badge>
                    </div>
                    <div className="text-[#252C29]/70">
                      {tr(language, "To", "ಗೆ", "को")}: <span className="font-mono">{user.email}</span> •{" "}
                      {tr(language, "Provider", "ಪೂರೈಕೆದಾರ", "प्रदाता")}: {log.provider_name || "unconfigured"}
                      {log.retry_count > 0 && ` • retries: ${log.retry_count}/${log.max_retries}`}
                    </div>
                    {log.provider_message_id && (
                      <div className="font-mono text-[10px] text-[#252C29]/55 truncate">
                        ID: {log.provider_message_id}
                      </div>
                    )}
                    {log.error_message && <div className="text-[11px] font-medium text-[#B91C1C]">{log.error_message}</div>}
                    <div className="font-mono text-[10px] text-[#252C29]/50">{new Date(log.created_at).toLocaleString()}</div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
};
