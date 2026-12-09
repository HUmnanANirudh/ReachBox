import { UserAvatar } from "@/components";
import { FAQ } from "../content";
import { ChatBubble, Container, PageSection, SectionHeading } from "../ui";

/**
 * FAQ styled as a chat thread. Each question is a native <details>: the visitor's
 * question is the summary (right bubble), the team's answer appears on expand.
 */
export function FaqThread() {
  return (
    <PageSection id="faq" labelledBy="faq-heading" className="py-24 md:py-32">
      <Container width="prose">
        <SectionHeading id="faq-heading" title={FAQ.title} align="center" />

        <div className="mt-12 rounded-3xl bg-white p-4 ring-1 ring-zinc-200/80 sm:p-6">
          <div className="flex items-center gap-3 border-b border-zinc-100 pb-4">
            <UserAvatar name={FAQ.from} size={36} />
            <div>
              <p className="text-sm font-medium text-zinc-900">{FAQ.from}</p>
              <p className="text-xs text-zinc-500">Usually replies within a day</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <ChatBubble side="them">{FAQ.intro}</ChatBubble>

            {FAQ.items.map((item) => (
              <details key={item.q} className="group space-y-3">
                <summary className="flex cursor-pointer list-none justify-end rounded-2xl [&::-webkit-details-marker]:hidden">
                  <ChatBubble
                    side="me"
                    className="transition-opacity group-open:opacity-100 hover:opacity-90"
                  >
                    {item.q}
                  </ChatBubble>
                </summary>
                <ChatBubble side="them" className="animate-fade-in">
                  {item.a}
                </ChatBubble>
              </details>
            ))}

            <ChatBubble side="them">
              <a
                href={FAQ.contact.href}
                className="font-medium text-accent-700 underline decoration-accent-300 underline-offset-4 hover:decoration-accent-600"
              >
                {FAQ.contact.label}
              </a>
            </ChatBubble>
          </div>
        </div>
      </Container>
    </PageSection>
  );
}
