import React from "react";
import { Link } from "react-router-dom";
import { Bell, Settings } from "lucide-react";
import { AppShell } from "../components/layout/AppShell";
import { NotificationCenter } from "../components/notifications/NotificationCenter";
import { Button, Card, CardContent } from "../components/ui/primitives";
import { useAuth } from "../context/AuthContext";
import { tr } from "../i18n/translations";

export const NotificationsPage: React.FC = () => {
  const { user, language } = useAuth();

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
                "Sign In to View Your Notification Center",
                "ಅಧಿಸೂಚನೆ ಕೇಂದ್ರವನ್ನು ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ",
                "अपना सूचना केंद्र देखने के लिए लॉग इन करें"
              )}
            </h1>
            <p className="text-sm text-[#252C29]/75 max-w-md mx-auto">
              {tr(
                language,
                "Stay informed about newly discovered schemes, official deadline extensions, and incomplete application reminders.",
                "ಹೊಸ ಯೋಜನೆಗಳು, ಗಡುವು ವಿಸ್ತರಣೆಗಳು ಮತ್ತು ಅಪೂರ್ಣ ಅರ್ಜಿ ಜ್ಞಾಪನೆಗಳ ಬಗ್ಗೆ ಮಾಹಿತಿ ಪಡೆಯಿರಿ.",
                "नई योजनाओं, अंतिम तिथि विस्तार और अधूरे आवेदन अनुस्मारकों की जानकारी प्राप्त करें।"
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

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="tech-label text-[#173F35]">
            {tr(language, "Citizen Alerts & Digest", "ನಾಗರಿಕ ಅಲರ್ಟ್‌ಗಳು", "नागरिक अलर्ट एवं सूचनाएँ")}
          </span>
          <h1 className="font-display text-3xl font-semibold text-[#102D26] flex items-center gap-2.5">
            <Bell className="h-7 w-7 text-[#173F35]" />
            {tr(language, "Notification Center", "ಅಧಿಸೂಚನೆ ಕೇಂದ್ರ", "सूचना केंद्र")}
          </h1>
          <p className="text-sm text-[#252C29]/75">
            {tr(
              language,
              "Manage new scheme alerts, official updates, deadline reminders, and automated email previews.",
              "ಹೊಸ ಯೋಜನೆ ಅಲರ್ಟ್, ನವೀಕರಣಗಳು, ಗಡುವು ಜ್ಞಾಪನೆಗಳು ಮತ್ತು ಇಮೇಲ್ ಪೂರ್ವವೀಕ್ಷಣೆಯನ್ನು ನಿರ್ವಹಿಸಿ.",
              "नई योजना अलर्ट, आधिकारिक अपडेट, समय-सीमा अनुस्मारक और ईमेल पूर्वावलोकन प्रबंधित करें।"
            )}
          </p>
        </div>

        <Link to="/notifications/settings">
          <Button variant="outline" size="sm">
            <Settings className="h-3.5 w-3.5" />
            {tr(language, "Email Preferences", "ಇಮೇಲ್ ಆದ್ಯತೆಗಳು", "ईमेल प्राथमिकताएँ")}
          </Button>
        </Link>
      </div>

      <NotificationCenter showEmailPreviews />
    </AppShell>
  );
};
