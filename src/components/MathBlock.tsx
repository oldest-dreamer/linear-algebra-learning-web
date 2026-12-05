import React from 'react';
import katex from 'katex';

interface MathBlockProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const MathBlock: React.FC<MathBlockProps> = ({
  latex,
  displayMode = true,
  className = '',
}) => {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      className={`${displayMode ? 'block my-2 overflow-x-auto' : 'inline-block'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface RichMathTextProps {
  text: string;
  className?: string;
}

/**
 * Parses text containing $$display math$$ and $inline math$ and **bold** spans
 * into crisp KaTeX and React nodes without raw HTML injection risks.
 */
export const RichMathText: React.FC<RichMathTextProps> = ({ text, className = '' }) => {
  const parts = React.useMemo(() => {
    // Split on $$...$$ or $...$
    const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    return text.split(regex);
  }, [text]);

  const renderBoldText = (segment: string, keyPrefix: string) => {
    const boldSplits = segment.split(/(\*\*[^*]+?\*\*|`[^`]+?`)/g);
    return boldSplits.map((chunk, idx) => {
      if (chunk.startsWith('**') && chunk.endsWith('**')) {
        return (
          <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-100">
            {chunk.slice(2, -2)}
          </strong>
        );
      }
      if (chunk.startsWith('`') && chunk.endsWith('`')) {
        return (
          <code
            key={`${keyPrefix}-c-${idx}`}
            className="font-mono text-[0.88em] px-1.5 py-0.5 rounded bg-slate-800/90 text-amber-300 border border-slate-700/70"
          >
            {chunk.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{chunk}</React.Fragment>;
    });
  };

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const math = part.slice(2, -2).trim();
          return <MathBlock key={index} latex={math} displayMode={true} />;
        }
        if (part.startsWith('$') && part.endsWith('$')) {
          const math = part.slice(1, -1).trim();
          return <MathBlock key={index} latex={math} displayMode={false} className="mx-0.5" />;
        }
        return <React.Fragment key={index}>{renderBoldText(part, String(index))}</React.Fragment>;
      })}
    </span>
  );
};
