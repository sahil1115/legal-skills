import type { ReactNode } from 'react';
import type { SampleBlock, SamplePart } from '../data/sampleAnswers';

/** The standing rules' labels, and what each tells the reader. */
const LABELS: Record<string, string> = {
  CONFIRMED: 'The AI is confident this is correct and current',
  INFERRED: 'The AI’s reasoning, not a legal authority',
  UNKNOWN: 'A fact or rule the AI doesn’t have, and says so',
  VERIFY: 'Check this at source before relying on it',
};

/** Sets labels as chips and [blanks] as slots, the way an answer is meant to be read. */
function marked(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\])/).map((piece, i) => {
    if (!piece.startsWith('[')) return piece;
    const label = piece.slice(1, -1);
    return LABELS[label] ? (
      <span key={i} className={`mark mark--${label.toLowerCase()}`} title={LABELS[label]}>
        {label}
      </span>
    ) : (
      <span key={i} className="answer__blank">
        {piece}
      </span>
    );
  });
}

function Block({ block }: { block: SampleBlock }) {
  switch (block.kind) {
    case 'text':
      return <p className="answer__text">{marked(block.text)}</p>;
    case 'list':
      return (
        <ul className="answer__list">
          {block.items.map((item) => (
            <li key={item}>{marked(item)}</li>
          ))}
        </ul>
      );
    case 'draft':
      return (
        <div className="answer__draft">
          {block.paragraphs.map((p) => (
            <p key={p}>{marked(p)}</p>
          ))}
        </div>
      );
    case 'table':
      // Explicit roles: on phones each row is restyled as a block, which would
      // otherwise drop the table semantics.
      return (
        <table className="answer__table" role="table">
          <thead role="rowgroup">
            <tr role="row">
              {block.columns.map((c) => (
                <th key={c} scope="col" role="columnheader">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {block.rows.map((row) => (
              <tr key={row[0]} role="row">
                {row.map((cell, i) => (
                  <td key={i} role="cell" data-column={block.columns[i]}>
                    {marked(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
  }
}

/** One part of a sample answer, set as the document a skill gives back. */
export function SampleAnswer({ part }: { part: SamplePart }) {
  return (
    <div className="answer__body">
      <h3 className="answer__title">{part.output}</h3>
      {part.blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}
