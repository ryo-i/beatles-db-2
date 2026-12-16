"use client";

import React from "react";
import ReactMarkdown from "react-markdown";

const linkClass = "text-[#A63744] underline underline-offset-2";

export const AboutArticle = ({ markdown }: { markdown: string }) => {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 text-stone-800 sm:px-6">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="mb-6 text-3xl font-bold tracking-tight text-stone-900">
              {children}
            </h1>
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
          p: ({ children }) => <p className="mb-4 leading-7">{children}</p>,
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt ?? ""}
              className="mb-6 w-full max-w-md rounded-sm"
            />
          ),
          ul: ({ children }) => (
            <ul className="mb-4 list-disc pl-6 leading-7">{children}</ul>
          ),
          li: ({ children }) => <li className="mb-1">{children}</li>,
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a
                href={href}
                className={linkClass}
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
    </article>
  );
};
