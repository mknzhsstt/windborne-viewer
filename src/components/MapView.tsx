import { useEffect, useRef } from "react";
import L from "leaflet";
import type { Balloon } from "../types";
import { getNearestCity } from "../lib/geocode";
import { getCurrentWeather } from "../lib/weather";

type Props = { balloons: Balloon[]; showWeather?: boolean };

export default function MapView({ balloons, showWeather = true }: Props) {
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map("map").setView([20, 0], 2);
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        {
          attribution:
            '&copy; <a href="https://carto.com/attributions">CARTO</a> | Windborne Viewer',
        }
      ).addTo(map);
      mapRef.current = map;
    }

    const map = mapRef.current!;
    map.eachLayer((layer: any) => {
      if (!layer._url) map.removeLayer(layer);
    });

    // Group points by balloon id (fallback to "unknown" if no id exists).
    const groups = new Map<string, Balloon[]>();
    for (const b of balloons) {
      if (typeof b.lat !== "number" || typeof b.lon !== "number") continue;
      const key = String(b.id ?? "unknown");
      const arr = groups.get(key) ?? [];
      arr.push(b);
      groups.set(key, arr);
    }

    // For each balloon: sort by time, draw a path, add a marker on the latest point.
    groups.forEach((points, key) => {
      points.sort((a, b) => (a.ts ?? 0) - (b.ts ?? 0));

      // path (history)
      const latlngs = points.map((p) => [p.lat!, p.lon!] as [number, number]);
      if (latlngs.length >= 2) {
        L.polyline(latlngs, {
          color: "#7aa2ff",
          weight: 2,
          opacity: 0.8,
        }).addTo(map);
      }

      // latest marker
      const last = points[points.length - 1];
      const marker = L.marker([last.lat!, last.lon!]).addTo(map);
      marker.bindPopup("Loading…");
      marker.on("click", async () => {
        const city = await getNearestCity(last.lat!, last.lon!);
        let weatherLine = "";
        if (showWeather) {
          const wx = await getCurrentWeather(last.lat!, last.lon!);
          weatherLine = wx
            ? `Temp: ${wx.temperature}°C, Wind: ${wx.windspeed} km/h<br/>`
            : "Weather unavailable<br/>";
        }
        marker.setPopupContent(
          `<b>Balloon ${key}</b><br/>${city}<br/>${weatherLine}Lat: ${last.lat!.toFixed(
            3
          )}, Lon: ${last.lon!.toFixed(3)}`
        );
      });
    });
  }, [balloons, showWeather]);

  return <div id="map" style={{ width: "100%", height: "100%" }} />;
}
