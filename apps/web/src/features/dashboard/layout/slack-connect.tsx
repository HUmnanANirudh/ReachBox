import { SlackIcon } from "@hugeicons/core-free-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { slackApi } from "@/api";
import { buttonStyles, Icon, useToast } from "@/components";

const OUTCOMES = {
  "#slack-connected": { tone: "success", title: "Slack connected" },
  "#slack-failed": { tone: "error", title: "Couldn't connect Slack" },
} as const;

/** Hourly-limit alerts in Slack. Hidden when the server has no Slack app set up. */
export function SlackConnect() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data } = useQuery({ queryKey: ["slack"], queryFn: slackApi.status });
  const connect = useMutation({
    mutationFn: slackApi.connectUrl,
    onSuccess: (url) => window.location.assign(url),
  });
  const disconnect = useMutation({
    mutationFn: slackApi.disconnect,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["slack"] }),
  });

  // Back from Slack's consent page: say how it went, once, then tidy the URL.
  useEffect(() => {
    const outcome = OUTCOMES[window.location.hash as keyof typeof OUTCOMES];
    if (!outcome) return;
    history.replaceState(null, "", window.location.pathname + window.location.search);
    toast.show(
      outcome.tone === "success"
        ? { ...outcome, description: "Hourly-limit alerts will post to your channel." }
        : { ...outcome, description: "Slack didn't finish the connection. Try again." },
    );
  }, [toast]);

  if (!data?.available) return null;
  return (
    <div className="px-3 pb-3">
      {data.channel ? (
        <div className="flex h-8 items-center gap-2.5 px-2.5 text-[13px] text-zinc-600">
          <Icon icon={SlackIcon} size={16} className="text-zinc-500" />
          <span className="min-w-0 flex-1 truncate" title="Hourly-limit alerts go here">
            Alerts in {data.channel}
          </span>
          <button
            type="button"
            onClick={() => disconnect.mutate()}
            disabled={disconnect.isPending}
            className="rounded text-xs text-zinc-500 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:outline-none"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => connect.mutate()}
          disabled={connect.isPending}
          className={buttonStyles({
            variant: "secondary",
            size: "sm",
            className: "w-full justify-start",
          })}
        >
          <Icon icon={SlackIcon} size={16} />
          Connect Slack
        </button>
      )}
    </div>
  );
}
