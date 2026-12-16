import type { Meta, StoryObj } from "@storybook/react";
import { TrackListView } from "./TrackListView";

const meta = {
  title: "Features/Tracks/TrackListView",
  component: TrackListView,
  tags: ["autodocs"],
} satisfies Meta<typeof TrackListView>;

export default meta;
type Story = StoryObj<typeof meta>;

const filters = {
  category: "beatles",
  year: "",
  format: "",
  q: "",
  person: "",
  role: "",
  page: 1,
};

export const WithTracks: Story = {
  args: {
    filters,
    list: {
      total: 1,
      page: 1,
      pageSize: 50,
      years: [1962],
      formats: ["Single"],
      tracks: [
        {
          id: 3,
          title: "Love Me Do",
          artist: "The Beatles",
          number: 1,
          release: {
            title: "Love Me Do",
            format: "Single",
            year: 1962,
            catalogCode: "BE-S-01",
            icon: "BE",
            path: "beatles",
            category: "Beatles",
          },
        },
      ],
    },
  },
};

export const PageTwo: Story = {
  args: {
    filters: { ...filters, page: 2 },
    list: {
      total: 120,
      page: 2,
      pageSize: 50,
      years: [1962, 1963],
      formats: ["Single", "Album"],
      tracks: [
        {
          id: 51,
          title: "Why",
          artist: "The Beatles",
          number: 1,
          release: {
            title: "Please Please Me",
            format: "Album",
            year: 1963,
            catalogCode: "BE-A-01",
            icon: "BE",
            path: "beatles",
            category: "Beatles",
          },
        },
      ],
    },
  },
};

export const PerformanceCredits: Story = {
  args: {
    ...WithTracks.args,
    filters: {
      ...filters,
      category: "",
      person: "John Lennon",
      roleGroup: "performance",
    },
  },
};

export const ByRelease: Story = {
  args: {
    ...WithTracks.args,
    filters: { ...filters, catalogCode: "BE-S-01" },
    release: { title: "Love Me Do", format: "Single" },
  },
};

export const Empty: Story = {
  args: {
    filters: { ...filters, q: "zzz" },
    list: {
      total: 0,
      page: 1,
      pageSize: 50,
      years: [1962],
      formats: ["Single"],
      tracks: [],
    },
  },
};
