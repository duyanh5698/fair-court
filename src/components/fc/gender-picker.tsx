/** Two big buttons for choosing Nam or Nữ */
export function GenderPicker({ defaultValue = "nam" }: { defaultValue?: string }) {
  return (
    <fieldset className="grid grid-cols-1 gap-1.5">
      <legend className="mb-1.5 text-sm font-semibold">Giới tính</legend>
      <div className="grid grid-cols-2 gap-2">
        {[
          { value: "nam", label: "Nam" },
          { value: "nu", label: "Nữ" },
        ].map((g) => (
          <label key={g.value} className="cursor-pointer">
            <input type="radio" name="gender" value={g.value} defaultChecked={defaultValue === g.value} className="peer sr-only" />
            <span className="flex min-h-12 items-center justify-center rounded-lg border bg-background font-semibold transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
              {g.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
