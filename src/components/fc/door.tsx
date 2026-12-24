import { CourtMat } from "@/components/court-lines";
import { pageTitle } from "@/lib/fonts";
import { cn } from "@/lib/utils";

type Props = {
  /** Whose door it is, on the mat. Without it the mat shows the whole court. */
  name?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

/** Where one is let in (group code, host code, admin): the court mat, and beside it a short form as wide as its half. */
export function Door({ name, title, description, children, className }: Props) {
  return (
    <div className={cn("m-auto grid w-full max-w-md overflow-hidden rounded-3xl bg-card p-2 shadow-card @3xl:max-w-4xl @3xl:grid-cols-2", className)}>
      <CourtMat
        className="flex min-h-32 items-end rounded-2xl p-5 @md:p-8 @3xl:min-h-[460px] @3xl:p-10"
        lines={cn(
          "w-[118%] @3xl:w-[205%] @3xl:rotate-90",
          // The lines fade out behind the name
          name && "[mask-image:linear-gradient(to_bottom,#000_15%,transparent_70%)] @3xl:[mask-image:linear-gradient(to_left,#000_40%,transparent_88%)]",
        )}
      >
        {name ? <p className={cn(pageTitle, "line-clamp-3")}>{name}</p> : null}
      </CourtMat>
      <div className="flex min-w-0 flex-col justify-center p-5 [--button-radius:10px] @md:p-8 @3xl:p-10">
        <h1 className={pageTitle}>{title}</h1>
        {description ? <p className="mt-1.5 text-muted-foreground">{description}</p> : null}
        <div className="mt-6 grid grid-cols-1 gap-3 @3xl:mt-8">{children}</div>
      </div>
    </div>
  );
}
