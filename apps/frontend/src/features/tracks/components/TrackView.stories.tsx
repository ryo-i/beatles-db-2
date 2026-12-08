import type { Meta, StoryObj } from "@storybook/react";
import { TrackView } from "./TrackView";
import { beatlesTrack, coverTrack } from "../sample-tracks";

const meta = {
  title: "Features/Tracks/TrackView",
  component: TrackView,
  tags: ["autodocs"],
} satisfies Meta<typeof TrackView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cover: Story = {
  args: {
    track: coverTrack,
  },
};

export const SameOriginal: Story = {
  args: {
    track: beatlesTrack,
  },
};

export const LastTrack: Story = {
  args: {
    track: { ...beatlesTrack, id: 370, title: "Why" },
    total: 370,
  },
};
