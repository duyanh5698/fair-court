"use client";

import { useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fold } from "@/lib/search";
import { cn } from "@/lib/utils";

export type SearchSelectOption = {
  value: string;
  label: string;
  /** Smaller second line in the list */
  detail?: string;
  /** Extra words the search matches (codes, full names) */
  keywords?: string;
};

type SearchSelectProps = {
  id: string;
  /** Form field name; the value is submitted through a hidden input */
  name: string;
  options: SearchSelectOption[];
  defaultValue?: string | null;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Label of the row that clears the value; omitted means a value is required */
  clearLabel?: string;
  /** What the closed field shows for the chosen option */
  renderValue?: (option: SearchSelectOption) => React.ReactNode;
  invalid?: boolean;
  className?: string;
};

/** Dropdown with a search box; matching ignores accents ("duc" finds "Đức"). */
export function SearchSelect({
  id,
  name,
  options,
  defaultValue,
  placeholder = "Chọn",
  searchPlaceholder = "Tìm…",
  emptyText = "Không tìm thấy.",
  clearLabel,
  renderValue,
  invalid,
  className,
}: SearchSelectProps) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const results = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return options;
    return options.filter((o) => fold(`${o.label} ${o.detail ?? ""} ${o.keywords ?? ""}`).includes(q));
  }, [options, query]);

  const selected = options.find((o) => o.value === value);

  function choose(next: string) {
    setValue(next);
    setOpen(false);
    setQuery("");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.min(Math.max(active + (event.key === "ArrowDown" ? 1 : -1), 0), results.length - 1);
      setActive(next);
      listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (results[active]) choose(results[active].value);
    }
  }

  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setQuery("");
          // Start on the chosen row so Enter keeps it
          setActive(Math.max(options.findIndex((o) => o.value === value), 0));
        }}
      >
        <PopoverTrigger
          id={id}
          aria-invalid={invalid || undefined}
          className={cn(
            "flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-left text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive",
            className,
          )}
        >
          <span className={cn("min-w-0 truncate", !selected && "text-muted-foreground")}>
            {selected ? (renderValue ? renderValue(selected) : selected.label) : value || placeholder}
          </span>
          <ChevronDown className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="start" sideOffset={6} className="w-(--radix-popover-trigger-width) min-w-72 gap-1 rounded-2xl p-1">
          <div className="relative p-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              aria-controls={listId}
              aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
              className="h-11 w-full rounded-xl bg-muted/60 pr-3 pl-9 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <ul ref={listRef} id={listId} role="listbox" className="max-h-72 overflow-y-auto overscroll-contain">
            {results.map((option, index) => (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={option.value === value}
                onClick={() => choose(option.value)}
                onMouseMove={() => setActive(index)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5",
                  index === active && "bg-brand-soft",
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{option.label}</span>
                  {option.detail && <span className="block truncate text-xs text-muted-foreground">{option.detail}</span>}
                </span>
                {option.value === value && <Check className="size-4 shrink-0 text-primary" aria-hidden />}
              </li>
            ))}
            {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText}</li>}
          </ul>
          {clearLabel && value && (
            <button
              type="button"
              onClick={() => choose("")}
              className="min-h-11 rounded-xl px-3 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {clearLabel}
            </button>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}
