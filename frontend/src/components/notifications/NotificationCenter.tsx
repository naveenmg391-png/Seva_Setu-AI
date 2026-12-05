import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CalendarClock,
  CheckCheck,
  Clock,
  ExternalLink,
  FileWarning,
  Mail,
  Route,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { tr } from "../../i18n/translations";
import { NotificationCenterData } from "../../types";
import { Badge, Button, Card, CardContent, CardHeader, Skeleton } from "../ui/primitives";

type NotifCategoryFilter = "all" | "new_scheme" | "scheme_update" | "deadline" | "incomplete";

function statusVariant(deliveryStatus: string): "success" | "warning" | "danger" | "default" | "teal" | "info" {
  if (deliveryStatus === "delivered" || deliveryStatus === "sent") return "success";
  if (deliveryStatus === "retrying") return "warning";
  if (deliveryStatus === "queued") return "info";
  if (deliveryStatus === "failed" || deliveryStatus === "rate_limited") return "danger";
  return "info";
}

export const NotificationCenter: React.FC<{ showEmailPreviews?: boolean }> = ({
  showEmailPreviews = false,
}) => {
  const { user, language } = useAuth();
  const [data, setData] = useState<NotificationCenterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<NotifCategoryFilter>("all");

  const loadCenter = async () => {
    if (!user) return;
    try {
      const res = await api.get<NotificationCenterData>("/api/notifications");
      setData(res.data);
    } catch {
      // keep existing UI silent if offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCenter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleMarkRead = async (id: string) => {
    setBusyId(id);
    try {
      await api.post(`/api/notifications/${id}/read`);
      await loadCenter();
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    await api.post("/api/notifications/read-all");
    await loadCenter();
  };

  const handleDismissReminder = async (id: string) => {
    setBusyId(id);
    try {
      await api.post(`/api/reminders/${id}/dismiss`);
      await loadCenter();
    } finally {
      setBusyId(null);
    }
  };

  if (!user) return null;

  const filteredLogs = (data?.recent_notifications || []).filter((n) => {
    if (categoryFilter === "all") return true;
    const t = n.notification_type.toLowerCase();
    if (categoryFilter === "new_scheme") return t.includes("new_scheme");
    if (categoryFilter === "scheme_update") return t.includes("update");
    if (categoryFilter === "deadline") return t.includes("deadline");
    if (categoryFilter === "incomplete") return t.includes("incomplete");
    return true;
  });

  const sampleIncomplete = data?.incomplete_reminders?.[0];
  const sampleDeadline = data?.upcoming_deadlines?.[0];
  const sampleSchemeAlert = data?.new_scheme_alerts?.[0];

  return (
    <div className="space-y-6">
      <Card id="notifications">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 bg-[#F6F2E9]/55">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#102D26] text-[#E8B95B]">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#102D26] flex items-center gap-2">
                {tr(language, "Notification Center", "ಅಧಿಸೂಚನೆ ಕೇಂದ್ರ", "सूचना केंद्र")}
                {data && data.unread_count > 0 && (
                  <Badge variant="saffron">
                    {data.unread_count} {tr(language, "unread", "ಓದಿಲ್ಲದವು", "अपठित")}
                  </Badge>
                )}
              </h2>
              <p className="text-xs text-[#252C29]/70">
                {tr(
                  language,
                  "New scheme announcements, deadline extensions, incomplete application reminders, and email delivery logs.",
                  "ಹೊಸ ಯೋಜನೆ ಪ್ರಕಟಣೆಗಳು, ಗಡುವು ವಿಸ್ತರಣೆಗಳು, ಅಪೂರ್ಣ ಅರ್ಜಿ ಜ್ಞಾಪನೆಗಳು ಮತ್ತು ಇಮೇಲ್ ಲಾಗ್‌ಗಳು.",
                  "नई योजना घोषणाएँ, अंतिम तिथि विस्तार, अधूरे आवेदन अनुस्मारक और ईमेल डिलीवरी लॉग।"
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {data && data.unread_count > 0 && (
              <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                <CheckCheck className="h-3.5 w-3.5" />
                {tr(language, "Mark All Read", "ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಗುರುತಿಸಿ", "सभी को पठित करें")}
              </Button>
            )}
            <Link to="/notifications/settings">
              <Button variant="secondary" size="sm">
                <Settings className="h-3.5 w-3.5" />
                {tr(language, "Notification Settings", "ಅಧಿಸೂಚನೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳು", "सूचना सेटिंग्स")}
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {loading && !data ? (
            <Skeleton className="h-28 w-full" />
          ) : !data ? (
            <p className="text-xs text-[#252C29]/65">
              {tr(language, "Unable to load notification telemetry.", "ಅಧಿಸೂಚನೆ ಮಾಹಿತಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ.", "सूचना विवरण लोड नहीं हो सका।")}
            </p>
          ) : (
            <>
              {/* Preference Status Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/70 px-4 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Mail className="h-4 w-4 text-[#173F35]" />
                  <span className="font-semibold text-[#102D26]">
                    {data.preferences.email_enabled
                      ? tr(language, "Automated Email Alerts Active", "ಸ್ವಯಂಚಾಲಿತ ಇಮೇಲ್ ಅಲರ್ಟ್ ಸಕ್ರಿಯ", "स्वचालित ईमेल अलर्ट सक्रिय")
                      : tr(language, "Email Alerts Paused", "ಇಮೇಲ್ ಅಲರ್ಟ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ", "ईमेल अलर्ट बंद")}
                  </span>
                  <span className="text-[#252C29]/40">•</span>
                  <span className="text-[#252C29]/75 capitalize">
                    {tr(language, "Frequency", "ಆವರ್ತನ", "आवृत्ति")}: {data.preferences.preferred_frequency.replace("_", " ")}
                  </span>
                  <Badge variant={data.preferences.email_provider_configured ? "success" : "warning"}>
                    {data.preferences.email_provider_configured
                      ? `${tr(language, "Provider", "ಪೂರೈಕೆದಾರ", "प्रदाता")}: ${data.preferences.email_provider}`
                      : tr(language, "In-App Mode", "ಇನ್-ಆ್ಯಪ್ ಮೋಡ್", "इन-ऐप मोड")}
                  </Badge>
                </div>
                <Link to="/notifications/settings" className="font-semibold text-[#173F35] hover:underline">
                  {tr(language, "Configure & Test Email", "ಕಾನ್ಫಿಗರ್ ಮತ್ತು ಪರೀಕ್ಷಾ ಇಮೇಲ್", "सेटिंग व टेस्ट ईमेल")} →
                </Link>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "all" as NotifCategoryFilter, label: tr(language, "All Categories", "ಎಲ್ಲಾ", "सभी") },
                  { key: "new_scheme" as NotifCategoryFilter, label: tr(language, "New Schemes", "ಹೊಸ ಯೋಜನೆಗಳು", "नई योजनाएँ") },
                  { key: "scheme_update" as NotifCategoryFilter, label: tr(language, "Scheme Updates", "ಯೋಜನೆ ನವೀಕರಣ", "योजना अपडेट") },
                  { key: "deadline" as NotifCategoryFilter, label: tr(language, "Deadlines", "ಗಡುವುಗಳು", "अंतिम तिथियाँ") },
                  { key: "incomplete" as NotifCategoryFilter, label: tr(language, "Incomplete Applications", "ಅಪೂರ್ಣ ಅರ್ಜಿಗಳು", "अधूरे आवेदन") },
                ].map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setCategoryFilter(cat.key)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      categoryFilter === cat.key
                        ? "bg-[#173F35] text-white"
                        : "border border-[#252C29]/12 bg-white text-[#252C29]/75 hover:bg-[#F6F2E9]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {/* Recent Notifications & Delivery Status */}
                <div className="space-y-3">
                  <h3 className="tech-label text-[#252C29]/60">
                    {tr(language, "Recent Notifications & Delivery Log", "ಇತ್ತೀಚಿನ ಅಧಿಸೂಚನೆಗಳು", "हाल की सूचनाएँ")}
                  </h3>
                  {filteredLogs.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#252C29]/15 p-5 text-xs text-[#252C29]/60">
                      {tr(
                        language,
                        "No notifications in this category yet. Verified scheme updates and reminders will appear here.",
                        "ಈ ವಿಭಾಗದಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.",
                        "इस श्रेणी में अभी कोई सूचना नहीं है।"
                      )}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredLogs.slice(0, 6).map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-3.5 text-xs transition-colors ${
                            item.is_read
                              ? "border-[#252C29]/10 bg-white"
                              : "border-[#173F35]/30 bg-[#D9E9D9]/35"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {!item.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#D98252]" />}
                              <span className="font-semibold text-[#102D26]">{item.subject}</span>
                            </div>
                            <Badge variant={statusVariant(item.delivery_status)}>{item.delivery_status}</Badge>
                          </div>
                          {item.summary_text && <p className="mt-1.5 text-[#252C29]/75 line-clamp-2">{item.summary_text}</p>}
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#252C29]/55">
                            <span className="font-mono">{new Date(item.created_at).toLocaleString()}</span>
                            <div className="flex items-center gap-3">
                              {item.scheme_id && (
                                <Link to={`/schemes/${item.scheme_id}`} className="font-semibold text-[#173F35] hover:underline">
                                  {tr(language, "View Scheme", "ಯೋಜನೆ ನೋಡಿ", "योजना देखें")}
                                </Link>
                              )}
                              {!item.is_read && (
                                <button
                                  type="button"
                                  disabled={busyId === item.id}
                                  onClick={() => handleMarkRead(item.id)}
                                  className="font-semibold text-[#D98252] hover:underline cursor-pointer"
                                >
                                  {tr(language, "Mark as read", "ಓದಿದಂತೆ ಗುರುತಿಸಿ", "पठित करें")}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Incomplete Application Reminders, Verified Updates & Deadlines */}
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <h3 className="tech-label text-[#B45309] flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {tr(language, "Incomplete Application Reminders", "ಅಪೂರ್ಣ ಅರ್ಜಿ ಜ್ಞಾಪನೆಗಳು", "अधूरे आवेदन अनुस्मारक")}
                    </h3>
                    {data.incomplete_reminders.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-[#252C29]/15 p-3.5 text-xs text-[#252C29]/60">
                        {tr(language, "No active incomplete application reminders.", "ಯಾವುದೇ ಬಾಕಿ ಅರ್ಜಿ ಜ್ಞಾಪನೆಗಳಿಲ್ಲ.", "अभी कोई सक्रिय आवेदन अनुस्मारक नहीं है।")}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {data.incomplete_reminders.slice(0, 4).map((rem) => (
                          <div key={rem.id} className="rounded-xl border border-[#B45309]/25 bg-[#FEF3C7]/45 p-3.5 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="font-semibold text-[#102D26]">{rem.scheme_name || rem.scheme_id}</div>
                                <div className="mt-0.5 text-[#78350F]">
                                  {rem.reminder_type.replace(/_/g, " ")} • {rem.application_status || tr(language, "In Progress", "ಪ್ರಗತಿಯಲ್ಲಿದೆ", "प्रगति पर")}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={busyId === rem.id}
                                onClick={() => handleDismissReminder(rem.id)}
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#252C29]/70 hover:bg-white cursor-pointer"
                              >
                                <X className="h-3 w-3" /> {tr(language, "Dismiss", "ವಜಾಗೊಳಿಸಿ", "हटाएँ")}
                              </button>
                            </div>
                            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px]">
                              <Link to={`/guide?scheme=${rem.scheme_id}`} className="font-semibold text-[#173F35] hover:underline">
                                {tr(language, "Continue Application", "ಅರ್ಜಿ ಮುಂದುವರಿಸಿ", "आवेदन जारी रखें")} →
                              </Link>
                              {rem.application_url && (
                                <a
                                  href={rem.application_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[#102D26] hover:underline"
                                >
                                  {tr(language, "Official Portal", "ಅಧಿಕೃತ ಪೋರ್ಟಲ್", "आधिकारिक पोर्टल")} <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="tech-label text-[#173F35] flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" />
                      {tr(language, "Scheme Updates & Deadlines", "ಯೋಜನೆ ನವೀಕರಣ ಮತ್ತು ಗಡುವುಗಳು", "योजना अपडेट व अंतिम तिथियाँ")}
                    </h3>
                    {data.new_scheme_alerts.length === 0 && data.upcoming_deadlines.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-[#252C29]/15 p-3.5 text-xs text-[#252C29]/60">
                        {tr(
                          language,
                          "No newly published scheme updates or fixed closing dates right now.",
                          "ಪ್ರಸ್ತುತ ಯಾವುದೇ ಹೊಸ ಯೋಜನೆ ಅಪ್‌ಡೇಟ್ ಅಥವಾ ಅಂತಿಮ ದಿನಾಂಕಗಳಿಲ್ಲ.",
                          "अभी कोई नया सत्यापित योजना अपडेट या निश्चित अंतिम तिथि नहीं है।"
                        )}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {data.new_scheme_alerts.slice(0, 3).map((upd) => (
                          <div key={upd.id} className="rounded-xl border border-[#252C29]/10 bg-[#F6F2E9]/60 p-3 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#102D26]">{upd.scheme_name}</span>
                              <Badge variant="success">{upd.verification_status}</Badge>
                            </div>
                            <div className="mt-1 flex items-center justify-between text-[11px] text-[#252C29]/65">
                              <span>{upd.update_type.replace(/_/g, " ")}</span>
                              <a href={upd.source_url} target="_blank" rel="noreferrer" className="text-[#173F35] font-semibold hover:underline inline-flex items-center gap-1">
                                {tr(language, "Official Source", "ಅಧಿಕೃತ ಮೂಲ", "आधिकारिक स्रोत")} <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        ))}
                        {data.upcoming_deadlines.slice(0, 3).map((dl) => (
                          <div key={dl.scheme_id} className="rounded-xl border border-[#173F35]/20 bg-[#D9E9D9]/35 p-3 text-xs flex items-center justify-between gap-2">
                            <div>
                              <div className="font-semibold text-[#102D26] flex items-center gap-1.5">
                                <CalendarClock className="h-3.5 w-3.5 text-[#173F35]" />
                                <Link to={`/schemes/${dl.scheme_id}`} className="hover:underline">
                                  {dl.scheme_name}
                                </Link>
                              </div>
                              <div className="mt-0.5 font-mono text-[11px] text-[#173F35]">
                                {dl.application_close_date ? new Date(dl.application_close_date).toLocaleDateString() : dl.application_deadline} ({dl.deadline_timezone})
                              </div>
                            </div>
                            {dl.deadline_extended && (
                              <Badge variant="saffron">{tr(language, "Deadline Extended", "ಗಡುವು ವಿಸ್ತರಿಸಲಾಗಿದೆ", "तिथि बढ़ी")}</Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Section 6: Automated Notification Email Experience Preview Cards */}
      {showEmailPreviews && (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2 bg-[#F6F2E9]/55">
            <div>
              <span className="tech-label text-[#173F35]">
                {tr(language, "Email Notification Experience", "ಇಮೇಲ್ ಅಧಿಸೂಚನೆ ಪೂರ್ವವೀಕ್ಷಣೆ", "ईमेल सूचना अनुभव")}
              </span>
              <h3 className="font-display text-lg font-semibold text-[#102D26]">
                {tr(language, "Automated Citizen Email Alert Previews", "ಸ್ವಯಂಚಾಲಿತ ನಾಗರಿಕ ಇಮೇಲ್ ಎಚ್ಚರಿಕೆಗಳು", "स्वचालित नागरिक ईमेल अलर्ट पूर्वावलोकन")}
              </h3>
            </div>
            <Link to="/notifications/settings">
              <Button variant="outline" size="sm">
                <Mail className="h-3.5 w-3.5" />
                {tr(language, "Send Live Test Email", "ಪರೀಕ್ಷಾ ಇಮೇಲ್ ಕಳುಹಿಸಿ", "टेस्ट ईमेल भेजें")}
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {/* 1. Newly Discovered Government Schemes */}
            <div className="rounded-2xl border border-[#252C29]/12 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="success">New Scheme Discovered</Badge>
                <span className="font-mono text-[10px] text-[#252C29]/55">Email Alert Agent</span>
              </div>
              <div className="border-b border-[#252C29]/10 pb-2.5">
                <div className="text-[11px] font-mono text-[#252C29]/55">SUBJECT</div>
                <div className="font-display text-sm font-semibold text-[#102D26]">
                  {sampleSchemeAlert
                    ? `New Verified Scheme Match: ${sampleSchemeAlert.scheme_name}`
                    : "New Verified Scheme Match: Central Sector Scholarship (PM-USP CSSS)"}
                </div>
              </div>
              <p className="text-xs text-[#252C29]/75 leading-relaxed">
                Based on your verified household profile, our Scheme Discovery Agent identified a newly indexed scheme matching your state and income criteria.
              </p>
              <Link
                to={sampleSchemeAlert?.scheme_id ? `/schemes/${sampleSchemeAlert.scheme_id}` : "/schemes"}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#173F35] hover:underline"
              >
                View Scheme Details →
              </Link>
            </div>

            {/* 2. Scheme Deadline Updates */}
            <div className="rounded-2xl border border-[#252C29]/12 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="saffron">Deadline Update</Badge>
                <span className="font-mono text-[10px] text-[#252C29]/55">Scheme Monitoring Agent</span>
              </div>
              <div className="border-b border-[#252C29]/10 pb-2.5">
                <div className="text-[11px] font-mono text-[#252C29]/55">SUBJECT</div>
                <div className="font-display text-sm font-semibold text-[#102D26]">
                  Official Window Extended: Karnataka Vidyasiri & SSP Scholarship
                </div>
              </div>
              <p className="text-xs text-[#252C29]/75 leading-relaxed">
                The Department of Social Welfare has updated the verification and submission window. Review updated criteria and portal timestamps before submitting.
              </p>
              <Link to="/schemes" className="inline-flex items-center gap-1 text-xs font-semibold text-[#173F35] hover:underline">
                Review Updated Circular →
              </Link>
            </div>

            {/* 3. Upcoming Application Deadlines */}
            <div className="rounded-2xl border border-[#252C29]/12 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="warning">Upcoming Deadline</Badge>
                <span className="font-mono text-[10px] text-[#252C29]/55">Deadline Engine</span>
              </div>
              <div className="border-b border-[#252C29]/10 pb-2.5">
                <div className="text-[11px] font-mono text-[#252C29]/55">SUBJECT</div>
                <div className="font-display text-sm font-semibold text-[#102D26]">
                  {sampleDeadline
                    ? `Closing Soon: ${sampleDeadline.scheme_name}`
                    : "Closing Soon: AICTE Pragati Scholarship Window"}
                </div>
              </div>
              <p className="text-xs text-[#252C29]/75 leading-relaxed">
                {sampleDeadline
                  ? `Official closing date: ${sampleDeadline.application_close_date || sampleDeadline.application_deadline} (${sampleDeadline.deadline_timezone}). Ensure all mandatory documents are verified.`
                  : "Official closing window is approaching. Verify your income certificate and marksheet before the portal deadline."}
              </p>
              <Link
                to={sampleDeadline ? `/guide?scheme=${sampleDeadline.scheme_id}` : "/guide"}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#173F35] hover:underline"
              >
                Open Application Guide →
              </Link>
            </div>

            {/* 4. Incomplete Application Reminder (with Scheme, Pending Steps, Missing Docs, Deadline & Continue CTA) */}
            <div className="rounded-2xl border border-[#D98252]/35 bg-[#F6F2E9]/55 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="terracotta">Incomplete Application Reminder</Badge>
                <span className="font-mono text-[10px] text-[#252C29]/55">Reminder Scheduler</span>
              </div>
              <div>
                <div className="text-[11px] font-mono text-[#252C29]/55">SCHEME NAME</div>
                <div className="font-display text-sm font-semibold text-[#102D26]">
                  {sampleIncomplete?.scheme_name || "Central Sector Scheme of Scholarship (PM-USP CSSS)"}
                </div>
              </div>
              <div className="grid gap-2 rounded-xl border border-[#252C29]/10 bg-white p-3 text-xs">
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                  <span>
                    <strong className="text-[#102D26]">Pending Steps:</strong>{" "}
                    {sampleIncomplete?.application_status || "Documents Pending — Portal Form Submission"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                  <span>
                    <strong className="text-[#102D26]">Missing Documents:</strong>{" "}
                    Income Certificate (valid FY), Bonafide Student Proof
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#173F35]" />
                  <span>
                    <strong className="text-[#102D26]">Relevant Deadline:</strong>{" "}
                    {sampleDeadline?.application_deadline || "Check official NSP window"}
                  </span>
                </div>
              </div>
              <Link to={sampleIncomplete ? `/guide?scheme=${sampleIncomplete.scheme_id}` : "/guide"}>
                <Button size="sm" className="w-full">
                  <Route className="h-3.5 w-3.5" />
                  {tr(language, "Continue Application", "ಅರ್ಜಿ ಮುಂದುವರಿಸಿ", "आवेदन जारी रखें")}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
