import { Link } from 'react-router';
import type { ReleaseSummary } from '@aaroh/shared';
import { formatDate } from '../lib/format';
import { LiteYouTube } from './LiteYouTube';
import { Reveal } from './Reveal';

export function FeaturedRelease({ release }: { release: ReleaseSummary }) {
  return (
    // The whole block sits in the video's column (see .theatre in index.css), so the label,
    // player and title share one left edge.
    <section aria-labelledby="featured-title" className="wrap">
      <div className="theatre">
        <Reveal>
          <div className="mb-6 flex items-baseline justify-between gap-4 border-t border-line pt-5 md:mb-16">
            <p className="eyebrow">Latest release</p>
            <Link to="/work" className="link text-sm">
              All work
            </Link>
          </div>
        </Reveal>

        <Reveal>
          <LiteYouTube
            videoId={release.youtubeId}
            title={release.title}
            poster={release.coverImage}
          />
        </Reveal>

        <Reveal className="mt-10 grid gap-5 md:mt-16 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7">
            <h2 id="featured-title" className="font-display text-display-md font-semibold">
              <Link
                to={`/work/${release.slug}`}
                className="transition-colors duration-200 hover:text-accent"
              >
                {release.title}
              </Link>
            </h2>
            <p className="mt-2 text-lg">
              {release.artist}
              <span className="text-muted"> · {formatDate(release.releaseDate)}</span>
            </p>
          </div>
          <div className="md:col-span-5 md:pt-2">
            {release.summary && (
              <p className="text-base text-muted md:text-lg">{release.summary}</p>
            )}
            <Link
              to={`/work/${release.slug}`}
              className="group mt-4 inline-flex items-center gap-2 font-medium md:text-lg"
            >
              <span className="link">The story, credits and stills</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
