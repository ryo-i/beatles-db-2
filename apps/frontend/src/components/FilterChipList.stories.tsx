import type { Meta, StoryObj } from "@storybook/react";
import { FilterChipList } from "./FilterChipList";

const meta = {
  title: "Components/FilterChipList",
  component: FilterChipList,
  tags: ["autodocs"],
} satisfies Meta<typeof FilterChipList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Formats: Story = {
  args: {
    items: [
      { href: "/releases", label: "アルバム", current: true },
      { href: "/releases?format=Single", label: "シングル" },
      { href: "/releases?format=EP", label: "EP" },
    ],
  },
};
