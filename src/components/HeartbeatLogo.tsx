import { Activity } from "lucide-react";

interface HeartbeatLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-10 w-10",
};

export function HeartbeatLogo({ size = "md", className = "" }: HeartbeatLogoProps) {
  return <Activity className={`${sizeClasses[size]} text-teal-400 dt-ecg-line ${className}`} />;
}
