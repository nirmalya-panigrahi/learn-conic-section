import { tokenizeEquation, tokenizeMathText } from '../lib/mathFormat';

interface MathTextProps {
  children: string;
  mode?: 'prose' | 'equation';
  className?: string;
}

/**
 * Renders mathematical prose or standalone equations using STIX Two Text
 * serif typography, italic variables, proper multiplication dots, real HTML
 * superscripts/subscripts, and Unicode operators.
 */
export function MathText({ children, mode = 'prose', className = '' }: MathTextProps) {
  const tokens = mode === 'equation' ? tokenizeEquation(children) : tokenizeMathText(children);

  return (
    <span className={`${mode === 'equation' ? 'math-expr' : 'math-prose'} ${className}`}>
      {tokens.map((tok, i) => {
        if (tok.kind === 'sup') {
          return (
            <sup key={i} className="math-expr">
              {tok.value}
            </sup>
          );
        }
        if (tok.kind === 'sub') {
          return (
            <sub key={i} className="math-expr">
              {tok.value}
            </sub>
          );
        }
        if (tok.kind === 'var') {
          return (
            <i key={i} className="math-var">
              {tok.value}
            </i>
          );
        }
        if (tok.kind === 'op') {
          return (
            <span key={i} className="math-op">
              {tok.value}
            </span>
          );
        }
        return <span key={i}>{tok.value}</span>;
      })}
    </span>
  );
}
