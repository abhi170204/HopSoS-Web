import { useEffect, useState } from "react";
import { fetchActiveIncidents, connectToGridStream } from "./services/gridService";
import { TopNavBar } from "./components/TopNavBar";
import { IncidentDrawer } from "./components/IncidentDrawer";
import { DispatchMap } from "./components/DispatchMap";

export default function App() {
  const [packets, setPackets] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [selectedPacket, setSelectedPacket] = useState(null);
  const [isDark, setIsDark] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      try {
        const data = await fetchActiveIncidents();
        if (isMounted) {
          setPackets(data);
        }
      } catch (err) {
        console.error("Initial load error:", err);
      }
    }

    loadInitialData();

    const disconnect = connectToGridStream({
      onConnect: () => {
        if (isMounted) setIsConnected(true);
      },
      onDisconnect: () => {
        if (isMounted) setIsConnected(false);
      },
      onNewPacket: (incoming) => {
        if (!isMounted) return;
        setPackets((prev) =>
          prev.some((item) => item.messageId === incoming.messageId) ? prev : [incoming, ...prev]
        );
      },
    });

    return () => {
      isMounted = false;
      disconnect();
    };
  }, []);

  const filteredPackets =
    filter === "ALL" ? packets : packets.filter((p) => p.emergencyType === filter);

  const avgHops =
    packets.length > 0
      ? (packets.reduce((acc, item) => acc + item.hopCount, 0) / packets.length).toFixed(1)
      : "0.0";

  const handleResolveIncident = (messageId) => {
    setPackets((prev) => prev.filter((item) => item.messageId !== messageId));
    if (selectedPacket?.messageId === messageId) {
      setSelectedPacket(null);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <TopNavBar
        isConnected={isConnected}
        totalCount={packets.length}
        avgHops={avgHops}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <IncidentDrawer
          packets={filteredPackets}
          activeFilter={filter}
          onFilterChange={setFilter}
          selectedId={selectedPacket?.messageId}
          onSelect={setSelectedPacket}
          onAcknowledge={handleResolveIncident}
        />

        <DispatchMap
          packets={filteredPackets}
          selectedPacket={selectedPacket}
          isDark={isDark}
          onSelectPacket={setSelectedPacket}
        />
      </div>
    </div>
  );
}