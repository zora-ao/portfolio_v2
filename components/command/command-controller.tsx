"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

import { OPEN_COMMAND_MENU_EVENT } from "@/lib/command/events";

const CommandMenu = dynamic(() => import("@/components/command/command-menu"), {
  ssr: false,
});

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement)
  );
}

export default function CommandController() {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);

  useEffect(() => {
    const show = () => {
      setLoaded(true);
      setOpen(true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const otherDialogOpen =
        !openRef.current && document.querySelector("dialog[open]") !== null;
      if (otherDialogOpen) return;

      const isShortcut = event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
      if (isShortcut) {
        event.preventDefault();
        if (openRef.current) setOpen(false);
        else show();
        return;
      }

      const isSlash =
        event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (isSlash && !openRef.current && !isTyping(event.target)) {
        event.preventDefault();
        show();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_MENU_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_MENU_EVENT, show);
    };
  }, []);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  return loaded ? <CommandMenu open={open} onClose={() => setOpen(false)} /> : null;
}
