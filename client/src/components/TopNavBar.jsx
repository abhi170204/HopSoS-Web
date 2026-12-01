import { Sun, Moon, Radio } from "lucide-react";

export function TopNavBar({ isConnected, totalCount, avgHops, isDark, onToggleTheme }) {
  return (
    <header className="h-14 px-5 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded bg-red-600 flex items-center justify-center text-white font-bold text-xs tracking-tight">
          HS
        </div>
        <div>
          <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 tracking-tight">
            HopSOS Dispatch
          </span>
          <span className="hidden sm:inline-block mx-2 text-zinc-300 dark:text-zinc-700">|</span>
          <span className="hidden sm:inline-block text-xs text-zinc-500 dark:text-zinc-400">
            Off-Grid Mesh Telemetry
          </span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden md:flex items-center gap-5 text-xs">
          <div>
            <span className="text-zinc-500 dark:text-zinc-400 mr-1.5">Active Reports:</span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {totalCount}
            </span>
          </div>
          <div>
            <span className="text-zinc-500 dark:text-zinc-400 mr-1.5">Mean Relay Hops:</span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {avgHops}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs">
          <Radio className={`w-3.5 h-3.5 ${isConnected ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500"}`} />
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {isConnected ? "Gateway Live" : "Reconnecting"}
          </span>
        </div>

        <button
          onClick={onToggleTheme}
          aria-label="Switch color theme"
          className="p-2 rounded-md text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}