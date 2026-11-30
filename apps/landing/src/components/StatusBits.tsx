import { cn } from "@franja/ui/lib/utils";
import type { ReactNode } from "react";

export function StatusPanel({
  tone = "default",
  role,
  children,
}: {
  tone?: "default" | "warning";
  role?: "alert";
  children: ReactNode;
}) {
  return (
    <div
      role={role}
      className={cn(
        "flex w-full flex-col items-start gap-2.5 rounded-[10px] border bg-white p-[18px]",
        tone === "warning" ? "border-franja-gold" : "border-franja-border",
      )}
    >
      {children}
    </div>
  );
}

export function SkeletonPanel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex w-full flex-col items-start gap-2.5 rounded-[10px] border border-franja-border bg-white p-[18px]"
    >
      <p className="text-sm font-bold leading-5 text-franja-morada">{title}</p>
      <span className="h-2.5 w-[220px] max-w-full rounded-[5px] bg-franja-border" />
      <span className="h-2.5 w-[150px] max-w-full rounded-[5px] bg-franja-border" />
      <p className="text-[13px] leading-5 text-franja-muted">{children}</p>
    </div>
  );
}

export function NoticeBox({
  tone,
  children,
}: {
  tone: "warning" | "error";
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex w-full items-start gap-2.5 rounded-[10px] border bg-white px-4 py-3 text-sm font-bold leading-5",
        tone === "error"
          ? "border-franja-error text-franja-error"
          : "border-franja-gold text-franja-dark",
      )}
    >
      <span
        aria-hidden="true"
        className={tone === "error" ? "" : "text-franja-gold"}
      >
        !
      </span>
      <p className="min-w-0 flex-1">{children}</p>
    </div>
  );
}

export function Pill({
  tone,
  children,
}: {
  tone: "success" | "warning" | "error";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1.5 text-xs font-bold leading-[18px]",
        tone === "success" && "bg-[#edf6f0] text-[#246448]",
        tone === "warning" &&
          "border border-franja-gold bg-white text-franja-morada",
        tone === "error" &&
          "border border-franja-error bg-white text-franja-error",
      )}
    >
      {children}
    </span>
  );
}
