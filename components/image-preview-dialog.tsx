"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

import ModalDialog from "@/components/ui/modal-dialog";

type Preview = { image: string; title?: string; category?: string };

export default function ImagePreviewDialog({
  image,
  title,
  category,
  onClose,
}: {
  image: string | null;
  title?: string;
  category?: string;
  onClose: () => void;
}) {
  const [shown, setShown] = useState<Preview | null>(null);

  if (image && image !== shown?.image) {
    setShown({ image, title, category });
  }

  return (
    <ModalDialog
      open={image !== null}
      onClose={onClose}
      label={shown?.title ? `${shown.title} screenshot` : "Project screenshot"}
      className="w-[min(92vw,72rem)] max-w-none overflow-visible border-0 bg-transparent p-0"
    >
      {shown && (
        <div className="flex flex-col items-center gap-4">
          <Image
            src={shown.image}
            alt={shown.title ? `${shown.title} screenshot` : "Project screenshot"}
            width={1600}
            height={900}
            priority
            unoptimized
            sizes="(min-width: 1280px) 72rem, 92vw"
            className="w-full rounded-2xl object-contain"
          />

          <div className="flex items-center gap-3 rounded-full border border-border bg-background py-1.5 pr-1.5 pl-4">
            {shown.title && (
              <h2 className="text-sm font-semibold text-foreground">
                {shown.title}
              </h2>
            )}
            {shown.category && (
              <span className="text-xs text-muted-foreground">
                {shown.category}
              </span>
            )}
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-full p-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
