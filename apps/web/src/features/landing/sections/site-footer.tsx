import { Logo } from "@/components";
import { Container } from "../ui";

// Placeholder: replaced by section 10 (footer).
export function SiteFooter() {
  return (
    <footer>
      <Container
        width="narrow"
        className="flex items-center justify-between py-8 text-[13px] text-zinc-500"
      >
        <Logo size={18} withWordmark={false} />
        <span>ReachBox · open-source email scheduler</span>
      </Container>
    </footer>
  );
}
