import type { Meta, StoryObj } from "@storybook/react";
import { AboutArticle } from "./AboutArticle";

const meta = {
  title: "Features/About/AboutArticle",
  component: AboutArticle,
  tags: ["autodocs"],
} satisfies Meta<typeof AboutArticle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = {
  args: {
    markdown: `# このアプリについて

「ビートルズDB」はビートルズの楽曲データベースです。

## 使い方

### 楽曲一覧

トップページを開くと楽曲一覧が表示されます。

- [リポジトリ](https://github.com/ryo-i/beatles-db)
`,
  },
};
