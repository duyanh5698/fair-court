"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { FormMessage, SubmitButton, keepValuesAfterSubmit } from "@/components/form-parts";
import { Input } from "@/components/ui/input";
import { loginAdmin } from "@/server/actions/admin";

const field = "h-12 rounded-lg bg-background px-4 text-base md:text-base";

/** Email and password for the admin. A wrong password keeps what was typed. */
export function AdminLoginForm() {
  const [state, action] = useActionState(loginAdmin, undefined);
  const [visible, setVisible] = useState(false);
  return (
    <form action={action} onReset={keepValuesAfterSubmit} className="grid grid-cols-1 gap-5">
      <FormMessage error={state?.error} />
      <div className="grid grid-cols-1 gap-2">
        <label htmlFor="email" className="text-sm font-semibold">Email</label>
        <Input id="email" name="email" type="email" autoComplete="username" required className={field} />
      </div>
      <div className="grid grid-cols-1 gap-2">
        <label htmlFor="password" className="text-sm font-semibold">Mật khẩu</label>
        <div className="relative">
          <Input id="password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" required className={`${field} pr-14`} />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute inset-y-0.5 right-0.5 inline-flex w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      <SubmitButton pendingLabel="Đang đăng nhập…" className="mt-2 h-12 w-full rounded-full font-semibold">
        Đăng nhập
      </SubmitButton>
    </form>
  );
}
