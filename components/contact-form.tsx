"use client";

import { useTransition } from "react";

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
import { ArrowRight } from "lucide-react";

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

  const onSubmit = (data: ContactInput) => {
    startTransition(async () => {
      const result = await sendContactEmail(data);

      if (result.success) {
        toast.success(
          "Message sent successfully!"
        );

        form.reset();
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
      <div className="space-y-1">
        <Input
          placeholder="Your Name"
          {...form.register("name")}
          className="rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 text-foreground shadow-none placeholder:text-muted-foreground/70 focus-visible:border-foreground focus-visible:ring-0 dark:bg-transparent"
        />

        {form.formState.errors.name && (
          <p className="text-xs text-destructive">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <Input
          type="email"
          placeholder="Your Email"
          {...form.register("email")}
          className="rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 text-foreground shadow-none placeholder:text-muted-foreground/70 focus-visible:border-foreground focus-visible:ring-0 dark:bg-transparent"
        />

        {form.formState.errors.email && (
          <p className="text-xs text-destructive">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <Textarea
          rows={6}
          placeholder="Your Message..."
          {...form.register("message")}
          className="rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 text-foreground shadow-none placeholder:text-muted-foreground/70 focus-visible:border-foreground focus-visible:ring-0 dark:bg-transparent"
        />

        {form.formState.errors.message && (
          <p className="text-xs text-destructive">
            {form.formState.errors.message.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="link-underline group inline-flex items-center gap-2 pb-1 font-mono text-xs uppercase tracking-[0.2em] text-foreground transition-opacity disabled:opacity-50"
      >
        {isPending ? "Sending…" : "Send message"}
        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
      </button>
    </form>
  );
}