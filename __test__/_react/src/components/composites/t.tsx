import * as React from "react";
import { cn } from "../../lib/utils";

export type FeaturedCollectionCardProps = {
    imageSrc: string;
    title: string;

    imageAlt?: string;
    badgeText?: string;
    description?: string;

    onClick?: React.MouseEventHandler<HTMLDivElement>;

    className?: string;
    contentClassName?: string;

    minHeightClassName?: string;
    overlayClassName?: string;
    imageHoverScaleClassName?: string;

    badgeClassName?: string;
    titleClassName?: string;
    descriptionClassName?: string;

    disableHoverReveal?: boolean;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "onClick">;

const FeaturedCollectionCardBase = React.forwardRef<HTMLDivElement, FeaturedCollectionCardProps>(
    (
        {
            imageSrc,
            title,
            imageAlt = "Background",
            badgeText = "Featured Collection",
            description,
            onClick,

            minHeightClassName = "min-h-[300px]",
            overlayClassName = "bg-gradient-to-t from-black/90 via-black/40 to-transparent",
            imageHoverScaleClassName = "group-hover:scale-110",

            badgeClassName = "text-cyan-400",
            titleClassName,
            descriptionClassName,

            className,
            contentClassName,
            disableHoverReveal = false,

            ...props
        },
        ref
    ) => {
        const motionWrap = disableHoverReveal
            ? "translate-y-0"
            : "translate-y-4 group-hover:translate-y-0 transition-transform duration-300";

        return (
            <div
                ref={ref}
                onClick={onClick}
                className={cn(
                    "group relative h-full rounded-2xl overflow-hidden shadow-lg cursor-pointer",
                    minHeightClassName,
                    className
                )}
                {...props}
            >
                <img
                    src={imageSrc}
                    alt={imageAlt}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                        "absolute inset-0 h-full w-full object-cover transition-transform duration-700 will-change-transform",
                        imageHoverScaleClassName
                    )}
                />

                <div className={cn("absolute inset-0", overlayClassName)} />

                <div className={cn("absolute bottom-0 left-0 w-full p-6", contentClassName)}>
                    <div className={cn("transform", motionWrap)}>
                        {badgeText && (
                            <span className={cn("mb-2 block text-xs font-bold uppercase tracking-wider", badgeClassName)}>
                                {badgeText}
                            </span>
                        )}

                        <h3 className={cn("mb-2 text-2xl font-bold text-white", titleClassName)}>{title}</h3>

                        {description && (
                            <p
                                className={cn(
                                    "text-sm text-stone-400 overflow-hidden transition-all duration-300",
                                    disableHoverReveal
                                        ? "max-h-40 opacity-100"
                                        : "max-h-0 opacity-0 group-hover:max-h-40 group-hover:opacity-100",
                                    descriptionClassName
                                )}
                            >
                                {description}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }
);

FeaturedCollectionCardBase.displayName = "FeaturedCollectionCard";
export const FeaturedCollectionCard = React.memo(FeaturedCollectionCardBase);
