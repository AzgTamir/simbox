const ENTRIES = [
  { swatch: 'sw-k k-device', label: 'Device' },
  { swatch: 'sw-k k-dcSwitch', label: 'DC switch' },
  { swatch: 'sw-k k-serialSwitch', label: 'Serial switch' },
  { swatch: 'sw-k k-pdu', label: 'PDU (0U strip)' },
  { swatch: 'sw-restricted', label: 'Restricted' },
];

export function RackLegend() {
  return (
    <div className="legend">
      {ENTRIES.map((e) => (
        <span key={e.label}>
          <i className={e.swatch} />
          {e.label}
        </span>
      ))}
      <span>
        <span className="led on legend-led" />
        Has connections
      </span>
    </div>
  );
}
