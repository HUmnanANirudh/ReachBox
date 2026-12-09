import { useState, type FormEvent } from "react";
import { Button, Field, Input, Spinner } from "@/components";
import type { AuthMode } from "../content";
import { PasswordInput } from "./password-input";

export interface Credentials {
  name: string;
  email: string;
  password: string;
}
type Errors = Partial<Record<keyof Credentials, string>>;

const MIN_PASSWORD = 8;

function validate(mode: AuthMode, v: Credentials): Errors {
  const errors: Errors = {};
  if (mode === "signup" && !v.name.trim()) errors.name = "Enter your name.";
  if (!v.email.trim()) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
    errors.email = "That doesn't look like an email address.";
  if (!v.password) errors.password = "Enter your password.";
  else if (mode === "signup" && v.password.length < MIN_PASSWORD)
    errors.password = `Use at least ${MIN_PASSWORD} characters.`;
  return errors;
}

/** Name (sign up only), email and password. Validates on submit; errors clear as you type. */
export function EmailForm({
  mode,
  submitLabel,
  pending,
  disabled,
  onSubmit,
}: {
  mode: AuthMode;
  submitLabel: string;
  pending: boolean;
  disabled: boolean;
  onSubmit: (values: Credentials) => void;
}) {
  const [values, setValues] = useState<Credentials>({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});

  const update = (key: keyof Credentials) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  // Error ids for screen readers; undefined when the field is fine.
  const described = (key: keyof Credentials) => (errors[key] ? `${key}-error` : undefined);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(mode, values);
    setErrors(found);
    const first = (Object.keys(found) as (keyof Credentials)[])[0];
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    onSubmit({ ...values, name: values.name.trim(), email: values.email.trim() });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      {mode === "signup" && (
        <Field label="Name" htmlFor="name" error={errors.name}>
          <Input
            id="name"
            autoComplete="name"
            value={values.name}
            onChange={update("name")}
            aria-invalid={!!errors.name}
            aria-describedby={described("name")}
            className="h-10"
          />
        </Field>
      )}
      <Field label="Email" htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={values.email}
          onChange={update("email")}
          aria-invalid={!!errors.email}
          aria-describedby={described("email")}
          className="h-10"
        />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        error={errors.password}
        hint={mode === "signup" ? `At least ${MIN_PASSWORD} characters.` : undefined}
      >
        <PasswordInput
          id="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          value={values.password}
          onChange={update("password")}
          aria-invalid={!!errors.password}
          aria-describedby={
            described("password") ?? (mode === "signup" ? "password-hint" : undefined)
          }
        />
      </Field>
      <Button type="submit" size="lg" disabled={disabled} className="h-11 w-full text-[15px]">
        {pending && <Spinner />}
        {pending ? "Just a moment…" : submitLabel}
      </Button>
    </form>
  );
}
