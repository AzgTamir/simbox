/** What the rack colors and marks mean. */
export function RackLegend() {
  return (
    <div className="legend">
      <span>
        <i className="sw-k k-device" />
        Device
      </span>
      <span>
        <i className="sw-k k-dcSwitch" />
        DC switch
      </span>
      <span>
        <i className="sw-k k-serialSwitch" />
        Serial switch
      </span>
      <span>
        <i className="sw-k k-pdu" />
        PDU (0U strip)
      </span>
      <span>
        <i className="sw-restricted" />
        Restricted
      </span>
      <span>
        <i className="sw-mine" />
        Your project&apos;s space
      </span>
      <span>
        <i className="sw-other" />
        Reserved
      </span>
      <span>
        <span className="led on legend-led" />
        Has connections
      </span>
    </div>
  );
}
