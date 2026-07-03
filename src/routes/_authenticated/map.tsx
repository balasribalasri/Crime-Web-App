import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { approvedAlertsQuery } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { TN_BOUNDS, TN_CENTER } from "@/lib/demo-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Flame, MapPin, Loader2, LocateFixed, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/map")({
  head: () => ({ meta: [{ title: "Tamil Nadu crime map — CrimeWatch Pro" }] }),
  component: MapPage,
});

declare global { interface Window { initCrimeMap?: () => void; google?: any; L?: any } }

// Risk classification by crime type
const RISK_COLORS = { high: "#ef4444", medium: "#f97316", low: "#eab308", safe: "#22c55e" } as const;
const HIGH = ["Assault", "Chain Snatching", "House Theft", "Vehicle Theft", "Bike Theft", "Missing Person", "Kidnapping", "Murder"];
const MED = ["Theft", "Mobile Theft", "Burglary", "Cyber Fraud", "Fraud", "Accident"];
const LOW = ["Vandalism", "Harassment", "Suspicious Activity"];
function riskLevel(crime_type: string): keyof typeof RISK_COLORS {
  if (HIGH.some((k) => crime_type?.includes(k))) return "high";
  if (MED.some((k) => crime_type?.includes(k))) return "medium";
  if (LOW.some((k) => crime_type?.includes(k))) return "low";
  return "safe";
}
const svgPin = (color: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='34' height='44' viewBox='0 0 34 44'><defs><filter id='s' x='-50%' y='-50%' width='200%' height='200%'><feDropShadow dx='0' dy='2' stdDeviation='2' flood-opacity='0.35'/></filter></defs><path filter='url(#s)' d='M17 1C8.7 1 2 7.6 2 15.7 2 27.4 17 43 17 43s15-15.6 15-27.3C32 7.6 25.3 1 17 1z' fill='${color}' stroke='white' stroke-width='2'/><circle cx='17' cy='16' r='5.5' fill='white'/></svg>`,
  )}`;

function popupHtml(a: any) {
  const risk = riskLevel(a.crime_type);
  const badge = { high: "High risk", medium: "Medium risk", low: "Low risk", safe: "Info" }[risk];
  return `<div style="color:#0f172a;max-width:270px;font-family:system-ui">
    ${a.image_url ? `<img src="${a.image_url}" style="width:100%;height:130px;object-fit:cover;border-radius:8px;margin-bottom:8px"/>` : ""}
    <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
      <span style="background:${RISK_COLORS[risk]};color:white;font-size:11px;padding:2px 8px;border-radius:999px;font-weight:600">${badge}</span>
      <span style="font-size:11px;color:#64748b">${a.status ?? "approved"}</span>
    </div>
    <div style="font-weight:700;font-size:14px">${a.title}</div>
    <div style="font-size:12px;color:#334155;margin-bottom:2px">${a.crime_type} · by ${a.reporter_name}</div>
    <p style="font-size:12px;margin:6px 0;color:#475569">${a.description}</p>
    <div style="font-size:11px;color:#64748b">📍 ${a.location}, ${a.city}</div>
    <div style="font-size:11px;color:#64748b">🕒 ${new Date(a.date_time).toLocaleString()}</div>
  </div>`;
}

function MapPage() {
  const qc = useQueryClient();
  const { data: alerts = [] } = useQuery(approvedAlertsQuery);

  const mapRef = useRef<HTMLDivElement>(null);
  const gMap = useRef<any>(null);
  const gHeat = useRef<any>(null);
  const gMarkers = useRef<any[]>([]);
  const gMe = useRef<any>(null);
  const lMap = useRef<any>(null);
  const lHeatLayer = useRef<any>(null);
  const lMarkers = useRef<any[]>([]);
  const lMe = useRef<any>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [provider, setProvider] = useState<"loading" | "google" | "leaflet">("loading");
  const [heat, setHeat] = useState(false);
  const [locating, setLocating] = useState(false);
  const [searching, setSearching] = useState(false);

  // ---------- Google Maps loader with Leaflet fallback ----------
  useEffect(() => {
    const key = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
    const channel = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID;

    let cancelled = false;
    let fallbackTimer: number | null = null;

    const startLeaflet = async () => {
      if (cancelled || provider !== "loading") return;
      // Load Leaflet CSS + JS from CDN
      if (!document.querySelector('link[data-leaflet]')) {
        const l = document.createElement("link");
        l.rel = "stylesheet"; l.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        l.setAttribute("data-leaflet", "1"); document.head.appendChild(l);
      }
      if (!window.L) {
        await new Promise<void>((res, rej) => {
          const s = document.createElement("script");
          s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
          s.onload = () => res(); s.onerror = () => rej(new Error("Leaflet failed"));
          document.head.appendChild(s);
        });
        // Heat plugin
        await new Promise<void>((res) => {
          const s = document.createElement("script");
          s.src = "https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js";
          s.onload = () => res(); s.onerror = () => res();
          document.head.appendChild(s);
        });
      }
      if (cancelled || !mapRef.current) return;
      const L = window.L;
      lMap.current = L.map(mapRef.current, { zoomControl: true }).setView([TN_CENTER.lat, TN_CENTER.lng], 7);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: "© OpenStreetMap",
      }).addTo(lMap.current);
      lMap.current.fitBounds([[TN_BOUNDS.south, TN_BOUNDS.west], [TN_BOUNDS.north, TN_BOUNDS.east]]);
      setProvider("leaflet");
    };

    window.initCrimeMap = () => {
      if (cancelled) return;
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      if (!mapRef.current || !window.google?.maps) { startLeaflet(); return; }
      try {
        gMap.current = new window.google.maps.Map(mapRef.current, {
          center: TN_CENTER, zoom: 7,
          mapTypeControl: true,
          mapTypeControlOptions: {
            style: window.google.maps.MapTypeControlStyle.HORIZONTAL_BAR,
            mapTypeIds: ["roadmap", "satellite", "terrain", "hybrid"],
          },
          streetViewControl: true, fullscreenControl: true, zoomControl: true,
          gestureHandling: "greedy",
        });
        gMap.current.fitBounds(new window.google.maps.LatLngBounds(
          { lat: TN_BOUNDS.south, lng: TN_BOUNDS.west },
          { lat: TN_BOUNDS.north, lng: TN_BOUNDS.east },
        ));
        setProvider("google");
      } catch (e) {
        console.warn("Google Maps init failed, falling back to Leaflet", e);
        startLeaflet();
      }
    };

    if (!key) { startLeaflet(); return; }
    if (window.google?.maps) { window.initCrimeMap(); }
    else if (!document.querySelector("script[data-gmaps]")) {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=visualization,places&loading=async&callback=initCrimeMap&channel=${channel}`;
      script.async = true;
      script.setAttribute("data-gmaps", "1");
      script.onerror = () => startLeaflet();
      document.head.appendChild(script);
    }
    // Safety fallback: if Google never initialises within 8s, switch to Leaflet
    fallbackTimer = window.setTimeout(() => { if (!gMap.current && !lMap.current) startLeaflet(); }, 8000);

    return () => { cancelled = true; if (fallbackTimer) window.clearTimeout(fallbackTimer); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Render markers + heatmap ----------
  useEffect(() => {
    if (provider === "loading") return;
    const pts = alerts.filter((a) => a.latitude && a.longitude);

    if (provider === "google" && gMap.current && window.google) {
      gMarkers.current.forEach((m) => m.setMap(null));
      gMarkers.current = [];
      if (gHeat.current) { gHeat.current.setMap(null); gHeat.current = null; }

      const heatData: any[] = [];
      for (const a of pts) {
        const risk = riskLevel(a.crime_type);
        const marker = new window.google.maps.Marker({
          position: { lat: a.latitude, lng: a.longitude },
          map: heat ? null : gMap.current,
          title: a.title,
          icon: { url: svgPin(RISK_COLORS[risk]), scaledSize: new window.google.maps.Size(34, 44), anchor: new window.google.maps.Point(17, 42) },
          animation: window.google.maps.Animation.DROP,
        });
        const info = new window.google.maps.InfoWindow({ content: popupHtml(a) });
        marker.addListener("click", () => info.open({ map: gMap.current, anchor: marker }));
        gMarkers.current.push(marker);
        heatData.push(new window.google.maps.LatLng(a.latitude, a.longitude));
      }
      if (heat && window.google.maps.visualization && heatData.length) {
        gHeat.current = new window.google.maps.visualization.HeatmapLayer({
          data: heatData, map: gMap.current, radius: 36, opacity: 0.8,
          gradient: ["rgba(34,197,94,0)", "rgba(234,179,8,0.7)", "rgba(249,115,22,0.85)", "rgba(239,68,68,1)"],
        });
      }
    }

    if (provider === "leaflet" && lMap.current && window.L) {
      const L = window.L;
      lMarkers.current.forEach((m) => lMap.current.removeLayer(m));
      lMarkers.current = [];
      if (lHeatLayer.current) { lMap.current.removeLayer(lHeatLayer.current); lHeatLayer.current = null; }

      if (!heat) {
        for (const a of pts) {
          const risk = riskLevel(a.crime_type);
          const icon = L.icon({ iconUrl: svgPin(RISK_COLORS[risk]), iconSize: [34, 44], iconAnchor: [17, 42], popupAnchor: [0, -38] });
          const m = L.marker([a.latitude, a.longitude], { icon }).addTo(lMap.current).bindPopup(popupHtml(a));
          lMarkers.current.push(m);
        }
      } else if ((L as any).heatLayer) {
        lHeatLayer.current = (L as any).heatLayer(pts.map((a) => [a.latitude, a.longitude, 0.7]), {
          radius: 32, blur: 24, gradient: { 0.2: "#eab308", 0.5: "#f97316", 0.9: "#ef4444" },
        }).addTo(lMap.current);
      }
    }
  }, [alerts, provider, heat]);

  // ---------- Realtime updates ----------
  useEffect(() => {
    const channel = supabase
      .channel("map-crime-reports")
      .on("postgres_changes", { event: "*", schema: "public", table: "crime_reports" }, () => {
        qc.invalidateQueries({ queryKey: ["approvedAlerts"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [qc]);

  // ---------- Locate Me ----------
  const locateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude, lng = pos.coords.longitude;
        if (provider === "google" && gMap.current) {
          if (gMe.current) gMe.current.setMap(null);
          gMe.current = new window.google.maps.Marker({
            position: { lat, lng }, map: gMap.current, title: "You are here",
            icon: {
              path: window.google.maps.SymbolPath.CIRCLE, scale: 10,
              fillColor: "#3b82f6", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3,
            },
          });
          gMap.current.panTo({ lat, lng }); gMap.current.setZoom(14);
        } else if (provider === "leaflet" && lMap.current) {
          const L = window.L;
          if (lMe.current) lMap.current.removeLayer(lMe.current);
          lMe.current = L.circleMarker([lat, lng], { radius: 10, color: "#fff", weight: 3, fillColor: "#3b82f6", fillOpacity: 1 }).addTo(lMap.current);
          lMap.current.setView([lat, lng], 14);
        }
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  // ---------- Search (Google Geocoder or Nominatim fallback) ----------
  const doSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = searchInputRef.current?.value?.trim();
    if (!q) return;
    setSearching(true);
    try {
      if (provider === "google" && window.google?.maps) {
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ address: `${q}, Tamil Nadu, India` }, (results: any, status: string) => {
          if (status === "OK" && results?.[0]) {
            gMap.current.panTo(results[0].geometry.location);
            gMap.current.setZoom(13);
          }
          setSearching(false);
        });
        return;
      }
      // Fallback: OpenStreetMap Nominatim (works for Leaflet or if Geocoder blocked)
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(q + ", Tamil Nadu")}`,
        { headers: { Accept: "application/json" } },
      );
      const json = await res.json();
      if (json?.[0]) {
        const lat = parseFloat(json[0].lat), lng = parseFloat(json[0].lon);
        if (lMap.current) lMap.current.setView([lat, lng], 13);
        else if (gMap.current) { gMap.current.panTo({ lat, lng }); gMap.current.setZoom(13); }
      }
    } finally { setSearching(false); }
  };

  const counts = useMemo(() => {
    const c = { high: 0, medium: 0, low: 0, safe: 0 };
    for (const a of alerts) if (a.latitude && a.longitude) c[riskLevel(a.crime_type)]++;
    return c;
  }, [alerts]);

  return (
    <Card className="glass-card border-white/10">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" /> Tamil Nadu crime map
          </CardTitle>
          <CardDescription>
            {alerts.length} approved incidents · live updates ·{" "}
            <span className="text-red-400">● {counts.high} high</span>{" "}
            <span className="text-orange-400">● {counts.medium} med</span>{" "}
            <span className="text-yellow-400">● {counts.low} low</span>{" "}
            <span className="text-emerald-400">● {counts.safe} info</span>
          </CardDescription>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form onSubmit={doSearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input ref={searchInputRef} placeholder="Search district, city, area, pincode" className="w-64 pl-8" />
            </div>
            <Button type="submit" variant="secondary" size="sm" disabled={searching}>
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Go"}
            </Button>
          </form>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={locateMe} disabled={locating}>
              {locating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LocateFixed className="mr-2 h-4 w-4" />} Locate me
            </Button>
            <Button variant={heat ? "default" : "outline"} size="sm" onClick={() => setHeat((v) => !v)}>
              <Flame className="mr-2 h-4 w-4" /> {heat ? "Heatmap on" : "Heatmap"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative h-[72vh] w-full overflow-hidden rounded-xl border border-white/10 bg-muted">
          <div ref={mapRef} className="absolute inset-0" />
          {provider === "loading" && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-background/60 backdrop-blur-sm">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Loading interactive map…</p>
            </div>
          )}
          {provider === "leaflet" && (
            <div className="absolute right-3 top-3 z-[500] rounded-md bg-background/80 px-2 py-1 text-xs text-muted-foreground shadow">
              OpenStreetMap (fallback)
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
