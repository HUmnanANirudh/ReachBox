import { Calendar03Icon, Clock01Icon, DashboardSpeed01Icon } from "@hugeicons/core-free-icons";
import { scheduleEmailsSchema } from "@reachbox/shared";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button, Field, Icon, Input, Spinner, Textarea, useToast } from "@/components";
import { useScheduleEmails } from "@/hooks";
import { formatSendTime, formatTime, pluralize } from "@/lib";
import { LeadUpload } from "./lead-upload";
import { estimatePacing } from "./pacing";

type FieldErrors = Partial<
  Record<"subject" | "body" | "recipients" | "startAt" | "delayBetweenMs" | "hourlyLimit", string>
>;

const pad = (n: number) => String(n).padStart(2, "0");

/** datetime-local wants "YYYY-MM-DDTHH:mm" in local time. */
function toLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultStart(): string {
  const d = new Date(Date.now() + 15 * 60_000);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  return toLocalInput(d);
}

export function ComposePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const schedule = useScheduleEmails();

  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [leads, setLeads] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [startAt, setStartAt] = useState(defaultStart);
  const [delaySeconds, setDelaySeconds] = useState("2");
  const [hourlyLimit, setHourlyLimit] = useState("200");
  const [errors, setErrors] = useState<FieldErrors>({});

  const start = startAt ? new Date(startAt) : null;
  const delayMs = Math.round(Number(delaySeconds) * 1000);
  const limit = Number(hourlyLimit);
  const pacing =
    leads.length > 0 && start && delayMs >= 0 && limit > 0
      ? estimatePacing(leads.length, start, delayMs, limit)
      : null;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = scheduleEmailsSchema.safeParse({
      subject,
      body,
      recipients: leads,
      startAt: start && !Number.isNaN(start.getTime()) ? start.toISOString() : "",
      delayBetweenMs: delayMs,
      hourlyLimit: limit,
    });
    if (!result.success) {
      const flat = z.flattenError(result.error).fieldErrors;
      setErrors(Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0]])));
      return;
    }
    setErrors({});
    schedule.mutate(result.data, {
      onSuccess: ({ count }) => {
        toast.show({
          tone: "success",
          title: `${pluralize(count, "email")} scheduled`,
          description: `First send ${formatSendTime(result.data.startAt).toLowerCase()}.`,
        });
        void navigate({ to: "/scheduled" });
      },
      onError: () =>
        toast.show({
          tone: "error",
          title: "Couldn't schedule emails",
          description: "Try again in a moment.",
        }),
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mx-auto flex max-w-5xl flex-col gap-8 px-6 pt-8 pb-16"
    >
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-zinc-900">New campaign</h1>
          <p className="mt-1 text-sm text-zinc-500">
            One email, sent to every lead in your file at the pace you set.
          </p>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Message */}
        <section aria-labelledby="message-heading" className="flex flex-col gap-5">
          <h2 id="message-heading" className="sr-only">
            Message
          </h2>
          <Field label="Recipients" htmlFor="leads" error={errors.recipients}>
            <LeadUpload
              leads={leads}
              fileName={fileName}
              onChange={(next, name) => {
                setLeads(next);
                setFileName(name);
                if (next.length) setErrors((e) => ({ ...e, recipients: undefined }));
              }}
            />
          </Field>
          <Field label="Subject" htmlFor="subject" error={errors.subject}>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Quick question about your outbound process"
              aria-invalid={!!errors.subject}
              aria-describedby={errors.subject ? "subject-error" : undefined}
            />
          </Field>
          <Field label="Body" htmlFor="body" error={errors.body}>
            <Textarea
              id="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={12}
              placeholder="Hi there, …"
              aria-invalid={!!errors.body}
              aria-describedby={errors.body ? "body-error" : undefined}
              className="min-h-64 resize-y"
            />
          </Field>
        </section>

        {/* Schedule */}
        <aside
          aria-labelledby="schedule-heading"
          className="flex flex-col gap-5 lg:border-l lg:border-zinc-200 lg:pl-10"
        >
          <h2 id="schedule-heading" className="text-sm font-semibold text-zinc-900">
            Schedule
          </h2>
          <Field label="Start time" htmlFor="startAt" error={errors.startAt}>
            <Input
              id="startAt"
              type="datetime-local"
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
              aria-invalid={!!errors.startAt}
              className="tabular-nums"
            />
          </Field>
          <Field
            label="Delay between emails"
            htmlFor="delay"
            hint="Minimum gap between two sends."
            error={errors.delayBetweenMs}
          >
            <div className="relative">
              <Input
                id="delay"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={delaySeconds}
                onChange={(e) => setDelaySeconds(e.target.value)}
                aria-invalid={!!errors.delayBetweenMs}
                className="pr-10 tabular-nums"
              />
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-zinc-500">
                sec
              </span>
            </div>
          </Field>
          <Field
            label="Hourly limit"
            htmlFor="hourlyLimit"
            hint="Emails over the limit move to the next hour."
            error={errors.hourlyLimit}
          >
            <div className="relative">
              <Input
                id="hourlyLimit"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={hourlyLimit}
                onChange={(e) => setHourlyLimit(e.target.value)}
                aria-invalid={!!errors.hourlyLimit}
                className="pr-16 tabular-nums"
              />
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-zinc-500">
                / hour
              </span>
            </div>
          </Field>

          <dl className="flex flex-col gap-2.5 rounded-lg bg-zinc-50 p-4 text-[13px] ring-1 ring-zinc-200/70">
            <SummaryRow
              icon={Calendar03Icon}
              label="Recipients"
              value={leads.length ? leads.length.toLocaleString() : "—"}
            />
            <SummaryRow
              icon={DashboardSpeed01Icon}
              label="Pace"
              value={pacing ? `${pacing.perHour.toLocaleString()} / hour` : "—"}
            />
            <SummaryRow
              icon={Clock01Icon}
              label="Last send"
              value={
                pacing
                  ? pacing.lastSendAt.toDateString() === start?.toDateString()
                    ? `≈ ${formatTime(pacing.lastSendAt)}`
                    : `≈ ${formatSendTime(pacing.lastSendAt.toISOString())}`
                  : "—"
              }
            />
          </dl>

          <Button type="submit" size="lg" disabled={schedule.isPending} className="w-full">
            {schedule.isPending && <Spinner className="text-white/80" />}
            {schedule.isPending
              ? "Scheduling…"
              : leads.length
                ? `Schedule ${pluralize(leads.length, "email")}`
                : "Schedule"}
          </Button>
        </aside>
      </div>
    </form>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: Parameters<typeof Icon>[0]["icon"];
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon icon={icon} size={14} className="text-zinc-400" />
      <dt className="text-zinc-500">{label}</dt>
      <dd className="ml-auto font-medium text-zinc-800 tabular-nums">{value}</dd>
    </div>
  );
}
