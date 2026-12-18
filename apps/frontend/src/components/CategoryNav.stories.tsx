import type { Meta, StoryObj } from "@storybook/react";
import { CategoryNav } from "./CategoryNav";

const meta = {
  title: "Components/CategoryNav",
  component: CategoryNav,
  tags: ["autodocs"],
} satisfies Meta<typeof CategoryNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const All: Story = {
  args: {
    current: "",
    hrefFor: (path) => (path ? `/category/${path}` : "/"),
  },
};

export const Beatles: Story = {
  args: {
    current: "beatles",
    hrefFor: (path) => (path ? `/category/${path}` : "/"),
  },
};
