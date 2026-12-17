import React from "react";
import { PageStatus } from "@/components/page";

type TrackStatusProps = {
  tone: "loading" | "error" | "missing";
};

const message = {
  loading: "曲データを読み込み中です...",
  error: "曲データの取得に失敗しました。",
  missing: "曲が見つかりません。",
} as const;

export const TrackStatus = ({ tone }: TrackStatusProps) => (
  <PageStatus tone={tone}>{message[tone]}</PageStatus>
);
