import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib";

const field =
  "w-full rounded-md bg-white text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 transition-shadow placeholder:text-zinc-500 hover:ring-zinc-300 focus:ring-2 focus:ring-accent-500 focus:outline-none aria-invalid:ring-red-400";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(field, "h-9 px-3", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(field, "px-3 py-2.5 leading-relaxed", className)} {...props} />;
}
