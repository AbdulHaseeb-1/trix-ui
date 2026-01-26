"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FeaturedCollectionCard } from "@/components/composites/featuredCollectionCard";
import { InteractiveWrap } from "@/components/wrappers/Inter";

export type CollectionSpotlightItem = {
  title: string;
  imageSrc: string;
  description?: string;
  badgeText?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
};

export type CollectionSpotlightSectionProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  collections: CollectionSpotlightItem[];
  ctaLabel?: string;
  onCtaClick?: () => void;
  className?: string;
};

export function CollectionSpotlightSection({
  eyebrow = "Collections",
  title,
  description,
  collections,
  ctaLabel = "View all collections",
  onCtaClick,
  className,
}: CollectionSpotlightSectionProps): JSX.Element {
  const visibleCollections: CollectionSpotlightItem[] = collections.slice(0, 3);

  return (
    <section className={cn("space-y-6", className)}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.32em] text-muted-foreground">
            {eyebrow}
          </p>
          <h2 className="text-2xl font-semibold text-foreground md:text-3xl">
            {title}
          </h2>
          {description ? (
            <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <Button type="button" variant="outline" onClick={onCtaClick}>
          {ctaLabel}
        </Button>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {visibleCollections.map((collection, index) => {
          const key = `${collection.title}-${index}`;
          return (
            <InteractiveWrap
              key={key}
              press
              hoverGlow
              glowColor="rgba(16, 185, 129, 0.9)"
              glowOpacity={0.3}
              className="rounded-2xl"
            >
              <FeaturedCollectionCard
                imageSrc={collection.imageSrc}
                title={collection.title}
                description={collection.description}
                badgeText={collection.badgeText}
                onClick={collection.onClick}
              />
            </InteractiveWrap>
          );
        })}
      </div>
    </section>
  );
}
