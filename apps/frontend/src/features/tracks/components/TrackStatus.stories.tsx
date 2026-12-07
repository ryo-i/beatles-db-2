import type { Meta, StoryObj } from "@storybook/react";
import { TrackStatus } from "./TrackStatus";

const meta = {
  title: "Features/Tracks/TrackStatus",
  component: TrackStatus,
  tags: ["autodocs"],
} satisfies Meta<typeof TrackStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  args: {
    tone: "loading",
  },
};

export const Error: Story = {
  args: {
    tone: "error",
  },
};

export const Missing: Story = {
  args: {
    tone: "missing",
  },
};
