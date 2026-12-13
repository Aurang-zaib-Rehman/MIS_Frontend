import { cn } from "@/utils";

export interface TabOption<T extends string> {
  key: T;
  label: string;
}

interface TabSwitchProps<T extends string> {
  tabs: TabOption<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  ariaLabel: string;
  compact?: boolean;
}

function TabSwitch<T extends string>({
  tabs,
  activeKey,
  onChange,
  ariaLabel,
  compact = false,
}: TabSwitchProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex flex-wrap gap-1 rounded-xl bg-gray-100 p-1",
        compact ? "dark:bg-gray-800/70" : "dark:bg-gray-900",
      )}
    >
      {tabs.map((tab) => {
        const selected = activeKey === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.key)}
            className={cn(
              "flex-1 rounded-lg font-medium transition sm:flex-none",
              compact ? "px-3 py-2 text-xs sm:text-sm" : "px-4 py-2.5 text-sm",
              selected
                ? "bg-white text-brand-600 shadow-theme-xs dark:bg-gray-800 dark:text-brand-400"
                : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default TabSwitch;
