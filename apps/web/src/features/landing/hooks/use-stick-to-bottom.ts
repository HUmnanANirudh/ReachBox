import { useEffect, useRef } from "react";

/**
 * Keeps a scrollable element pinned to its bottom as children are added (like a chat),
 * unless the reader has scrolled up; scrolling back to the bottom re-pins it.
 */
export function useStickToBottom<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let pinned = true;
    const onScroll = () => {
      pinned = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    };
    // Instant jump: the new bubble's own entry animation provides the motion.
    const observer = new MutationObserver(() => {
      if (pinned) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el, { childList: true });
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  return ref;
}
