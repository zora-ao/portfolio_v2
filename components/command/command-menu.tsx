"use client";

import { Fragment, useEffect, useId, useMemo, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { CornerDownLeft, Search } from "lucide-react";

import ModalDialog from "@/components/ui/modal-dialog";
import { LABELS, scrollToSection } from "@/components/layout/section-nav";
import { OPEN_GAME_EVENT } from "@/lib/command/events";
import { useSnow } from "@/hooks/use-snow";
import { rankCommands } from "@/lib/command/search";
import { cn } from "@/lib/utils";
import { SECTIONS, profile, socials, type SectionId } from "@/data/profile";
import { projects } from "@/data/projects";
import { certificates } from "@/data/certificates";

type Group = "Navigate" | "Actions" | "Projects" | "Certificates" | "Social" | "Secret";

type Command = {
  id: string;
  label: string;
  group: Group;
  hint: string;
  keywords: readonly string[];
  hidden?: boolean;
  run: () => void;
};

function openExternal(href: string) {
  window.open(href, "_blank", "noopener,noreferrer");
}

export default function CommandMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const snow = useSnow();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  const commands = useMemo<Command[]>(() => {
    const goToSection = (id: SectionId) => {
      if (document.getElementById(id)) scrollToSection(id);
      else router.push(`/#${id}`);
    };
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";

    return [
      ...SECTIONS.map((id) => ({
        id: `section-${id}`,
        label: LABELS[id],
        group: "Navigate" as const,
        hint: "Section",
        keywords: ["go", "section", id],
        run: () => goToSection(id),
      })),
      ...(pathname === "/"
        ? []
        : [
            {
              id: "home",
              label: "Home",
              group: "Navigate" as const,
              hint: "Page",
              keywords: ["back", "start", "index"],
              run: () => router.push("/"),
            },
          ]),
      {
        id: "copy-email",
        label: "Copy email address",
        group: "Actions",
        hint: profile.email,
        keywords: ["email", "contact", "mail"],
        run: () => {
          navigator.clipboard
            .writeText(profile.email)
            .then(() => toast.success("Email copied to clipboard"))
            .catch(() => toast.error(`Couldn't copy. It's ${profile.email}`));
        },
      },
      {
        id: "send-email",
        label: "Send an email",
        group: "Actions",
        hint: "Opens your mail app",
        keywords: ["email", "contact", "mailto", "message"],
        run: () => {
          window.location.href = `mailto:${profile.email}`;
        },
      },
      {
        id: "theme",
        label: `Switch to ${nextTheme} theme`,
        group: "Actions",
        hint: "Theme",
        keywords: ["theme", "dark", "light", "mode", "appearance"],
        run: () => setTheme(nextTheme),
      },
      ...(snow.available
        ? [
            {
              id: "seasonal",
              label: snow.enabled ? "Turn seasonal effects off" : "Turn seasonal effects on",
              group: "Actions" as const,
              hint: "Snow and lights",
              keywords: ["snow", "christmas", "lights", "december", "holiday"],
              run: snow.toggle,
            },
          ]
        : []),
      ...(pathname === "/"
        ? [
            {
              id: "game",
              label: "Play Connect Four",
              group: "Actions" as const,
              hint: "Beat the bot",
              keywords: ["game", "play", "bot", "connect"],
              run: () => window.dispatchEvent(new Event(OPEN_GAME_EVENT)),
            },
          ]
        : []),
      ...projects.map((project) => ({
        id: `project-${project.title}`,
        label: project.title,
        group: "Projects" as const,
        hint: project.live ? "Open site" : "View code",
        keywords: [project.category, ...project.tech.map((tech) => tech.name)],
        run: () => {
          const href = project.live ?? project.github;
          if (href) openExternal(href);
        },
      })),
      ...certificates.map((certificate) => ({
        id: `certificate-${certificate.slug}`,
        label: certificate.name,
        group: "Certificates" as const,
        hint: certificate.issuer,
        keywords: [certificate.issuer, ...certificate.skills],
        run: () => router.push(`/certificates/${certificate.slug}`),
      })),
      ...socials.map((social) => ({
        id: `social-${social.label}`,
        label: social.label,
        group: "Social" as const,
        hint: "Profile",
        keywords: ["social", "profile", "follow"],
        run: () => openExternal(social.href),
      })),
      {
        id: "secret-hire",
        label: "hire carl",
        group: "Secret",
        hint: "Excellent choice",
        keywords: [],
        hidden: true,
        run: () => {
          goToSection("contact");
          toast.success("Excellent decision. Let's talk.");
        },
      },
      {
        id: "secret-coffee",
        label: "sudo make coffee",
        group: "Secret",
        hint: "Permission granted",
        keywords: [],
        hidden: true,
        run: () => toast("☕ Permission granted. Brewing…"),
      },
      {
        id: "secret-hello",
        label: "hello",
        group: "Secret",
        hint: "Say hi",
        keywords: [],
        hidden: true,
        run: () => toast("👋 Hi there! Thanks for stopping by."),
      },
    ];
  }, [pathname, resolvedTheme, router, setTheme, snow.available, snow.enabled, snow.toggle]);

  const results = rankCommands({ commands, query });
  const activeIndex = results.length === 0 ? -1 : Math.min(active, results.length - 1);
  const optionId = (index: number) => `${listId}-option-${index}`;

  useEffect(() => {
    if (activeIndex < 0) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" });
  });

  const handleClose = () => {
    setQuery("");
    setActive(0);
    onClose();
  };

  const run = (command: Command) => {
    handleClose();
    requestAnimationFrame(command.run);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + results.length) % results.length);
      return;
    }
    if (event.key === "Enter") {
      if (event.nativeEvent.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      const command = results[activeIndex];
      if (command) run(command);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      label="Command menu"
      className="mt-[12vh] mb-auto w-[min(92vw,36rem)] overflow-hidden rounded-xl border border-border bg-background p-0 shadow-2xl"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Search aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          role="combobox"
          aria-label="Search commands"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Type a command or search…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="h-13 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
        />
        <kbd className="hidden rounded border border-border px-1.5 py-0.5 text-[0.6875rem] text-muted-foreground sm:block">
          Esc
        </kbd>
      </div>

      <div id={listId} role="listbox" aria-label="Commands" className="max-h-[min(22rem,60vh)] overflow-y-auto p-2">
        {results.map((command, index) => {
          const startsGroup = index === 0 || results[index - 1]?.group !== command.group;
          return (
            <Fragment key={command.id}>
              {startsGroup && (
                <div role="presentation" className="px-2 pt-3 pb-1 text-xs text-muted-foreground first:pt-1">
                  {command.group}
                </div>
              )}
              <div
                id={optionId(index)}
                role="option"
                aria-selected={index === activeIndex}
                onPointerMove={() => {
                  if (index !== activeIndex) setActive(index);
                }}
                onClick={() => run(command)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-4 rounded-lg px-2.5 py-2 text-sm",
                  index === activeIndex ? "bg-muted text-foreground" : "text-foreground/85"
                )}
              >
                <span className="truncate">{command.label}</span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                  <span className="hidden max-w-[16ch] truncate sm:inline">{command.hint}</span>
                  {index === activeIndex && <CornerDownLeft aria-hidden className="h-3.5 w-3.5" />}
                </span>
              </div>
            </Fragment>
          );
        })}

        {results.length === 0 && (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">
            No results for “{query.trim()}”
          </p>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        {query.trim() ? `${results.length} results` : ""}
      </p>

      <div className="hidden items-center gap-4 border-t border-border px-4 py-2 text-xs text-muted-foreground sm:flex">
        <span>↑↓ to move</span>
        <span>↵ to select</span>
        <span className="ml-auto">Try “hire carl”</span>
      </div>
    </ModalDialog>
  );
}
