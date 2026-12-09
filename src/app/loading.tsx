import { HeartbeatLogo } from "@/components/HeartbeatLogo";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-2 bg-slate-50">
      <HeartbeatLogo size="lg" />
      <p className="font-medium">Loading Doctor Tracker...</p>
    </div>
  );
}
