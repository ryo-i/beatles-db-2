import React from "react";
import { SiteFrame } from "@/components/SiteFrame";

const SongsLayout = ({ children }: { children: React.ReactNode }) => {
  return <SiteFrame>{children}</SiteFrame>;
};

export default SongsLayout;
