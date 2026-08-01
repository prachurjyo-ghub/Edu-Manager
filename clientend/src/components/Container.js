import { cn } from "@/lib/utils";

export default function Container({ children, className }) {
  return <div className={cn("mx-auto w-full max-w-6xl", className)}>{children}</div>;
}
