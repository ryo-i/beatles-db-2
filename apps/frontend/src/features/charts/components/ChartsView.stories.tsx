import type { Meta, StoryObj } from "@storybook/react";
import { ChartsView } from "./ChartsView";
import type { TrackStats } from "../types/stats";

const meta = {
  title: "Features/Charts/ChartsView",
  component: ChartsView,
  tags: ["autodocs"],
} satisfies Meta<typeof ChartsView>;

export default meta;
type Story = StoryObj<typeof meta>;

const stats: TrackStats = {
  years: [
    { year: 1963, Album: 2, Single: 4, EP: 0 },
    { year: 1969, Album: 7, Single: 5, EP: 0 },
  ],
  categories: [
    { path: "beatles", category: "Beatles", count: 39 },
    { path: "john-yoko", category: "John & Yoko", count: 10 },
  ],
  covers: { self: 320, cover: 50 },
  peopleByRole: [
    {
      role: "songwriter",
      people: [
        { name: "John Lennon", count: 100 },
        { name: "その他", count: 20 },
      ],
    },
    {
      role: "vocal",
      people: [{ name: "Paul McCartney", count: 80 }],
    },
    { role: "performance", people: [] },
    { role: "producer", people: [] },
    { role: "engineer", people: [] },
    { role: "artwork", people: [] },
    { role: "film director", people: [] },
    { role: "mv director", people: [] },
  ],
};

const emptyStats: TrackStats = {
  years: [],
  categories: [],
  covers: { self: 0, cover: 0 },
  peopleByRole: [
    { role: "songwriter", people: [] },
    { role: "vocal", people: [] },
    { role: "performance", people: [] },
    { role: "producer", people: [] },
    { role: "engineer", people: [] },
    { role: "artwork", people: [] },
    { role: "film director", people: [] },
    { role: "mv director", people: [] },
  ],
};

export const All: Story = {
  args: {
    filters: {},
    stats,
  },
};

export const Category: Story = {
  args: {
    filters: { category: "beatles" },
    stats,
  },
};

export const Vocal: Story = {
  args: {
    filters: { role: "vocal" },
    stats,
  },
};

export const Empty: Story = {
  args: {
    filters: { category: "ringo" },
    stats: emptyStats,
  },
};
