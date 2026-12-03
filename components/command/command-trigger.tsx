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

export default function CommandTrigger({
  variant = "field",
  className,
}: {
  variant?: "field" | "icon";
  className?: string;
}) {
  const apple = useSyncExternalStore(noop, isApple, serverIsApple);
  const field = variant === "field";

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
        "flex items-center text-muted-foreground transition-colors hover:text-foreground",
        field
          ? "w-full max-w-60 gap-2.5 rounded-full border border-border py-2 pr-2 pl-3.5 text-sm hover:border-foreground/40"
          : "rounded-full p-2",
        className
      )}
    >
      <Search aria-hidden className="h-4 w-4 shrink-0" />
      {field && (
        <>
          <span aria-hidden>Search or jump to</span>
          <kbd className="ml-auto rounded border border-border px-1.5 py-0.5 font-sans text-[0.6875rem] leading-none">
            {apple ? "⌘K" : "Ctrl K"}
          </kbd>
        </>
      )}
    </button>
  );
}
