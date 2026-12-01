import { MapPin, CheckCircle2, Clock } from "lucide-react";

const FILTERS = [
  { id: "ALL", label: "All" },
  { id: "MEDICAL", label: "Medical" },
  { id: "FLOOD", label: "Flood" },
  { id: "FIRE", label: "Fire" },
  { id: "TRAPPED", label: "Trapped" },
];

const SEVERITY_STYLES = {
  MEDICAL: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-400 dark:border-red-900",
  FIRE: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-400 dark:border-orange-900",
  FLOOD: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-400 dark:border-sky-900",
  TRAPPED: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-900",
};

export function IncidentDrawer({
  packets,
  activeFilter,
  onFilterChange,
  selectedId,
  onSelect,
  onAcknowledge,
}) {
  return (
    <aside className="w-full md:w-[390px] h-[48vh] md:h-full bg-white dark:bg-zinc-900 border-t md:border-t-0 md:border-r border-zinc-200 dark:border-zinc-800 flex flex-col order-2 md:order-1">
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 overflow-x-auto">
        {FILTERS.map((tab) => {
          const active = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onFilterChange(tab.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                active
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-zinc-200 dark:divide-zinc-800">
        {packets.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
            No active beacons matching current filter.
          </div>
        ) : (
          packets.map((pkt) => {
            const isSelected = pkt.messageId === selectedId;
            const formattedTime = new Date(pkt.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={pkt.messageId}
                onClick={() => onSelect(pkt)}
                className={`p-4 transition cursor-pointer ${
                  isSelected
                    ? "bg-zinc-100/90 dark:bg-zinc-800/70"
                    : "hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      SEVERITY_STYLES[pkt.emergencyType] || SEVERITY_STYLES.MEDICAL
                    }`}
                  >
                    {pkt.emergencyType}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formattedTime} · {pkt.hopCount} {pkt.hopCount === 1 ? "hop" : "hops"}
                  </span>
                </div>

                <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-snug mb-2.5">
                  {pkt.message}
                </p>

                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    {pkt.latitude.toFixed(4)}, {pkt.longitude.toFixed(4)}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAcknowledge(pkt.messageId);
                    }}
                    className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Resolve
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}