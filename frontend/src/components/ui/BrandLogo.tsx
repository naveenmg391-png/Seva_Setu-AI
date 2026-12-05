import React from "react";

interface BrandLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  collapsed?: boolean;
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "light",
  size = "md",
  collapsed = false,
  subtitle = "Every Citizen. Every Service.",
}) => {
  const boxSize =
    size === "sm"
      ? "h-9 w-12"
      : size === "lg"
      ? "h-12 w-16"
      : collapsed
      ? "h-10 w-11"
      : "h-10 w-14";

  const titleColor = variant === "light" ? "text-white" : "text-[#102D26]";
  const subColor = variant === "light" ? "text-[#D9E9D9]/85" : "text-[#252C29]/70";

  return (
    <div className="flex items-center gap-3 min-w-0">
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#252C29]/12 bg-white p-1 shadow-xs ${boxSize}`}
      >
        <img
          src="/sevasetu-logo.jpg"
          alt="SevaSetu AI logo"
          className="h-full w-full object-contain"
        />
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <div className={`font-display text-base font-bold leading-tight tracking-tight truncate ${titleColor}`}>
            SevaSetu <span className="text-[#E8B95B]">AI</span>
          </div>
          {subtitle && (
            <div className={`truncate text-[11px] font-medium ${subColor}`}>
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
