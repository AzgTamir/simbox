import { Box, LinearProgress, Typography } from '@mui/material';
import { type WidgetDto } from '@simbox/contracts';
import { type ReactNode } from 'react';
import { OpenLink } from '../../object-kinds/OpenLink';
import { PlacementChip } from '../../ui/chips';
import { Panel } from '../../ui/layout';

/** Which brand color a widget's bars use: space and outlets in color 2, ports in color 3. */
export const barTone = (key: string): 'primary' | 'secondary' | 'info' =>
  /space|outlet/i.test(key) ? 'secondary' : /port/i.test(key) ? 'info' : 'primary';

/** The dashboard's grid of widget cards. */
export function WidgetGrid({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px' }}>
      {children}
    </Box>
  );
}

const plainList = { listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', fontSize: 13.5 } as const;

/** Every widget has one shape, so a new widget is an API change only. */
export function Widget({ w }: { w: WidgetDto }) {
  const tone = barTone(w.key);
  const nothing = !w.big && !w.bars.length && !w.list.length;
  return (
    <Panel component="section" aria-label={w.title}>
      <Typography variant="h3" component="h3" fontSize={19} lineHeight={1.1}>
        {w.title}
      </Typography>
      {w.hint && <p className="hint">{w.hint}</p>}
      {nothing ? (
        <p className="hint">{w.empty ?? 'Nothing to show yet.'}</p>
      ) : (
        <>
          {w.big && (
            <Typography component="p" sx={{ font: '600 40px/1 var(--f-display)' }}>
              {w.big.value}
              {w.big.unit && (
                <Typography component="small" color="text.secondary" sx={{ font: '500 14px/1 var(--f-body)', ml: 1 }}>
                  {w.big.unit}
                </Typography>
              )}
            </Typography>
          )}
          {w.bars.length > 0 && (
            <Box component="ul" sx={{ ...plainList, gap: '7px', fontSize: 13 }}>
              {w.bars.map((b, i) => (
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
                    value={Math.round(Math.min(1, Math.max(0, b.fraction)) * 100)}
                    sx={{ height: 10, borderRadius: '2px' }}
                  />
                  <Typography fontSize="inherit" align="right" sx={{ fontFamily: 'var(--f-mono)' }}>
                    {b.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
          {w.list.length > 0 && (
            <Box component="ul" sx={{ ...plainList, gap: '5px' }}>
              {w.list.map((row) => (
                <li key={row.id}>
                  <OpenLink kind={row.kind} id={row.id} name={row.name} />{' '}
                  {row.placement ? (
                    <PlacementChip placement={row.placement} />
                  ) : (
                    <span className="muted num">{row.note}</span>
                  )}
                </li>
              ))}
            </Box>
          )}
        </>
      )}
    </Panel>
  );
}
