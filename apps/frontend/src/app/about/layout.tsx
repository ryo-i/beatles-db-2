import React from "react";
import { SiteFrame } from "@/components/SiteFrame";

const AboutLayout = ({ children }: { children: React.ReactNode }) => {
  return <SiteFrame>{children}</SiteFrame>;
};

export default AboutLayout;
