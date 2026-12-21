import { MonthTabs } from "@/features/fc/month-tabs";

/** Every page inside a month starts with the same tab bar. */
export default async function MonthLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string; ym: string }> }) {
  const { slug, ym } = await params;
  return (
    <div className="grid gap-6">
      <MonthTabs slug={slug} ym={ym} />
      {children}
    </div>
  );
}
