import { useEffect, useState } from "react";

type Sender = "me" | "them";

/** Pauses, in ms. Halved when playback is more than two messages behind. */
const BEAT = { send: 380, typing: 750, startTyping: 220 };

/**
 * Plays a chat forward toward `target` messages one at a time, like people texting:
 * "me" messages arrive after a short beat; "them" messages show typing first.
 * Only ever moves forward: a lower `target` (scrolling back up) changes nothing,
 * so once played, the conversation stays. `senders[i]` is who sends message i.
 */
export function useChatPlayback(senders: readonly Sender[], target: number) {
  const [shown, setShown] = useState(target);
  const [typing, setTyping] = useState(false);
  // Furthest target ever asked for: scrolling up mid-play still finishes what was reached.
  const [goal, setGoal] = useState(target);
  if (target > goal) setGoal(target);

  useEffect(() => {
    if (shown >= goal) return;
    const pace = (ms: number) => (goal - shown > 2 ? ms / 2 : ms);
    const t =
      senders[shown] === "them" && !typing
        ? setTimeout(() => setTyping(true), pace(BEAT.startTyping))
        : setTimeout(
            () => {
              setTyping(false);
              setShown((n) => n + 1);
            },
            pace(typing ? BEAT.typing : BEAT.send),
          );
    return () => clearTimeout(t);
  }, [senders, goal, shown, typing]);

  return { shown, typing };
}
