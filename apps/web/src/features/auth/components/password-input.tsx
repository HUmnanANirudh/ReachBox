import { ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { useState, type InputHTMLAttributes } from "react";
import { Icon, Input } from "@/components";

/** Password input with a show/hide toggle inside the field. */
export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="h-10 pr-10" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-md text-zinc-400 hover:text-zinc-700"
      >
        <Icon icon={visible ? ViewOffSlashIcon : ViewIcon} size={16} />
      </button>
    </div>
  );
}
