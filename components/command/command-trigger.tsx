"use client";

import { useSyncExternalStore } from "react";
import { Search } from "lucide-react";

import { OPEN_COMMAND_MENU_EVENT } from "@/lib/command/events";
import { cn } from "@/lib/utils";

const noop = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);
const serverIsApple = () => false;

function preload() {
  void import("@/components/command/command-menu");
}

export default function CommandTrigger({ compact = false }: { compact?: boolean }) {
  const apple = useSyncExternalStore(noop, isApple, serverIsApple);

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_MENU_EVENT))}
      onPointerEnter={preload}
      onFocus={preload}
      aria-label="Open command menu"
      aria-keyshortcuts="Meta+K Control+K /"
      title="Command menu"
      className={cn(
        "flex items-center gap-1.5 rounded-full text-muted-foreground transition-colors hover:text-foreground",
        compact ? "p-2" : "py-1 pr-1"
      )}
    >
      <Search aria-hidden className="h-4 w-4" />
      {!compact && (
        <kbd className="rounded border border-border px-1.5 py-0.5 font-sans text-[11px] leading-none">
          {apple ? "⌘K" : "Ctrl K"}
        </kbd>
      )}
    </button>
  );
}
