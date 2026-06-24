import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { approvedAlertsQuery } from "@/lib/queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/map")({
  head: () => ({ meta: [{ title: "Crime map — CrimeWatch Pro" }] }),
  component: MapPage,
});

declare global { interface Window { initCrimeMap?: () => void; google?: any } }

const GATEWAY = "https://connector-gateway.lovable.dev/google_maps";

async function geocode(address: string): Promise<{ lat: number; lng: number } | null> {
  // Use server geocoding via gateway-proxied browser key fallback: use Maps JS Geocoder once loaded
  return new Promise((resolve) => {
    if (!window.google?.maps) return resolve(null);
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address }, (results: any, status: string) => {
      if (status === "OK" && results?.[0]) {
        const loc = results[0].geometry.location;
        resolve({ lat: loc.lat(), lng: loc.lng() });
      } else resolve(null);
    });
  });
}

function MapPage() {
  const { data: alerts = [] } = useQuery(approvedAlertsQuery);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapObj = useRef<any>(null);

  useEffect(() => {
    const key = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
    const channel = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID;
    if (!key) return;

    window.initCrimeMap = () => {
      if (!mapRef.current) return;
      mapObj.current = new window.google.maps.Map(mapRef.current, {
        center: { lat: 13.0827, lng: 80.2707 },
        zoom: 11,
      });
    };

    if (window.google?.maps) { window.initCrimeMap(); return; }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=initCrimeMap&channel=${channel}`;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!mapObj.current || alerts.length === 0) return;
    let cancelled = false;
    (async () => {
      const bounds = new window.google.maps.LatLngBounds();
      let placed = 0;
      for (const a of alerts) {
        let pos = a.latitude && a.longitude ? { lat: a.latitude, lng: a.longitude } : null;
        if (!pos) pos = await geocode(`${a.location}, ${a.area}, ${a.city}`);
        if (cancelled || !pos) continue;
        const marker = new window.google.maps.Marker({ position: pos, map: mapObj.current, title: a.title });
        const info = new window.google.maps.InfoWindow({
          content: `<div style="color:#111;max-width:240px"><strong>${a.crime_type}</strong><br/>${a.title}<br/><small>${a.reporter_name}</small><p>${a.description}</p><small>${a.location} · ${new Date(a.date_time).toLocaleString()}</small></div>`,
        });
        marker.addListener("click", () => info.open({ map: mapObj.current, anchor: marker }));
        bounds.extend(pos);
        placed++;
      }
      if (placed > 0) mapObj.current.fitBounds(bounds);
    })();
    return () => { cancelled = true; };
  }, [alerts]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Crime map</CardTitle>
        <CardDescription>Approved incidents plotted by location.</CardDescription>
      </CardHeader>
      <CardContent>
        <div ref={mapRef} className="h-[70vh] w-full overflow-hidden rounded-md border border-border/60 bg-muted" />
      </CardContent>
    </Card>
  );
}
