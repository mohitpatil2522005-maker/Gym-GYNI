import type { ReactNode } from "react";

interface AvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  status?: "online" | "offline" | "none";
}

const sizeClasses = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-12 h-12 text-base",
  xl: "w-16 h-16 text-lg",
};

const statusClasses = {
  online: "bg-success",
  offline: "bg-ink-subtle",
  none: "",
};

export function Avatar({ src, alt = "Avatar", initials = "?", size = "md", className = "", status = "none" }: AvatarProps) {
  return (
    <div className={`relative inline-block ${className}`}>
      <div className={`relative ${sizeClasses[size]} rounded-full overflow-hidden bg-primary text-primary-foreground flex items-center justify-center font-semibold shadow-soft`}>
        {src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {status !== "none" && (
        <span className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full border-2 border-surface ${statusClasses[status]}`} />
      )}
    </div>
  );
}