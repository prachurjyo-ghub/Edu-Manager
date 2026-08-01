import { cn } from "@/lib/utils";

export default function Container({ children, className }) {
  return (
    <div className={cn("mx-auto w-full max-w-container-max", className)}>
      {children}
    </div>
  );
}
