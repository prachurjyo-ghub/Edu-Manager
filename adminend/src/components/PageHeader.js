import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function PageHeader({
  title,
  subtitle,
  actionHref,
  actionLabel,
  actionIcon: ActionIcon,
  children,
  className,
}) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-wrap items-start justify-between gap-4",
        className,
      )}
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {actionHref && actionLabel ? (
          <Button asChild>
            <Link href={actionHref}>
              {ActionIcon ? <ActionIcon size={16} /> : null}
              {actionLabel}
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
