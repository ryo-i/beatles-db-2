import React from "react";
import { SiteFrame } from "@/components/SiteFrame";

const TrackLayout = ({ children }: { children: React.ReactNode }) => {
  return <SiteFrame>{children}</SiteFrame>;
};

export default TrackLayout;
