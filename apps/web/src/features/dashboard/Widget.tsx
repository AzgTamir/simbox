import { Box, LinearProgress, Typography } from '@mui/material';
import { type BarDto, type WidgetDto, type WidgetListRow } from '@simbox/contracts';
import { OpenLink } from '../../object-kinds/OpenLink';
import { PlacementChip } from '../../ui/chips';
import { Panel } from '../../ui/layout';

type BarTone = 'primary' | 'secondary' | 'info';

/** Space and outlets in brand color 2, ports in color 3, everything else in color 1. */
export const barTone = (key: string): BarTone =>
  /space|outlet/i.test(key) ? 'secondary' : /port/i.test(key) ? 'info' : 'primary';

/** 0…1 → 0…100, clamped; a missing value (NaN) is an empty bar. */
export const barPercent = (fraction: number): number =>
  Number.isNaN(fraction) ? 0 : Math.round(Math.min(1, Math.max(0, fraction)) * 100);

const plainList = { listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', fontSize: 13.5 } as const;

/** Every widget has the same shape, so a new widget is an API change only. */
export function Widget({ w }: { w: WidgetDto }) {
  const isEmpty = !w.big && !w.bars.length && !w.list.length;
  return (
    <Panel component="section" aria-label={w.title}>
      <Typography variant="h3" component="h3" fontSize={19} lineHeight={1.1}>
        {w.title}
      </Typography>
      {w.hint && <p className="hint">{w.hint}</p>}
      {isEmpty ? (
        <p className="hint">{w.empty ?? 'Nothing to show yet.'}</p>
      ) : (
        <>
          {w.big && <BigNumber value={w.big.value} unit={w.big.unit} />}
          {w.bars.length > 0 && <Bars bars={w.bars} tone={barTone(w.key)} />}
          {w.list.length > 0 && <ItemList rows={w.list} />}
        </>
      )}
    </Panel>
  );
}

function BigNumber({ value, unit }: { value: number; unit: string }) {
  return (
    <Typography component="p" sx={{ font: '600 40px/1 var(--f-display)' }}>
      {value}
      {unit && (
        <Typography component="small" color="text.secondary" sx={{ font: '500 14px/1 var(--f-body)', ml: 1 }}>
          {unit}
        </Typography>
      )}
    </Typography>
  );
}

function Bars({ bars, tone }: { bars: BarDto[]; tone: BarTone }) {
  return (
    <Box component="ul" sx={{ ...plainList, gap: '7px', fontSize: 13 }}>
      {bars.map((b, i) => (
        <Box
          component="li"
          key={`${b.label}:${i}`}
          sx={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 9em) minmax(0, 1fr) 4.2em',
            gap: 1,
            alignItems: 'center',
          }}
        >
          <Typography noWrap fontSize="inherit" title={b.label}>
            {b.label}
          </Typography>
          <LinearProgress
            variant="determinate"
            color={tone}
            value={barPercent(b.fraction)}
            sx={{ height: 10, borderRadius: '2px' }}
          />
          <Typography fontSize="inherit" align="right" sx={{ fontFamily: 'var(--f-mono)' }}>
            {b.value}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

function ItemList({ rows }: { rows: WidgetListRow[] }) {
  return (
    <Box component="ul" sx={{ ...plainList, gap: '5px' }}>
      {rows.map((row) => (
        <li key={row.id}>
          <OpenLink kind={row.kind} id={row.id} name={row.name} />{' '}
          {row.placement ? <PlacementChip placement={row.placement} /> : <span className="muted num">{row.note}</span>}
        </li>
      ))}
    </Box>
  );
}
