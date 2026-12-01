import { useEffect, useRef } from "react";
import L from "leaflet";

const OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export function DispatchMap({ packets, selectedPacket, isDark, onSelectPacket }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersRef = useRef(new Map());

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const markers = markersRef.current;
    const map = L.map(containerRef.current, {
      zoomControl: false,
    }).setView([22.5726, 88.3639], 13);

    L.control.zoom({ position: "bottomright" }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    tileLayerRef.current = L.tileLayer(OSM_TILE_URL, {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
      className: isDark ? "dark-map-tiles" : "",
    }).addTo(map);
  }, [isDark]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const activeIds = new Set(packets.map((p) => p.messageId));

    for (const [id, marker] of markersRef.current.entries()) {
      if (!activeIds.has(id)) {
        map.removeLayer(marker);
        markersRef.current.delete(id);
      }
    }

    packets.forEach((pkt) => {
      const isSelected = selectedPacket?.messageId === pkt.messageId;
      const icon = L.divIcon({
        className: "",
        html: `<div class="incident-marker ${isSelected ? "is-selected" : ""}"></div>`,
        iconSize: [16, 16],
      });

      if (markersRef.current.has(pkt.messageId)) {
        markersRef.current.get(pkt.messageId).setIcon(icon);
      } else {
        const marker = L.marker([pkt.latitude, pkt.longitude], { icon })
          .addTo(map)
          .bindPopup(
            `<div style="font-size:12px; line-height:1.45; min-width:170px;">
              <div style="font-weight:600; color:#dc2626; margin-bottom:2px;">${pkt.emergencyType} · ${pkt.senderName}</div>
              <div style="color:#27272a; margin-bottom:4px;">${pkt.message}</div>
              <div style="font-family:monospace; font-size:11px; color:#71717a;">Relayed via ${pkt.hopCount} mesh hop(s)</div>
            </div>`
          );

        marker.on("click", () => onSelectPacket(pkt));
        markersRef.current.set(pkt.messageId, marker);
      }
    });
  }, [packets, selectedPacket, onSelectPacket]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPacket) return;

    map.flyTo([selectedPacket.latitude, selectedPacket.longitude], 15, { duration: 0.65 });
    markersRef.current.get(selectedPacket.messageId)?.openPopup();
  }, [selectedPacket]);

  return (
    <main className="flex-1 h-[52vh] md:h-full relative order-1 md:order-2">
      <div ref={containerRef} className="w-full h-full z-0" />
    </main>
  );
}