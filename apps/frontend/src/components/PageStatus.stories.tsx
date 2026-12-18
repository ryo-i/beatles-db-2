import type { Meta, StoryObj } from "@storybook/react";
import { PageStatus } from "./page";

const meta = {
  title: "Components/PageStatus",
  component: PageStatus,
  tags: ["autodocs"],
} satisfies Meta<typeof PageStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  args: {
    tone: "loading",
    children: "読み込み中です...",
  },
};

export const Error: Story = {
  args: {
    tone: "error",
    children: "取得できませんでした。",
  },
};
