"use client";

import { useState } from "react";

interface ExpandableTextProps {
  text: string;
  maxWords?: number;
  className?: string;
}

export default function ExpandableText({ text, maxWords = 50, className = "" }: ExpandableTextProps) {
  const [expanded, setExpanded] = useState(false);

  const words = text.trim().split(/\s+/);
  const shouldTruncate = words.length > maxWords;

  const truncatedText = words.slice(0, maxWords).join(" ");

  return (
    <>
      {/* Mobile */}
      <p className={`${className} sm:hidden`}>
        {shouldTruncate && !expanded ? `${truncatedText}...` : text}

        {shouldTruncate && (
          <>
            {" "}
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline cursor-pointer whitespace-nowrap font-semibold text-green-700 hover:underline dark:text-green-400">
              {expanded ? "See less" : "See more"}
            </button>
          </>
        )}
      </p>

      {/* Desktop */}
      <p className={`${className} hidden sm:block`}>{text}</p>
    </>
  );
}
