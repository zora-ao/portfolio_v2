"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { X } from "lucide-react";

const StackBreakout = dynamic(() => import("@/components/game/stack-breakout"), {
  ssr: false,
});

export default function GameLauncher() {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [open, setOpen] = useState(false);

  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          dialogRef.current?.showModal();
        }}
        className="link-underline text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        Play
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
        aria-label="Stack Breakout"
        className="m-auto w-[min(92vw,720px)] rounded-2xl border border-border bg-background p-6 text-foreground backdrop:bg-background/80 backdrop:backdrop-blur-sm"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Stack Breakout</h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close game"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {open && <StackBreakout />}
      </dialog>
    </>
  );
}
