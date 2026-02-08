import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

type UserProfileCardTag = {
  label: string;
};

export type UserProfileCardProps = {
  name: string;
  role: string;
  avatarSrc: string;
  avatarAlt?: string;

  /** Example: [{ label: "Figma" }, { label: "Design Ops" }] */
  tags?: UserProfileCardTag[];

  /** You can pass "1.2k" directly OR number like 1200 */
  followers?: string | number;

  /** Online green dot */
  online?: boolean;

  /** Right action (arrow button) */
  onActionClick?: () => void;
  actionAriaLabel?: string;

  className?: string;
};

function formatFollowers(value: string | number | undefined) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;

  // number formatting like 1200 -> 1.2k
  const n = value;
  if (n < 1000) return `${n}`;
  if (n < 1_000_000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
}

export function UserProfileCard({
  name,
  role,
  avatarSrc,
  avatarAlt = name,
  tags = [],
  followers = "1.2k",
  online = true,
  onActionClick,
  actionAriaLabel = "Open profile",
  className,
}: UserProfileCardProps) {
  return (
    <Card
      className={cn(
        "w-[280px] rounded-[28px] bg-white shadow-[0_18px_60px_-35px_rgba(15,23,42,0.35)]",
        "border border-neutral-100",
        className
      )}
    >
      <div className="px-6 pt-6 pb-5">
        {/* Avatar */}
        <div className="flex justify-center">
          <div className="relative">
            {/* Gradient ring */}
            <div className="grid place-items-center rounded-full p-[3px] bg-gradient-to-br from-violet-500 to-indigo-500">
              <div className="rounded-full bg-white p-[3px]">
                <img
                  src={avatarSrc}
                  alt={avatarAlt}
                  className="h-[74px] w-[74px] rounded-full object-cover"
                  draggable={false}
                />
              </div>
            </div>

            {/* Online dot */}
            {online && (
              <span className="absolute bottom-[7px] right-[7px] h-3.5 w-3.5 rounded-full bg-emerald-500 ring-4 ring-white" />
            )}
          </div>
        </div>

        {/* Name + Role */}
        <div className="mt-4 text-center">
          <div className="text-[18px] font-semibold leading-tight text-slate-900">
            {name}
          </div>
          <div className="mt-1 text-[11px] font-semibold tracking-[0.18em] text-indigo-500">
            {role.toUpperCase()}
          </div>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="mt-4 flex justify-center gap-2">
            {tags.map((t, idx) => (
              <Badge
                key={`${t.label}-${idx}`}
                variant="secondary"
                className={cn(
                  "rounded-full px-3 py-1 text-[10px] font-semibold tracking-widest",
                  "bg-neutral-100 text-neutral-700 shadow-none border border-neutral-200"
                )}
              >
                {t.label.toUpperCase()}
              </Badge>
            ))}
          </div>
        )}

        {/* Bottom section */}
        <div className="mt-6 flex items-end justify-between">
          <div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-neutral-300">
              FOLLOWERS
            </div>
            <div className="mt-1 text-[16px] font-semibold text-slate-900">
              {formatFollowers(followers)}
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onActionClick}
            aria-label={actionAriaLabel}
            className={cn(
              "h-10 w-10 rounded-full",
              "text-violet-600 hover:text-violet-700",
              "hover:bg-violet-50 active:bg-violet-100"
            )}
          >
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
