import React from "react";
import { SiteFrame } from "@/components/SiteFrame";

const ChartsLayout = ({ children }: { children: React.ReactNode }) => {
  return <SiteFrame>{children}</SiteFrame>;
};

export default ChartsLayout;
