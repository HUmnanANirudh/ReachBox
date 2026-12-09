import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { UserAvatar, buttonStyles } from "@/components";
import { cn } from "@/lib";
import { FAQ, PRIMARY_CTA } from "../content";
import { useChatPlayback, useScrollSteps, useStickToBottom } from "../hooks";
import { ChatBubble, Container, PageSection, SectionHeading, TypingBubble } from "../ui";
import "./faq-thread.css";

type Message = { side: "them" | "me"; text: string };

/** The whole conversation, in order: intro, each question and answer, then the sign-off. */
const MESSAGES: Message[] = [
  { side: "them", text: FAQ.intro },
  ...FAQ.items.flatMap((item): Message[] => [
    { side: "me", text: item.q },
    { side: "them", text: item.a },
  ]),
  { side: "them", text: FAQ.outro },
];

/** Who "sends" each item; the closing buttons count as one last item, paced like a send. */
const SENDERS = [...MESSAGES.map((m) => m.side), "me" as const];
/** The intro is always shown; each later item (and the buttons) is one scroll step. */
const STEPS = SENDERS.length - 1;
/** Scroll distance per step, in viewport heights. */
const VH_PER_STEP = 12;

const prefersReducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * FAQ as a chat driven by scroll: the panel sticks while the section scrolls past,
 * and each bit of scroll sends the next question or reply, played back with texting
 * beats and typing dots. Plays once: scrolling back up keeps every message.
 * Ends with the page's closing call to action. Reduced motion gets the full thread.
 */
export function FaqThread() {
  const [animated] = useState(() => !prefersReducedMotion());
  return (
    <PageSection id="faq" labelledBy="faq-heading" className="pb-24 md:pb-32">
      {/* Full Q&A for screen readers; the chat below is decorative. */}
      <dl className="sr-only">
        {FAQ.items.map((item) => (
          <div key={item.q}>
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
      {animated ? <ScrollThread /> : <StaticThread />}
    </PageSection>
  );
}

function ScrollThread() {
  const [ref, step] = useScrollSteps<HTMLDivElement>(STEPS);
  const { shown, typing } = useChatPlayback(SENDERS, 1 + step);
  const done = shown > MESSAGES.length;
  const listRef = useStickToBottom<HTMLOListElement>();

  const skipToEnd = () => {
    const el = ref.current;
    if (el) scrollTo({ top: el.offsetTop + el.offsetHeight - innerHeight, behavior: "smooth" });
  };

  return (
    <div ref={ref} style={{ height: `calc(100dvh + ${STEPS * VH_PER_STEP}vh)` }}>
      <div className="sticky top-0 flex h-dvh flex-col justify-center pt-24 pb-6">
        <Container width="prose" className="flex min-h-0 flex-col">
          <SectionHeading id="faq-heading" title={FAQ.title} align="center" />
          <ThreadPanel onSkip={done ? undefined : skipToEnd} className="h-140 max-h-full">
            {/*
              Newest at the bottom (the first item's auto margin pushes the thread down
              while it's short). Scrollable: wheel over it to read back; at either end
              the page scrolls on as normal. Messages are aria-hidden (the sr-only list
              above has them); the closing buttons are not.
            */}
            <ol
              ref={listRef}
              className="flex h-full flex-col gap-3 overflow-y-auto mask-t-from-92% pr-1 [scrollbar-width:thin] *:first:mt-auto"
            >
              {MESSAGES.slice(0, shown).map((m, i) => (
                <li key={i} aria-hidden data-side={m.side} className="chat-in shrink-0">
                  <ChatBubble side={m.side}>{m.text}</ChatBubble>
                </li>
              ))}
              {typing && (
                <li aria-hidden data-side="them" className="chat-in shrink-0">
                  <TypingBubble />
                </li>
              )}
              {done && <ThreadActions className="chat-in" />}
            </ol>
          </ThreadPanel>
        </Container>
      </div>
    </div>
  );
}

function StaticThread() {
  return (
    <Container width="prose" className="pt-24 md:pt-32">
      <SectionHeading id="faq-heading" title={FAQ.title} align="center" />
      <ThreadPanel>
        <ol className="space-y-3">
          {MESSAGES.map((m, i) => (
            <li key={i} aria-hidden>
              <ChatBubble side={m.side}>{m.text}</ChatBubble>
            </li>
          ))}
          <ThreadActions />
        </ol>
      </ThreadPanel>
    </Container>
  );
}

function ThreadPanel({
  onSkip,
  className,
  children,
}: {
  onSkip?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mt-8 flex min-h-0 flex-col rounded-3xl bg-white p-4 shadow-[0_24px_60px_-40px_rgb(24_24_27/0.35)] ring-1 ring-zinc-200/80 sm:p-6 md:mt-10",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-zinc-100 pb-4">
        <UserAvatar name={FAQ.from} size={36} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-zinc-900">{FAQ.from}</p>
          <p className="text-xs text-zinc-500">Usually replies within a day</p>
        </div>
        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="rounded-md px-2 py-1 text-[13px] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            Skip to end
          </button>
        )}
      </div>
      <div className="mt-5 min-h-0 flex-1">{children}</div>
    </div>
  );
}

/** The closing call to action, sent as the thread's last "message". */
function ThreadActions({ className }: { className?: string }) {
  return (
    <li className={cn("flex shrink-0 flex-wrap gap-2 pt-1", className)}>
      <a
        href={FAQ.contact.href}
        className={buttonStyles({ size: "lg", variant: "secondary", className: "px-5" })}
      >
        {FAQ.contact.label}
      </a>
      <Link to={PRIMARY_CTA.to} className={buttonStyles({ size: "lg", className: "px-5" })}>
        {PRIMARY_CTA.label}
      </Link>
    </li>
  );
}
