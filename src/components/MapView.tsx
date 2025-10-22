import { useEffect, useRef } from "react";
import L from "leaflet";
import type { Balloon } from "../types";
import { getNearestCity } from "../lib/geocode";
import { getCurrentWeather } from "../lib/wetaher";

type Props = {
  balloons: Balloon[];
  showWeather?: boolean; // I can toggle weather on/off without changing callers
};

export default function MapView({ balloons, showWeather = true }: Props) {
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    // Create the map once and reuse it across renders.
    if (!mapRef.current) {
      const map = L.map("map").setView([20, 0], 2);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(map);
      mapRef.current = map;
    }

    const map = mapRef.current!;
    // Remove old markers while keeping the base tiles intact.
    map.eachLayer((layer: any) => {
      if (!layer._url) map.removeLayer(layer);
    });

    // One marker per valid balloon record.
    balloons.forEach((b, i) => {
      if (typeof b.lat !== "number" || typeof b.lon !== "number") return;
      const marker = L.marker([b.lat, b.lon]).addTo(map);
      marker.bindPopup("Loading…");
      marker.on("click", async () => {
        const city = await getNearestCity(b.lat!, b.lon!);
        let weatherLine = "";
        if (showWeather) {
          const wx = await getCurrentWeather(b.lat!, b.lon!);
          weatherLine = wx
            ? `Temp: ${wx.temperature}°C, Wind: ${wx.windspeed} km/h<br/>`
            : "Weather unavailable<br/>";
        }
        marker.setPopupContent(
          `<b>Balloon ${
            b.id ?? i
          }</b><br/>${city}<br/>${weatherLine}Lat: ${b.lat.toFixed(
            3
          )}, Lon: ${b.lon.toFixed(3)}`
        );
      });
    });
  }, [balloons, showWeather]);

  return <div id="map" style={{ width: "100%", height: "100%" }} />;
}
