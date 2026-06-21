import { Flame } from "lucide-react";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-lockup">
      <span className="brand-mark"><Flame size={compact ? 18 : 22} fill="currentColor" /></span>
      <span className="brand-name">CV ROASTER<span>.AI</span></span>
    </div>
  );
}
