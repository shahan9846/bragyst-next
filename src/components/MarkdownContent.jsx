import React from "react";

function renderInline(text, keyPrefix) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={`${keyPrefix}-${i}`}>{part}</React.Fragment>;
  });
}

/**
 * Safe lightweight Markdown renderer (headings, lists, blockquotes, bold, paragraphs).
 * Renders React elements directly with zero dangerouslySetInnerHTML / XSS risk.
 */
export default function MarkdownContent({ content }) {
  const lines = String(content || "").split(/\r?\n/);
  const blocks = [];
  let listItems = [];
  let paraLines = [];

  const flushList = () => {
    if (!listItems.length) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`}>
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInline(item, `li-${blocks.length}-${idx}`)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  const flushPara = () => {
    if (!paraLines.length) return;
    const text = paraLines.join(" ").trim();
    if (text) {
      blocks.push(<p key={`p-${blocks.length}`}>{renderInline(text, `p-${blocks.length}`)}</p>);
    }
    paraLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      flushPara();
      continue;
    }

    if (line.startsWith("## ")) {
      flushList();
      flushPara();
      blocks.push(<h2 key={`h2-${blocks.length}`}>{renderInline(line.slice(3), `h2-${blocks.length}`)}</h2>);
    } else if (line.startsWith("### ")) {
      flushList();
      flushPara();
      blocks.push(<h3 key={`h3-${blocks.length}`}>{renderInline(line.slice(4), `h3-${blocks.length}`)}</h3>);
    } else if (line.startsWith("> ")) {
      flushList();
      flushPara();
      blocks.push(
        <blockquote className="article__callout" key={`bq-${blocks.length}`}>
          <p>{renderInline(line.slice(2), `bq-${blocks.length}`)}</p>
        </blockquote>
      );
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      flushPara();
      listItems.push(line.slice(2));
    } else {
      flushList();
      paraLines.push(line);
    }
  }

  flushList();
  flushPara();

  return <>{blocks}</>;
}

