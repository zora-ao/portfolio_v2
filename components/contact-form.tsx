"use client";

import { useState, useTransition, type BaseSyntheticEvent } from "react";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  ContactInput,
  ContactSchema,
} from "@/lib/schemas/contact-schema";

import { sendContactEmail } from "@/actions/contact-action";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function ContactForm() {
  const [isPending, startTransition] =
    useTransition();

  const form = useForm<ContactInput>({
    resolver: zodResolver(ContactSchema),

    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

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
        toast.success(
          "Message sent successfully!"
        );

        form.reset();
        setStartedAt(Date.now());
      } else {
        toast.error(
          result.error ??
            "Failed to send message"
        );
      }
    });
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="w-full max-w-lg space-y-6 text-left"
    >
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
        <Input
          placeholder="Name"
          {...form.register("name")}
          className="rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 text-foreground shadow-none placeholder:text-muted-foreground/70 focus-visible:border-foreground focus-visible:ring-0 dark:bg-transparent"
        />

        {form.formState.errors.name && (
          <p className="text-sm text-foreground">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <Input
          type="email"
          placeholder="Email"
          {...form.register("email")}
          className="rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 text-foreground shadow-none placeholder:text-muted-foreground/70 focus-visible:border-foreground focus-visible:ring-0 dark:bg-transparent"
        />

        {form.formState.errors.email && (
          <p className="text-sm text-foreground">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <Textarea
          rows={6}
          placeholder="Message"
          {...form.register("message")}
          className="rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 text-foreground shadow-none placeholder:text-muted-foreground/70 focus-visible:border-foreground focus-visible:ring-0 dark:bg-transparent"
        />

        {form.formState.errors.message && (
          <p className="text-sm text-foreground">
            {form.formState.errors.message.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background transition-[opacity,transform] hover:opacity-85 active:scale-[0.98] disabled:opacity-50"
      >
        {isPending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}