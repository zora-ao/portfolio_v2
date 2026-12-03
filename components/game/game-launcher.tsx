"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

import ModalDialog from "@/components/ui/modal-dialog";
import { OPEN_GAME_EVENT } from "@/lib/command/events";

const ConnectFour = dynamic(() => import("@/components/game/connect-four"), {
  ssr: false,
});

export default function GameLauncher() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_GAME_EVENT, show);
    return () => window.removeEventListener(OPEN_GAME_EVENT, show);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="link-underline text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        Play
      </button>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        label="Connect Four"
        className="w-[min(92vw,720px)] rounded-2xl border border-border bg-background p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-lg font-semibold tracking-tight">Connect Four</h1>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close game"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
        {open && <ConnectFour />}
      </ModalDialog>
    </>
  );
}
