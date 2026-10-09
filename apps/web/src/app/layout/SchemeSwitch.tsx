import { useScheme } from '../../theme/SchemeProvider';
import { type Scheme } from '../../theme/theme';
import { Seg } from '../../ui/Seg';

const CHOICES: { value: Scheme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

/** Light or dark: the only look users choose. The three brand colors are fixed in palette.ts. */
export function SchemeSwitch() {
  const { scheme, setScheme } = useScheme();
  return <Seg label="Light or dark" value={scheme} choices={CHOICES} onChange={setScheme} pressed />;
}
