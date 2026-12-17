import React from "react";
import { SiteFrame } from "@/components/SiteFrame";

const ReleasesLayout = ({ children }: { children: React.ReactNode }) => {
  return <SiteFrame>{children}</SiteFrame>;
};

export default ReleasesLayout;
