export type ReleaseListItem = {
  catalogCode: string;
  title: string;
  format: "Album" | "Single" | "EP";
  releaseDate: string;
  year: number;
  label: string;
  country: string;
  category: string;
  path: string;
  icon: string;
};

export type ReleaseList = {
  releases: ReleaseListItem[];
};
