import { useEffect, useRef } from "react";
import L from "leaflet";
import type { Balloon } from "../types";
import { getNearestCity } from "../lib/geocode";
import { getCurrentWeather } from "../lib/weather";

type Props = {
  balloons: Balloon[];
  showWeather?: boolean;
  isReplaying?: boolean;
  replayCurrentTime?: number;
};

export default function MapView({
  balloons,
  showWeather = true,
  isReplaying = false,
  replayCurrentTime,
}: Props) {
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

    // Filter balloons based on replay time if in replay mode
    const filteredBalloons =
      isReplaying && replayCurrentTime
        ? balloons.filter((b) => (b.ts || 0) <= replayCurrentTime)
        : balloons;

    // Group points by balloon id (fallback to "unknown" if no id exists).
    const groups = new Map<string, Balloon[]>();
    for (const b of filteredBalloons) {
      if (typeof b.lat !== "number" || typeof b.lon !== "number") continue;
      const key = String(b.id ?? "unknown");
      const arr = groups.get(key) ?? [];
      arr.push(b);
      groups.set(key, arr);
    }

    // For each balloon: sort by time, draw a path, add a marker on the latest point.
    groups.forEach((points, key) => {
      points.sort((a, b) => (a.ts ?? 0) - (b.ts ?? 0));

      // path (history) - in replay mode, show animated drawing
      const latlngs = points.map((p) => [p.lat!, p.lon!] as [number, number]);
      if (latlngs.length >= 2) {
        const polylineColor = isReplaying ? "#ff6b6b" : "#7aa2ff";
        const polylineOpacity = isReplaying ? 1.0 : 0.8;

        L.polyline(latlngs, {
          color: polylineColor,
          weight: isReplaying ? 3 : 2,
          opacity: polylineOpacity,
        }).addTo(map);
      }

      // latest marker (or current marker in replay mode)
      if (points.length > 0) {
        const last = points[points.length - 1];

        // Create a custom icon for replay mode
        const markerIcon = isReplaying
          ? L.divIcon({
              className: "custom-marker",
              html: `<div style="background-color: #ff6b6b; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })
          : L.icon({
              iconUrl:
                "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
              shadowUrl:
                "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
              iconSize: [25, 41],
              iconAnchor: [12, 41],
              popupAnchor: [1, -34],
              shadowSize: [41, 41],
            });

        const marker = L.marker([last.lat!, last.lon!], {
          icon: markerIcon,
        }).addTo(map);
        marker.bindPopup("Loading…");
        marker.on("click", async () => {
          const city = await getNearestCity(last.lat!, last.lon!);
          let weatherLine = "";
          if (showWeather && !isReplaying) {
            const wx = await getCurrentWeather(last.lat!, last.lon!);
            weatherLine = wx
              ? `Temp: ${wx.temperature}°C, Wind: ${wx.windspeed} km/h<br/>`
              : "Weather unavailable<br/>";
          }

          const timeInfo =
            isReplaying && last.ts
              ? `<br/><strong>Time:</strong> ${new Date(
                  last.ts
                ).toLocaleString()}`
              : "";

          marker.setPopupContent(
            `<b>Balloon ${key}</b><br/>${city}${timeInfo}<br/>${weatherLine}Lat: ${last.lat!.toFixed(
              3
            )}, Lon: ${last.lon!.toFixed(3)}`
          );
        });
      }
    });
  }, [balloons, showWeather, isReplaying, replayCurrentTime]);

  return <div id="map" style={{ width: "100%", height: "100%" }} />;
}
