import type { Meta, StoryObj } from "@storybook/react";
import { ReleasesView } from "./ReleasesView";
import type { ReleaseListItem } from "../types/release";

const meta = {
  title: "Features/Releases/ReleasesView",
  component: ReleasesView,
  tags: ["autodocs"],
} satisfies Meta<typeof ReleasesView>;

export default meta;
type Story = StoryObj<typeof meta>;

const albums: ReleaseListItem[] = [
  {
    catalogCode: "BE-A-01",
    title: "Please Please Me",
    format: "Album",
    releaseDate: "1963-03-22",
    year: 1963,
    label: "Parlophone",
    country: "UK",
    category: "Beatles",
    path: "beatles",
    icon: "BE",
  },
  {
    catalogCode: "BE-CA-01",
    title: "A Collection of Beatles Oldies",
    format: "Album",
    releaseDate: "1966-12-10",
    year: 1966,
    label: "Parlophone",
    country: "UK",
    category: "Beatles",
    path: "beatles",
    icon: "BE",
  },
];

const singles: ReleaseListItem[] = [
  {
    catalogCode: "BE-S-01",
    title: "Love Me Do",
    format: "Single",
    releaseDate: "1962-10-05",
    year: 1962,
    label: "Parlophone",
    country: "UK",
    category: "Beatles",
    path: "beatles",
    icon: "BE",
  },
];

export const Albums: Story = {
  args: {
    filters: { category: "beatles" },
    releases: [...albums, ...singles],
  },
};

export const Singles: Story = {
  args: {
    filters: { category: "beatles", format: "Single" },
    releases: [...albums, ...singles],
  },
};

export const Empty: Story = {
  args: {
    filters: { category: "ringo", format: "EP" },
    releases: [],
  },
};
