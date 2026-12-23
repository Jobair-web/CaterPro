"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { apiPost, friendlyError } from "@/lib/api";
import { Button, Card, FieldError, Input, Label, Textarea } from "@/components/ui";

const schema = z.object({
  name: z.string().min(2, "Your name is required"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().optional(),
  subject: z.string().min(3, "A subject helps us route your message"),
  message: z.string().min(10, "Please write at least 10 characters"),
});
type Values = z.infer<typeof schema>;

export default function ContactPage() {
  const [sending, setSending] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema) });
  const errors = form.formState.errors;
  const onSubmit = async (values: Values) => {
    setSending(true);
    try {
      await apiPost("/api/contact", values, false);
      toast.success("Message sent! We will get back to you soon.");
      form.reset();
    } catch (err) {
      toast.error(friendlyError(err, "Could not send your message. Please try again."));
    } finally { setSending(false); }
  };
  const info = [
    { icon: MapPin, label: "Office", value: "Dhaka, Bangladesh" },
    { icon: Phone, label: "Phone / WhatsApp", value: "+880 1XXX-XXXXXX" },
    { icon: Mail, label: "Email", value: "hello@caterpro.example" },
    { icon: Clock, label: "Support hours", value: "Sat–Thu, 9 AM – 9 PM" },
  ];
  return (
    <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold tracking-[0.25em] text-brass-dark uppercase">Contact</p>
        <h1 className="mt-2 font-display text-5xl text-forest">Talk to CaterPro</h1>
        <p className="mx-auto mt-3 max-w-xl text-ink/65">
          Questions about a booking, a partnership, or a menu? Send us a message.
        </p>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {info.map((row) => (
            <Card key={row.label} className="flex items-center gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brass/15 text-brass-dark">
                <row.icon className="h-5.5 w-5.5" />
              </span>
              <span>
                <span className="block text-xs font-bold tracking-wider text-ink/50 uppercase">{row.label}</span>
                <span className="mt-0.5 block font-medium text-forest">{row.value}</span>
              </span>
            </Card>
          ))}
          <Card className="bg-forest p-6 text-ivory">
            <h2 className="font-display text-2xl">Planning an event soon?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ivory/75">
              Try the AI assistant (bottom-right) — tell it your guest count and budget for instant package suggestions.
            </p>
          </Card>
        </div>
        <Card className="p-6 sm:p-8">
          <h2 className="font-display text-3xl text-forest">Send a message</h2>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="contact-name">Your name *</Label>
                <Input id="contact-name" placeholder="Full name" {...form.register("name")} />
                <FieldError message={errors.name?.message} />
              </div>
              <div>
                <Label htmlFor="contact-email">Email *</Label>
                <Input id="contact-email" type="email" placeholder="you@example.com" {...form.register("email")} />
                <FieldError message={errors.email?.message} />
              </div>
              <div>
                <Label htmlFor="contact-phone">Phone (optional)</Label>
                <Input id="contact-phone" placeholder="01XXXXXXXXX" {...form.register("phone")} />
              </div>
              <div>
                <Label htmlFor="contact-subject">Subject *</Label>
                <Input id="contact-subject" placeholder="e.g. Wedding for 400 guests" {...form.register("subject")} />
                <FieldError message={errors.subject?.message} />
              </div>
            </div>
            <div>
              <Label htmlFor="contact-message">Message *</Label>
              <Textarea id="contact-message" placeholder="Tell us about your event or question…" {...form.register("message")} />
              <FieldError message={errors.message?.message} />
            </div>
            <Button type="submit" size="lg" loading={sending} className="w-full sm:w-auto">
              {!sending && <Send className="h-4.5 w-4.5" />} Send message
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
