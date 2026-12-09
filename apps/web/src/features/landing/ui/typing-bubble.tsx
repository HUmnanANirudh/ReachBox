/** "Someone is typing" bubble: three pulsing dots (see faq-thread.css). */
export function TypingBubble() {
  return (
    <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-zinc-100 px-4 py-3.5">
      <span className="sr-only">The team is typing</span>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          data-typing-dot
          style={{ animationDelay: `${i * 160}ms` }}
          className="size-1.5 rounded-full bg-zinc-400"
        />
      ))}
    </div>
  );
}
