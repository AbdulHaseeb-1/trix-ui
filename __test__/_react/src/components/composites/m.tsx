  import * as React from "react";
  import { cn } from "../../lib/utils";
  import {
    Shuffle,
    SkipBack,
    Play,
    Pause,
    SkipForward,
    Repeat,
  } from "lucide-react";

  export type MusicPlayerCardProps = {
    imageSrc: string;
    title: string;
    subtitle?: string;

    /** 0 to 100 */
    progress?: number;
    currentTime?: string;
    totalTime?: string;

    onShuffle?: () => void;
    onPrev?: () => void;
    onPlay?: () => void;
    onNext?: () => void;
    onRepeat?: () => void;

    /** Toggle states */
    isPlaying?: boolean;
    isShuffleOn?: boolean;
    isRepeatOn?: boolean;

    /** Styling overrides */
    className?: string;
    imageWrapClassName?: string;
    titleClassName?: string;
    subtitleClassName?: string;

    progressTrackClassName?: string;
    progressFillClassName?: string;

    controlsClassName?: string;
    sideButtonClassName?: string;
    midButtonClassName?: string;

    accentClassName?: string; // default rose
  } & React.HTMLAttributes<HTMLDivElement>;

  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

  const MusicPlayerCardBase = React.forwardRef<HTMLDivElement, MusicPlayerCardProps>(
    (
      {
        imageSrc,
        title,
        subtitle = "Unknown Artist",

        progress = 0,
        currentTime = "0:00",
        totalTime = "0:00",

        onShuffle,
        onPrev,
        onPlay,
        onNext,
        onRepeat,

        isPlaying = false,
        isShuffleOn = false,
        isRepeatOn = false,

        className,
        imageWrapClassName,
        titleClassName,
        subtitleClassName,

        progressTrackClassName,
        progressFillClassName,

        controlsClassName,
        sideButtonClassName,
        midButtonClassName,

        accentClassName = "bg-rose-500",

        ...props
      },
      ref
    ) => {
      const pct = clamp(progress, 0, 100);

      return (
        <div
          ref={ref}
          className={cn(
            "bg-white p-5 rounded-3xl border border-stone-100 flex flex-col h-full",
            "shadow-lg transition-all duration-500 ease-out",
            "hover:-translate-y-1 hover:shadow-2xl",
            className
          )}
          {...props}
        >
          {/* Album Art */}
          <div
            className={cn(
              "relative aspect-square rounded-2xl overflow-hidden mb-5 shadow-inner",
              "ring-1 ring-black/5",
              imageWrapClassName
            )}
          >
            <img
              src={imageSrc}
              alt="Album Art"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/10" />

            {/* Premium Glow */}
            <div className="pointer-events-none absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-700 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
          </div>

          {/* Text */}
          <div className="mb-4">
            <h3 className={cn("text-lg font-bold text-stone-800 truncate", titleClassName)}>
              {title}
            </h3>
            <p
              className={cn(
                "text-stone-400 text-xs font-medium uppercase tracking-wide truncate",
                subtitleClassName
              )}
            >
              {subtitle}
            </p>
          </div>

          {/* Progress Bar */}
          <div
            className={cn(
              "w-full bg-stone-100 h-1.5 rounded-full mb-2 overflow-hidden",
              progressTrackClassName
            )}
          >
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500 ease-out",
                accentClassName,
                progressFillClassName
              )}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] text-stone-400 font-mono mb-4">
            <span>{currentTime}</span>
            <span>{totalTime}</span>
          </div>

          {/* Controls */}
          <div className={cn("flex justify-between items-center mt-auto px-2", controlsClassName)}>
            <button
              type="button"
              onClick={onShuffle}
              className={cn(
                "text-stone-400 transition-colors hover:text-stone-800",
                isShuffleOn && "text-stone-800",
                sideButtonClassName
              )}
            >
              <Shuffle className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={onPrev}
              className={cn("text-stone-800 transition-colors hover:text-rose-500", midButtonClassName)}
            >
              <SkipBack className="h-8 w-8" />
            </button>

            <button
              type="button"
              onClick={onPlay}
              className={cn(
                "w-12 h-12 text-white rounded-full flex items-center justify-center shadow-lg",
                "transition-all duration-300 ease-out hover:scale-105 active:scale-95",
                accentClassName
              )}
            >
              {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            </button>

            <button
              type="button"
              onClick={onNext}
              className={cn("text-stone-800 transition-colors hover:text-rose-500", midButtonClassName)}
            >
              <SkipForward className="h-8 w-8" />
            </button>

            <button
              type="button"
              onClick={onRepeat}
              className={cn(
                "text-stone-400 transition-colors hover:text-stone-800",
                isRepeatOn && "text-stone-800",
                sideButtonClassName
              )}
            >
              <Repeat className="h-5 w-5" />
            </button>
          </div>
        </div>
      );
    }
  );

  MusicPlayerCardBase.displayName = "MusicPlayerCard";
  export const MusicPlayerCard = React.memo(MusicPlayerCardBase);
