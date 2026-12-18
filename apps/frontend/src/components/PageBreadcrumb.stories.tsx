import type { Meta, StoryObj } from "@storybook/react";
import { PageBreadcrumb } from "./PageBreadcrumb";

const meta = {
  title: "Components/PageBreadcrumb",
  component: PageBreadcrumb,
  tags: ["autodocs"],
} satisfies Meta<typeof PageBreadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SongList: Story = {
  args: {
    items: [
      { label: "Songs", href: "/" },
      { label: "Beatles", href: "/category/beatles" },
      { label: "1963年" },
    ],
  },
};

export const HiddenWhenSingle: Story = {
  args: {
    items: [{ label: "Songs" }],
  },
};
