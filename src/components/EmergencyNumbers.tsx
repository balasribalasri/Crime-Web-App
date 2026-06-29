import { EMERGENCY_NUMBERS } from "@/lib/demo-data";
import { Shield, Flame, Ambulance, Heart, Globe, Baby, AlertTriangle, Phone } from "lucide-react";

const ICONS = { shield: Shield, flame: Flame, ambulance: Ambulance, heart: Heart, globe: Globe, baby: Baby, alert: AlertTriangle } as const;

export function EmergencyNumbers() {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Emergency helplines</h2>
          <p className="text-xs text-muted-foreground">Tap a card to dial · 24×7 toll free</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-success">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" /> All lines active
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        {EMERGENCY_NUMBERS.map((e) => {
          const Icon = ICONS[e.icon as keyof typeof ICONS];
          return (
            <a
              key={e.number}
              href={`tel:${e.number}`}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${e.color} p-4 text-white shadow-lg transition-all hover:-translate-y-1 hover:scale-[1.03] hover:shadow-2xl`}
            >
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10 blur-2xl transition-all group-hover:scale-150" />
              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur transition-transform group-hover:rotate-12">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Phone className="h-3.5 w-3.5 opacity-70 transition-opacity group-hover:opacity-100" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-widest opacity-90">{e.name}</div>
                  <div className="mt-0.5 text-2xl font-extrabold tabular-nums tracking-tight">{e.number}</div>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
