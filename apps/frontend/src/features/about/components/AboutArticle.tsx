"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import type { Element } from "hast";
import { ContentFigure } from "@/components/ContentFigure";
import { PageHeading, PageMain, pageLinkClass } from "@/components/page";

const soleImage = (node?: Element) => {
  const kids = node?.children ?? [];
  if (kids.length !== 1) {
    return null;
  }
  const only = kids[0];
  if (only.type !== "element" || only.tagName !== "img") {
    return null;
  }
  return only;
};

export const AboutArticle = ({ markdown }: { markdown: string }) => {
  return (
    <PageMain as="article" className="text-stone-800">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <PageHeading variant="article">{children}</PageHeading>
          ),
          h2: ({ children }) => (
            <h2 className="mb-4 mt-12 rounded bg-stone-200 px-3 py-2 text-xl font-bold text-stone-900">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-3 mt-8 border-b border-stone-300 pb-2 text-lg font-bold text-stone-900">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mb-2 mt-6 text-base font-bold text-stone-900">
              {children}
            </h4>
          ),
          p: ({ children, node }) => {
            const image = soleImage(node);
            if (image) {
              return (
                <ContentFigure
                  src={String(image.properties?.src ?? "")}
                  alt={String(image.properties?.alt ?? "")}
                />
              );
            }
            return <p className="mb-4 leading-7">{children}</p>;
          },
          ul: ({ children }) => (
            <ul className="mb-4 list-disc pl-6 leading-7">{children}</ul>
          ),
          li: ({ children }) => <li className="mb-1">{children}</li>,
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a
                href={href}
                className={pageLinkClass}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </PageMain>
  );
};
