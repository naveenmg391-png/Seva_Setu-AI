import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  Bot,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  FileSearch,
  Globe,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Route,
  Scale,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { t, tr } from "../../i18n/translations";
import { NotificationCenterData, SupportedLanguage } from "../../types";
import { BrandLogo } from "../ui/BrandLogo";
import { Button } from "../ui/primitives";

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, language, setLanguage, logout } = useAuth();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("sevasetu_sidebar_collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [notifPreview, setNotifPreview] = useState<NotificationCenterData | null>(null);

  const bellRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem("sevasetu_sidebar_collapsed", String(collapsed));
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  useEffect(() => {
    if (!user) {
      setNotifPreview(null);
      return;
    }
    api
      .get<NotificationCenterData>("/api/notifications")
      .then((res) => setNotifPreview(res.data))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (ev: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(ev.target as Node)) {
        setBellOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(ev.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const primaryNavItems = [
    { to: "/dashboard", label: t(language, "navDashboard"), icon: LayoutDashboard },
    { to: "/assistant", label: t(language, "navAssistant"), icon: Bot },
    { to: "/schemes", label: t(language, "navSchemes"), icon: Compass },
    { to: "/eligibility", label: t(language, "navEligibility"), icon: Scale },
    { to: "/documents", label: t(language, "navDocuments"), icon: FileSearch },
    { to: "/guide", label: t(language, "navGuide"), icon: Route },
    { to: "/tracker", label: t(language, "navTracker"), icon: ClipboardList },
    { to: "/notifications", label: t(language, "navNotifications"), icon: Bell },
    { to: "/settings", label: t(language, "navSettings"), icon: Settings },
  ];

  const secondaryNavItems = [
    { to: "/portals", label: t(language, "navPortals"), icon: Landmark },
    { to: "/inspector", label: t(language, "navInspector"), icon: Activity },
  ];

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) {
      navigate("/schemes");
      return;
    }
    navigate(`/schemes?q=${encodeURIComponent(q)}`);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate("/");
  };

  const unreadCount = notifPreview?.unread_count || 0;
  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "CZ";

  const renderSidebarNav = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col justify-between bg-[#102D26] text-white">
        <div>
          {/* Brand Header */}
          <div className={`flex items-center justify-between border-b border-white/10 px-4 py-4 ${isCollapsed ? "justify-center px-2" : ""}`}>
            <Link to="/" onClick={() => setMobileOpen(false)} className="min-w-0">
              <BrandLogo
                variant="light"
                size="md"
                collapsed={isCollapsed}
                subtitle={t(language, "taglineShort")}
              />
            </Link>
            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-[#D9E9D9] hover:bg-white/10"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Primary Navigation */}
          <div className="px-3 py-4 space-y-1">
            {!isCollapsed && (
              <div className="px-3 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-widest text-[#D9E9D9]/55">
                {tr(language, "Citizen Services", "ನಾಗರಿಕ ಸೇವೆಗಳು", "नागरिक सेवाएँ")}
              </div>
            )}
            {primaryNavItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                title={isCollapsed ? label : undefined}
                onClick={() => isMobile && setMobileOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isCollapsed ? "justify-center px-2" : ""
                  } ${
                    isActive
                      ? "bg-[#173F35] text-white shadow-xs ring-1 ring-white/15"
                      : "text-[#D9E9D9] hover:bg-white/8 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        isActive ? "text-[#E8B95B]" : "text-[#D9E9D9]/80 group-hover:text-white"
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{label}</span>}
                    {!isCollapsed && to === "/notifications" && unreadCount > 0 && (
                      <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E8B95B] px-1.5 font-mono text-[10px] font-bold text-[#102D26]">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}

            {/* Secondary Governance & AI Tools */}
            <div className="my-3 border-t border-white/10 pt-3">
              {!isCollapsed && (
                <div className="px-3 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-widest text-[#D9E9D9]/55">
                  {tr(language, "Transparency & AI", "ಪಾರದರ್ಶಕತೆ ಮತ್ತು AI", "पारदर्शिता व AI")}
                </div>
              )}
              {secondaryNavItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={isCollapsed ? label : undefined}
                  onClick={() => isMobile && setMobileOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 ${
                      isCollapsed ? "justify-center px-2" : ""
                    } ${
                      isActive
                        ? "bg-[#173F35] text-white shadow-xs ring-1 ring-white/15"
                        : "text-[#D9E9D9]/80 hover:bg-white/8 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive ? "text-[#E8B95B]" : "text-[#D9E9D9]/70 group-hover:text-white"
                        }`}
                      />
                      {!isCollapsed && <span className="truncate">{label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Collapse Toggle / Trust Note */}
        <div className="border-t border-white/10 p-3 space-y-2">
          {!isCollapsed && (
            <div className="rounded-xl bg-[#173F35]/65 px-3 py-2.5 text-[11px] leading-relaxed text-[#D9E9D9]/90 border border-white/10">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#E8B95B]">
                {tr(language, "Verified Civic AI", "ಪರಿಶೀಲಿತ ನಾಗರಿಕ AI", "सत्यापित नागरिक AI")}
              </div>
              <p className="mt-0.5 text-[#D9E9D9]/80">
                {tr(
                  language,
                  "Preliminary AI guidance with official .gov.in citations.",
                  "ಅಧಿಕೃತ .gov.in ಮೂಲಗಳೊಂದಿಗೆ ಪ್ರಾಥಮಿಕ AI ಮಾರ್ಗದರ್ಶನ.",
                  "आधिकारिक .gov.in संदर्भों के साथ प्रारंभिक AI मार्गदर्शन।"
                )}
              </p>
            </div>
          )}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-[#D9E9D9] transition-colors hover:bg-white/10 hover:text-white"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4 text-[#E8B95B]" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4 text-[#E8B95B]" />
                  <span>{tr(language, "Collapse Sidebar", "ಸೈಡ್‌ಬಾರ್ ಕುಗ್ಗಿಸಿ", "साइडबार छोटा करें")}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#252C29] flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-300 ease-out z-30 ${
          collapsed ? "w-[78px]" : "w-64"
        }`}
      >
        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#102D26]/55 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-72 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 border-b border-[#252C29]/10 bg-[#F6F2E9]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-[10px] border border-[#252C29]/15 bg-white p-2 text-[#102D26] hover:bg-[#D9E9D9]/40 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Global Search Bar */}
              <form onSubmit={handleGlobalSearch} className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#252C29]/45" />
                <input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder={tr(
                    language,
                    "Search schemes, documents, or citizen services...",
                    "ಯೋಜನೆಗಳು, ದಾಖಲೆಗಳು ಅಥವಾ ಸೇವೆಗಳನ್ನು ಹುಡುಕಿ...",
                    "योजनाएँ, दस्तावेज़ या सेवाएँ खोजें..."
                  )}
                  className="w-full rounded-[12px] border border-[#252C29]/12 bg-white py-2 pl-10 pr-4 text-sm text-[#252C29] placeholder:text-[#252C29]/45 transition-colors focus:border-[#173F35] focus:outline-none focus:ring-2 focus:ring-[#173F35]/15"
                />
              </form>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Language Selector */}
              <div className="flex items-center gap-1.5 rounded-[10px] border border-[#252C29]/12 bg-white px-2.5 py-1.5 text-xs">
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

              {user ? (
                <>
                  {/* Notification Bell Dropdown */}
                  <div className="relative" ref={bellRef}>
                    <button
                      type="button"
                      onClick={() => setBellOpen((o) => !o)}
                      aria-label={tr(language, "Notifications", "ಅಧಿಸೂಚನೆಗಳು", "सूचनाएँ")}
                      className="relative flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#252C29]/12 bg-white text-[#102D26] transition-colors hover:bg-[#D9E9D9]/35"
                    >
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D98252] px-1 font-mono text-[10px] font-bold text-white">
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                      )}
                    </button>

                    {bellOpen && (
                      <div className="absolute right-0 top-11 z-50 w-80 rounded-2xl border border-[#252C29]/12 bg-white p-3.5 shadow-xl animate-step-in">
                        <div className="mb-2.5 flex items-center justify-between border-b border-[#252C29]/10 pb-2">
                          <span className="font-display text-sm font-semibold text-[#102D26]">
                            {tr(language, "Notifications", "ಅಧಿಸೂಚನೆಗಳು", "सूचनाएँ")}
                          </span>
                          <Link
                            to="/notifications/settings"
                            onClick={() => setBellOpen(false)}
                            className="text-xs font-semibold text-[#173F35] hover:underline"
                          >
                            {tr(language, "Preferences", "ಆದ್ಯತೆಗಳು", "प्राथमिकताएँ")}
                          </Link>
                        </div>

                        <div className="max-h-64 space-y-2 overflow-y-auto text-xs">
                          {!notifPreview || notifPreview.recent_notifications.length === 0 ? (
                            <p className="py-5 text-center text-[#252C29]/60">
                              {tr(language, "No notifications yet.", "ಇನ್ನೂ ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.", "अभी कोई सूचना नहीं है।")}
                            </p>
                          ) : (
                            notifPreview.recent_notifications.slice(0, 4).map((n) => (
                              <div
                                key={n.id}
                                className={`rounded-xl border p-2.5 ${
                                  n.is_read
                                    ? "border-[#252C29]/10 bg-[#F6F2E9]/45"
                                    : "border-[#173F35]/25 bg-[#D9E9D9]/35"
                                }`}
                              >
                                <div className="font-semibold text-[#102D26] line-clamp-1">{n.subject}</div>
                                <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#252C29]/60">
                                  <span>{n.notification_type.replace(/_/g, " ")}</span>
                                  <span className="font-mono">{n.delivery_status}</span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="mt-2.5 border-t border-[#252C29]/10 pt-2.5 text-center">
                          <Link
                            to="/notifications"
                            onClick={() => setBellOpen(false)}
                            className="text-xs font-semibold text-[#173F35] hover:underline"
                          >
                            {tr(language, "Open Notification Center", "ಅಧಿಸೂಚನೆ ಕೇಂದ್ರ ತೆರೆಯಿರಿ", "सूचना केंद्र खोलें")} →
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* User Profile Dropdown */}
                  <div className="relative" ref={profileRef}>
                    <button
                      type="button"
                      onClick={() => setProfileOpen((o) => !o)}
                      className="flex items-center gap-2 rounded-[10px] border border-[#252C29]/12 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#102D26] transition-colors hover:bg-[#D9E9D9]/35"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#173F35] font-mono text-[10px] font-bold text-[#E8B95B]">
                        {userInitials}
                      </span>
                      <span className="hidden sm:inline max-w-[120px] truncate">{user.name}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-[#252C29]/55" />
                    </button>

                    {profileOpen && (
                      <div className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-[#252C29]/12 bg-white p-2 shadow-xl animate-step-in">
                        <div className="border-b border-[#252C29]/10 px-3 py-2 mb-1">
                          <div className="text-xs font-semibold text-[#102D26] truncate">{user.name}</div>
                          <div className="text-[11px] text-[#252C29]/60 truncate">{user.email}</div>
                        </div>
                        <Link
                          to="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#252C29] hover:bg-[#F6F2E9]"
                        >
                          <User className="h-3.5 w-3.5 text-[#173F35]" />
                          {t(language, "navProfile")}
                        </Link>
                        <Link
                          to="/notifications/settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#252C29] hover:bg-[#F6F2E9]"
                        >
                          <Bell className="h-3.5 w-3.5 text-[#173F35]" />
                          {tr(language, "Notification Preferences", "ಅಧಿಸೂಚನೆ ಆದ್ಯತೆಗಳು", "सूचना प्राथमिकताएँ")}
                        </Link>
                        <Link
                          to="/settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#252C29] hover:bg-[#F6F2E9]"
                        >
                          <Settings className="h-3.5 w-3.5 text-[#173F35]" />
                          {t(language, "navSettings")}
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-[#252C29]/10 px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]/50"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          {t(language, "signOut")}
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link to="/auth">
                  <Button size="sm">{t(language, "signIn")}</Button>
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="mx-auto w-full max-w-[1380px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {children}
          <footer className="rounded-2xl border border-[#252C29]/10 bg-white/85 px-5 py-3.5 text-xs text-[#252C29]/70">
            {t(language, "disclaimerBanner")}
          </footer>
        </main>
      </div>
    </div>
  );
};
