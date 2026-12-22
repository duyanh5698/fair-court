"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Field, fieldControl } from "@/components/fc/form";
import { FormMessage, SubmitButton, keepValuesAfterSubmit } from "@/components/form-parts";
import { Input } from "@/components/ui/input";
import { loginAdmin } from "@/server/actions/admin";

/** Email and password for the admin. A wrong password keeps what was typed. */
export function AdminLoginForm() {
  const [state, action] = useActionState(loginAdmin, undefined);
  const [visible, setVisible] = useState(false);
  return (
    <form action={action} onReset={keepValuesAfterSubmit} className="grid grid-cols-1 gap-3">
      <FormMessage error={state?.error} />
      <Field name="email" label="Email">
        <Input id="email" name="email" type="email" autoComplete="username" required className={fieldControl} />
      </Field>
      <Field name="password" label="Mật khẩu">
        <Input id="password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" required className={`${fieldControl} pr-14`} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute inset-y-2 right-2 inline-flex w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
        </button>
      </Field>
      <SubmitButton pendingLabel="Đang đăng nhập…" className="mt-3 w-full">
        Đăng nhập
      </SubmitButton>
    </form>
  );
}
