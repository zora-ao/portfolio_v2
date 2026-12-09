"use client";

import {
  useCallback,
  useRef,
  useState,
  useTransition,
  type BaseSyntheticEvent,
  type KeyboardEvent,
} from "react";
import { useForm, type FieldError } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";

import { ContactInput, ContactSchema } from "@/lib/schemas/contact-schema";
import { sendContactEmail } from "@/actions/contact-action";
import { profile } from "@/data/profile";
import {
  playCarriageBell,
  playKeyClick,
} from "@/lib/contact/typewriter-audio";
import TypewriterIllustration, {
  type TypewriterHandle,
} from "@/components/contact/typewriter-illustration";

type ActiveField = "name" | "email" | "message";

const SHEET_INPUT =
  "w-full border-0 border-b border-foreground/20 bg-transparent py-1.5 text-[0.9375rem] text-foreground placeholder:text-muted-foreground/75 transition-colors focus:border-foreground focus:outline-none aria-invalid:border-foreground";

function FieldMessage({ id, error }: { id: string; error?: FieldError }) {
  return (
    <p
      id={id}
      aria-live="polite"
      className="min-h-4 text-xs font-medium text-foreground"
    >
      {error?.message}
    </p>
  );
}

export default function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeField, setActiveField] = useState<ActiveField>("name");
  const [dispatched, setDispatched] = useState(false);
  const [ejecting, setEjecting] = useState(false);

  const typewriterRef = useRef<TypewriterHandle | null>(null);

  const form = useForm<ContactInput>({
    resolver: zodResolver(ContactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", message: "" },
  });
  const { errors } = form.formState;

  const [startedAt, setStartedAt] = useState(() => Date.now());

  const handlePhysicalKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key;
      if (
        key.length === 1 ||
        key === "Backspace" ||
        key === "Enter" ||
        key === " "
      ) {
        typewriterRef.current?.triggerKey(key);
        if (soundEnabled) {
          if (key === "Enter") {
            playCarriageBell();
          } else {
            playKeyClick(key === " ");
          }
        }
      }
    },
    [soundEnabled]
  );

  const handleVirtualKey = useCallback(
    (key: string) => {
      if (dispatched) return;

      if (soundEnabled) {
        if (key === "Enter") {
          playCarriageBell();
        } else {
          playKeyClick(key === " ");
        }
      }

      const current = form.getValues(activeField) ?? "";

      if (key === "Backspace") {
        form.setValue(activeField, current.slice(0, -1), {
          shouldDirty: true,
          shouldTouch: true,
        });
        return;
      }

      if (key === "Enter") {
        if (activeField === "name") {
          setActiveField("email");
          document.getElementById("contact-email")?.focus();
        } else if (activeField === "email") {
          setActiveField("message");
          document.getElementById("contact-message")?.focus();
        } else {
          form.setValue("message", `${current}\n`, {
            shouldDirty: true,
            shouldTouch: true,
          });
        }
        return;
      }

      form.setValue(activeField, `${current}${key}`, {
        shouldDirty: true,
        shouldTouch: true,
      });
    },
    [activeField, dispatched, form, soundEnabled]
  );

  const handleCarriageBell = useCallback(() => {
    if (soundEnabled) playCarriageBell();
  }, [soundEnabled]);

  const onSubmit = (data: ContactInput, event?: BaseSyntheticEvent) => {
    const target = event?.target;
    const website =
      target instanceof HTMLFormElement
        ? new FormData(target).get("website")
        : null;

    startTransition(async () => {
      const result = await sendContactEmail({
        ...data,
        website: typeof website === "string" ? website : "",
        startedAt,
      });

      if (result.success) {
        if (soundEnabled) playCarriageBell();
        typewriterRef.current?.triggerSend();
        setEjecting(true);
        toast.success("Letter sent successfully!");
        window.setTimeout(() => {
          setEjecting(false);
          setDispatched(true);
          form.reset();
          setStartedAt(Date.now());
        }, 420);
      } else {
        toast.error(result.error ?? "Failed to send message");
      }
    });
  };

  return (
    <div className="w-full max-w-xl">
      {/* Top utility row */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Type on your keyboard or click the keys below</span>
        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          aria-pressed={soundEnabled}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
        >
          {soundEnabled ? (
            <>
              <Volume2 aria-hidden className="h-3.5 w-3.5" />
              Sound on
            </>
          ) : (
            <>
              <VolumeX aria-hidden className="h-3.5 w-3.5" />
              Sound off
            </>
          )}
        </button>
      </div>

      {/* Unified Typewriter + Physically Clamped Paper Sheet */}
      <TypewriterIllustration
        ref={typewriterRef}
        ejecting={ejecting}
        onVirtualKey={handleVirtualKey}
        onCarriageReturn={handleCarriageBell}
      >
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 text-xs text-muted-foreground">
          <span className="truncate">
            To:{" "}
            <strong className="font-medium text-foreground">
              {profile.email}
            </strong>
          </span>
          <span className="tabular-nums text-[0.7rem] text-muted-foreground">
            {dispatched ? "Dispatched" : `Editing ${activeField}`}
          </span>
        </div>

        {dispatched ? (
          <div role="status" aria-live="polite" className="py-6 text-center">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Letter dispatched
            </h3>
            <p className="mx-auto mt-1.5 max-w-[36ch] text-sm text-muted-foreground">
              Thanks for writing. I received your message and usually reply within 24 hours.
            </p>
            <button
              type="button"
              onClick={() => {
                setDispatched(false);
                setActiveField("name");
                typewriterRef.current?.triggerReturn();
              }}
              className="mt-5 inline-flex items-center rounded-full bg-foreground px-5 py-2 text-xs font-medium text-background transition-opacity hover:opacity-85"
            >
              Load a fresh sheet
            </button>
          </div>
        ) : (
          <form
            noValidate
            aria-labelledby="contact-form-title"
            aria-describedby="contact-form-note"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-3 text-left"
          >
            <div className="sr-only">
              <h3 id="contact-form-title">Send a message</h3>
              <p id="contact-form-note">All fields are required.</p>
            </div>

            {/* Honeypot */}
            <div
              aria-hidden
              className="absolute -left-[9999px] h-px w-px overflow-hidden"
            >
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-0.5">
                <label
                  htmlFor="contact-name"
                  className="text-xs font-medium text-muted-foreground"
                >
                  From
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  placeholder="Your name…"
                  required
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby="contact-name-error"
                  {...form.register("name")}
                  onFocus={() => setActiveField("name")}
                  onKeyDown={handlePhysicalKeyDown}
                  className={SHEET_INPUT}
                />
                <FieldMessage id="contact-name-error" error={errors.name} />
              </div>

              <div className="space-y-0.5">
                <label
                  htmlFor="contact-email"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Reply to
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  placeholder="you@company.com…"
                  required
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby="contact-email-error"
                  {...form.register("email")}
                  onFocus={() => setActiveField("email")}
                  onKeyDown={handlePhysicalKeyDown}
                  className={SHEET_INPUT}
                />
                <FieldMessage id="contact-email-error" error={errors.email} />
              </div>
            </div>

            <div className="space-y-0.5">
              <label
                htmlFor="contact-message"
                className="text-xs font-medium text-muted-foreground"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                minLength={10}
                maxLength={2000}
                placeholder="Tell me about your website, app, timeline, or idea…"
                aria-invalid={errors.message ? true : undefined}
                aria-describedby="contact-message-error"
                {...form.register("message")}
                onFocus={() => setActiveField("message")}
                onKeyDown={handlePhysicalKeyDown}
                className={`${SHEET_INPUT} resize-none leading-relaxed`}
              />
              <FieldMessage id="contact-message-error" error={errors.message} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-muted-foreground">
                All fields required
              </span>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-full bg-foreground px-5 py-2 text-xs font-semibold text-background transition-[opacity,transform] motion-reduce:transition-opacity hover:opacity-85 active:scale-[0.98] disabled:opacity-50"
              >
                {isPending ? "Sending…" : "Send letter"}
              </button>
            </div>
          </form>
        )}
      </TypewriterIllustration>
    </div>
  );
}
