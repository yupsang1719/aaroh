import { useRef, useState } from 'react';
import type { Image } from '@aaroh/shared';
import { Link } from 'react-router';
import { Img } from './Img';
import { cn } from '../lib/cn';
import { BrandIcon } from './Logo';

interface LiteYouTubeProps {
  videoId: string;
  title: string;
  /** Our own still, shown until the visitor presses play. No YouTube requests before then. */
  poster: Image;
  priority?: boolean;
  className?: string;
}

const EMBED_ORIGIN = 'https://www.youtube-nocookie.com';

/**
 * Click-to-load YouTube player. Shows a poster and a YouTube-style play button; the YouTube
 * iframe (and its ~1 MB of scripts) only loads after a click, then plays with YouTube's own
 * controls. Sized like YouTube's theatre mode (the `.theatre` column, see index.css), so the
 * whole player and its controls fit in view.
 */
export function LiteYouTube({ videoId, title, poster, priority, className }: LiteYouTubeProps) {
  const [active, setActive] = useState(false);
  const preconnected = useRef(false);

  // Warm up the connection when the visitor shows intent, so playback starts faster.
  const warm = () => {
    if (preconnected.current) return;
    preconnected.current = true;
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = EMBED_ORIGIN;
    document.head.append(link);
  };

  return (
    <div className={cn('theatre', className)}>
      {/*
        The stage: a deep-teal frame (our ink colour) whose edges blur softly into the page, so
        the video sits inside the site instead of on top of it. Its box-shadow is drawn outside
        the box without adding page width, so it never causes sideways scrolling on phones.
      */}
      <div className="on-ink rounded-2xl p-2 shadow-[0_0_28px_14px_theme(colors.ink)] sm:p-3 md:rounded-3xl md:p-4 md:shadow-[0_0_64px_28px_theme(colors.ink)]">
        <div className="relative aspect-video overflow-hidden rounded-lg bg-ink md:rounded-xl">
          {active ? (
            <iframe
              // Focus moves into the player so keyboard users can control it straight away.
              ref={(el) => el?.focus()}
              className="absolute inset-0 h-full w-full"
              src={`${EMBED_ORIGIN}/embed/${videoId}?autoplay=1&controls=1&playsinline=1&rel=0`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setActive(true)}
              onPointerEnter={warm}
              onFocus={warm}
              className="group absolute inset-0 h-full w-full"
            >
              <Img
                src={poster.url}
                alt=""
                priority={priority}
                sizes="(min-width: 1088px) 1024px, 100vw"
                className="h-full w-full object-cover"
              />
              {/* The poster's edges fade into the stage. */}
              <span className="absolute inset-0 shadow-[inset_0_0_24px_8px_theme(colors.ink)] md:shadow-[inset_0_0_48px_16px_theme(colors.ink)]" />
              <span className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/15" />
              {/* YouTube's own play button shape, so it reads as a YouTube video at a glance. */}
              <svg
                viewBox="0 0 68 48"
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-12 w-[68px] -translate-x-1/2 -translate-y-1/2"
              >
                <path
                  d="M66.5 7.7c-.8-2.9-2.5-5.4-5.4-6.2C55.8.1 34 0 34 0S12.2.1 6.9 1.6c-3 .7-4.6 3.2-5.4 6.1C.1 13 0 24 0 24s.1 11 1.5 16.3c.8 2.9 2.5 5.4 5.4 6.2C12.2 47.9 34 48 34 48s21.8-.1 27.1-1.6c3-.7 4.6-3.2 5.4-6.1C67.9 35 68 24 68 24s-.1-11-1.5-16.3z"
                  className="fill-[#212121] opacity-80 transition-[fill,opacity] duration-200 group-hover:fill-[#FF0000] group-hover:opacity-100 group-focus-visible:fill-[#FF0000] group-focus-visible:opacity-100"
                />
                <path d="M45 24 27 14v20z" fill="#fff" />
              </svg>
              <span className="sr-only">Play video: {title}</span>
            </button>
          )}
        </div>

        {/* Our mark on the stage, and (before play) the note that YouTube may set cookies. */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-1 pb-0.5 pt-2.5 md:pt-3.5">
          <span className="flex items-center gap-2 font-display text-sm font-semibold tracking-display text-ink-fg">
            <BrandIcon className="h-4" />
            Aaroh
          </span>
          {!active && (
            // Pressing play connects to YouTube, which may set cookies (see the privacy notice).
            <p className="text-[0.7rem] leading-snug text-ink-muted md:text-xs">
              Plays from YouTube in privacy-enhanced mode; YouTube may set cookies once you press
              play.{' '}
              <Link to="/privacy" className="link">
                Privacy
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
