"use client";

import { useState, useTransition, type BaseSyntheticEvent } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { ContactInput, ContactSchema } from "@/lib/schemas/contact-schema";
import { sendContactEmail } from "@/actions/contact-action";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const FIELD =
  "rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 text-foreground shadow-none focus-visible:border-foreground focus-visible:ring-0 aria-invalid:border-foreground aria-invalid:ring-0 dark:bg-transparent dark:aria-invalid:border-foreground";

function FieldMessage({ id, error }: { id: string; error?: FieldError }) {
  return (
    <p id={id} aria-live="polite" className="min-h-5 text-sm text-foreground">
      {error?.message}
    </p>
  );
}

export default function ContactForm() {
  const [isPending, startTransition] = useTransition();

  const form = useForm<ContactInput>({
    resolver: zodResolver(ContactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", message: "" },
  });
  const { errors } = form.formState;

  const [startedAt, setStartedAt] = useState(() => Date.now());

  const onSubmit = (data: ContactInput, event?: BaseSyntheticEvent) => {
    const target = event?.target;
    const website =
      target instanceof HTMLFormElement ? new FormData(target).get("website") : null;

    startTransition(async () => {
      const result = await sendContactEmail({
        ...data,
        website: typeof website === "string" ? website : "",
        startedAt,
      });

      if (result.success) {
        toast.success("Message sent successfully!");
        form.reset();
        setStartedAt(Date.now());
      } else {
        toast.error(result.error ?? "Failed to send message");
      }
    });
  };

  return (
    <form
      noValidate
      aria-labelledby="contact-form-title"
      aria-describedby="contact-form-note"
      onSubmit={form.handleSubmit(onSubmit)}
      className="w-full max-w-lg space-y-5 text-left"
    >
      <div>
        <h3 id="contact-form-title" className="text-base font-semibold text-foreground">
          Send a message
        </h3>
        <p id="contact-form-note" className="mt-1 text-sm text-muted-foreground">
          All fields are required.
        </p>
      </div>

      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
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

      <div className="space-y-1">
        <label htmlFor="contact-name" className="text-sm text-muted-foreground">
          Name
        </label>
        <Input
          id="contact-name"
          autoComplete="name"
          enterKeyHint="next"
          required
          aria-invalid={errors.name ? true : undefined}
          aria-describedby="contact-name-error"
          {...form.register("name")}
          className={FIELD}
        />
        <FieldMessage id="contact-name-error" error={errors.name} />
      </div>

      <div className="space-y-1">
        <label htmlFor="contact-email" className="text-sm text-muted-foreground">
          Email
        </label>
        <Input
          id="contact-email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          required
          aria-invalid={errors.email ? true : undefined}
          aria-describedby="contact-email-error"
          {...form.register("email")}
          className={FIELD}
        />
        <FieldMessage id="contact-email-error" error={errors.email} />
      </div>

      <div className="space-y-1">
        <label htmlFor="contact-message" className="text-sm text-muted-foreground">
          Message
        </label>
        <Textarea
          id="contact-message"
          rows={6}
          required
          minLength={10}
          maxLength={2000}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby="contact-message-error"
          {...form.register("message")}
          className={FIELD}
        />
        <FieldMessage id="contact-message-error" error={errors.message} />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-[opacity,transform] motion-reduce:transition-opacity hover:opacity-85 active:scale-[0.98] disabled:opacity-50"
      >
        {isPending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
