import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { approvedAlertsQuery } from "@/lib/queries";
import { TN_BOUNDS, TN_CENTER } from "@/lib/demo-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, MapPin } from "lucide-react";

export const Route = createFileRoute("/_authenticated/map")({
  head: () => ({ meta: [{ title: "Tamil Nadu crime map — CrimeWatch Pro" }] }),
  component: MapPage,
});

declare global { interface Window { initCrimeMap?: () => void; google?: any } }

function MapPage() {
  const { data: alerts = [] } = useQuery(approvedAlertsQuery);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapObj = useRef<any>(null);
  const heatLayerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [heat, setHeat] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const key = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
    const channel = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID;
    if (!key) return;

    window.initCrimeMap = () => {
      if (!mapRef.current) return;
      mapObj.current = new window.google.maps.Map(mapRef.current, {
        center: TN_CENTER,
        zoom: 7,
        restriction: {
          latLngBounds: { north: 15, south: 7, east: 82, west: 75 },
          strictBounds: false,
        },
        styles: [
          { elementType: "geometry", stylers: [{ color: "#1a1f2c" }] },
          { elementType: "labels.text.stroke", stylers: [{ color: "#1a1f2c" }] },
          { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
          { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#374151" }] },
          { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a3142" }] },
          { featureType: "water", elementType: "geometry", stylers: [{ color: "#0f172a" }] },
          { featureType: "poi", stylers: [{ visibility: "off" }] },
        ],
      });
      // Fit to TN bounds
      const b = new window.google.maps.LatLngBounds(
        { lat: TN_BOUNDS.south, lng: TN_BOUNDS.west },
        { lat: TN_BOUNDS.north, lng: TN_BOUNDS.east },
      );
      mapObj.current.fitBounds(b);
      setReady(true);
    };

    if (window.google?.maps) { window.initCrimeMap(); return; }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=visualization&loading=async&callback=initCrimeMap&channel=${channel}`;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!ready || !mapObj.current) return;
    // Clear previous
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    if (heatLayerRef.current) { heatLayerRef.current.setMap(null); heatLayerRef.current = null; }

    const pts: any[] = [];
    for (const a of alerts) {
      if (!a.latitude || !a.longitude) continue;
      const pos = { lat: a.latitude, lng: a.longitude };
      pts.push(new window.google.maps.LatLng(pos.lat, pos.lng));

      const marker = new window.google.maps.Marker({
        position: pos, map: heat ? null : mapObj.current, title: a.title,
        animation: window.google.maps.Animation.DROP,
      });
      const info = new window.google.maps.InfoWindow({
        content: `<div style="color:#111;max-width:260px;font-family:system-ui">
          ${a.image_url ? `<img src="${a.image_url}" style="width:100%;height:120px;object-fit:cover;border-radius:6px;margin-bottom:6px"/>` : ""}
          <strong style="font-size:14px">${a.crime_type}</strong>
          <div style="font-weight:600">${a.title}</div>
          <div style="font-size:12px;color:#555">by ${a.reporter_name}</div>
          <p style="font-size:12px;margin:6px 0">${a.description}</p>
          <small style="color:#777">📍 ${a.location}, ${a.city} · ${new Date(a.date_time).toLocaleString()}</small>
        </div>`,
      });
      marker.addListener("click", () => info.open({ map: mapObj.current, anchor: marker }));
      markersRef.current.push(marker);
    }

    if (heat && window.google.maps.visualization && pts.length) {
      heatLayerRef.current = new window.google.maps.visualization.HeatmapLayer({
        data: pts, map: mapObj.current, radius: 32, opacity: 0.75,
      });
    }
  }, [alerts, ready, heat]);

  return (
    <Card className="glass-card border-white/10">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Tamil Nadu crime map</CardTitle>
          <CardDescription>Approved incidents across all 38 districts · {alerts.length} pins</CardDescription>
        </div>
        <Button variant={heat ? "default" : "outline"} size="sm" onClick={() => setHeat((v) => !v)}>
          <Flame className="mr-2 h-4 w-4" /> {heat ? "Heatmap on" : "Heatmap"}
        </Button>
      </CardHeader>
      <CardContent>
        <div ref={mapRef} className="h-[72vh] w-full overflow-hidden rounded-xl border border-white/10 bg-muted" />
      </CardContent>
    </Card>
  );
}
