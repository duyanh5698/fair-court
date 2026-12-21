import Link from "next/link";

const ITEMS = [
  { key: "", label: "Tổng quan" },
  { key: "/sessions", label: "Buổi" },
  { key: "/days", label: "Theo ngày" },
  { key: "/attendance", label: "Điểm danh" },
  { key: "/expenses", label: "Chi phí" },
  { key: "/settle", label: "Tất toán" },
];

export function MonthNav({ slug, ym, active }: { slug: string; ym: string; active: string }) {
  return (
    <nav aria-label="Mục của tháng" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex min-w-max gap-2 pb-1">
        {ITEMS.map((item) => {
          const href = `/g/${slug}/m/${ym}${item.key}`;
          const isActive = active === item.key;
          return (
            <li key={item.key || "overview"}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                    : "inline-flex rounded-full border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-brand-soft"
                }
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
