import React from "react";

type TrackStatusProps = {
  tone: "loading" | "error" | "missing";
};

const message = {
  loading: "曲データを読み込み中です...",
  error: "曲データの取得に失敗しました。",
  missing: "曲が見つかりません。",
} as const;

export const TrackStatus = ({ tone }: TrackStatusProps) => {
  const isError = tone === "error";

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div
        className={`rounded-2xl border p-6 shadow-sm ${isError ? "border-rose-200 bg-rose-50" : "border-stone-200 bg-white"}`}
      >
        <p
          className={isError ? "font-semibold text-rose-700" : "text-stone-700"}
        >
          {message[tone]}
        </p>
      </div>
    </section>
  );
};
