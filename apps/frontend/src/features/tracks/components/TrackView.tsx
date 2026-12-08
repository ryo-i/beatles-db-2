import React from "react";
import { songListHref, songListPath } from "../song-list-href";
import type { BilledCredit, RoleCredit, TrackDetail } from "../types/track";

type TrackViewProps = {
  track: TrackDetail;
  total?: number | null;
};

const linkClass = "text-[#A63744] underline-offset-2 hover:underline";

const billedLinks = (credits: BilledCredit[], role: string) => {
  if (credits.length === 0) {
    return null;
  }

  return credits.map((credit) => ({
    label:
      credit.billing === "secondary"
        ? `（${credit.person.name}）`
        : credit.person.name,
    href: songListHref({ person: credit.person.name, role }),
  }));
};

const roleLines = (credits: RoleCredit[]) => {
  if (credits.length === 0) {
    return null;
  }

  return credits.map(
    (credit) => `${credit.person.name}: ${credit.roles.join(", ")}`,
  );
};

const slashParts = (value: string | null) => {
  if (!value) {
    return [];
  }

  return value
    .split(" / ")
    .map((part) => part.trim())
    .filter((part) => part !== "" && part !== "-");
};

const originalText = (track: TrackDetail) => {
  const names = track.originals
    .map((original) => original.name.trim())
    .filter((name) => name !== "" && name !== "-");

  if (names.length === 0) {
    return null;
  }

  if (names.length === 1 && names[0] === track.artist) {
    return null;
  }

  return names;
};

const InfoRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode | null;
}) => {
  if (children == null || children === "") {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-1 border-b border-stone-200 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="text-sm font-medium text-stone-500">{label}：</dt>
      <dd className="min-w-0 break-words text-stone-900">{children}</dd>
    </div>
  );
};

const ItemList = ({ lines }: { lines: string[] | null }) => {
  if (!lines) {
    return null;
  }

  return (
    <ul className="space-y-1">
      {lines.map((line, index) => (
        <li key={`${line}-${index}`}>
          <a className={linkClass} href={songListHref({ q: line })}>
            {line}
          </a>
        </li>
      ))}
    </ul>
  );
};

const LinkList = ({
  items,
}: {
  items: { label: string; href: string }[] | null;
}) => {
  if (!items) {
    return null;
  }

  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={`${item.href}-${item.label}`}>
          <a className={linkClass} href={item.href}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
};

export const TrackView = ({ track, total = null }: TrackViewProps) => {
  const remarks = slashParts(track.remarks);
  const sources = slashParts(track.source);
  const performers = roleLines(track.performers);
  const artwork = roleLines(track.artwork);
  const originals = originalText(track);
  const songwriters = billedLinks(track.songwriters, "songwriter");
  const vocals = billedLinks(track.vocals, "vocal");
  const producers = billedLinks(track.producers, "producer");
  const engineers = billedLinks(track.engineers, "engineer");
  const filmDirectors = billedLinks(track.filmDirectors, "film director");
  const mvDirectors = billedLinks(track.mvDirectors, "mv director");
  const previousId = track.id > 1 ? track.id - 1 : null;
  const hasNext = total == null || track.id < total;

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <nav aria-label="パンくず">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-stone-500">
          <li>
            <a className={linkClass} href={songListPath}>
              Home
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a
              className={linkClass}
              href={songListHref({ category: track.release.path })}
            >
              {track.release.category}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-stone-800">{track.title}</li>
        </ol>
      </nav>

      <p className="mt-6 text-sm font-medium tracking-wide text-stone-500">
        楽曲情報
      </p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
        {track.title}
      </h1>

      <dl className="mt-6">
        <InfoRow label="アーティスト">
          <ItemList lines={[track.artist]} />
        </InfoRow>
        <InfoRow label="オリジナル">
          {originals ? <ItemList lines={originals} /> : null}
        </InfoRow>
        <InfoRow label="作者">
          {songwriters ? <LinkList items={songwriters} /> : null}
        </InfoRow>
        <InfoRow label="リードボーカル">
          {vocals ? <LinkList items={vocals} /> : null}
        </InfoRow>
        <InfoRow label="演奏">
          {performers ? (
            <ul className="space-y-1">
              {track.performers.map((credit) => (
                <li key={credit.person.id}>
                  <a
                    className={linkClass}
                    href={songListHref({ person: credit.person.name })}
                  >
                    {credit.person.name}
                  </a>
                  {`: ${credit.roles.join(", ")}`}
                </li>
              ))}
            </ul>
          ) : null}
        </InfoRow>
        <InfoRow label="プロデューサー">
          {producers ? <LinkList items={producers} /> : null}
        </InfoRow>
        <InfoRow label="エンジニア">
          {engineers ? <LinkList items={engineers} /> : null}
        </InfoRow>
        <InfoRow label="アートワーク">
          {artwork ? (
            <ul className="space-y-1">
              {track.artwork.map((credit) => (
                <li key={credit.person.id}>
                  <a
                    className={linkClass}
                    href={songListHref({ person: credit.person.name })}
                  >
                    {credit.person.name}
                  </a>
                  {`: ${credit.roles.join(", ")}`}
                </li>
              ))}
            </ul>
          ) : null}
        </InfoRow>
        <InfoRow label="ディレクター（映画）">
          {filmDirectors ? <LinkList items={filmDirectors} /> : null}
        </InfoRow>
        <InfoRow label="ディレクター（MV）">
          {mvDirectors ? <LinkList items={mvDirectors} /> : null}
        </InfoRow>
        <InfoRow label="収録作品">
          <a
            className={linkClass}
            href={songListHref({ q: track.release.title })}
          >
            {track.release.title}
          </a>
          {`（${track.release.catalogCode}、`}
          <a
            className={linkClass}
            href={songListHref({ format: track.release.format })}
          >
            {track.release.format}
          </a>
          ）
        </InfoRow>
        <InfoRow label="曲順">
          {`No. ${track.number}（Disc ${track.disc}, Side ${track.side}）`}
        </InfoRow>
        <InfoRow label="発売日">
          <a
            className={linkClass}
            href={songListHref({ year: track.release.year })}
          >
            {`${track.release.releaseDate}（${track.release.year}年）`}
          </a>
        </InfoRow>
        <InfoRow label="レーベル">
          {`${track.release.label}（${track.release.country}）`}
        </InfoRow>
        <InfoRow label="備考">
          {remarks.length === 0 ? null : (
            <ul className="list-disc space-y-1 pl-5">
              {remarks.map((remark) => (
                <li key={remark}>{remark}</li>
              ))}
            </ul>
          )}
        </InfoRow>
        <InfoRow label="出典">
          {sources.length === 0 ? null : (
            <ul className="space-y-1">
              {sources.map((source) => (
                <li key={source} className="break-all">
                  <a
                    className={linkClass}
                    href={source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {source}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </InfoRow>
      </dl>

      <nav
        aria-label="前後の曲"
        className="mt-6 flex items-center justify-between rounded-md bg-stone-200 px-4 py-3 text-sm"
      >
        {previousId ? (
          <a className={linkClass} href={`/track/${previousId}`}>
            ◀ 前の曲
          </a>
        ) : (
          <span className="text-stone-400">◀ 前の曲</span>
        )}
        {hasNext ? (
          <a className={linkClass} href={`/track/${track.id + 1}`}>
            次の曲 ▶
          </a>
        ) : (
          <span className="text-stone-400">次の曲 ▶</span>
        )}
      </nav>
    </article>
  );
};
