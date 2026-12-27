import { OutlinedInput } from '@mui/material';

export function ListSearch({
  label,
  placeholder,
  query,
  onQuery,
  shown,
  total,
  noun,
  noMatch,
}: {
  label: string;
  placeholder: string;
  query: string;
  onQuery: (query: string) => void;
  shown: number;
  total: number;
  /** Plural, as in "3 of 8 office switches". */
  noun: string;
  noMatch: (trimmedQuery: string) => string;
}) {
  const trimmed = query.trim();
  return (
    <>
      <OutlinedInput
        size="small"
        placeholder={placeholder}
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        slotProps={{ input: { type: 'search', 'aria-label': label } }}
      />
      {trimmed && (
        <p className="hint" role="status">
          {shown ? `${shown} of ${total} ${noun}` : noMatch(trimmed)}
        </p>
      )}
    </>
  );
}
