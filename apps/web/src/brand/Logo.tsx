/** The SimBox cube: one brand color per face, rack slots and LEDs on the front. Colors come from the stylesheet. */
export function Logo({ size }: { size?: number }) {
  return (
    <svg
      className="logo"
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      style={size ? { width: size, height: size } : undefined}
    >
      <path className="lf-top" d="M16 2 28 9 16 16 4 9Z" />
      <path className="lf-left" d="M4 9 16 16V30L4 23Z" />
      <path className="lf-right" d="M28 9V23L16 30V16Z" />
      <path className="lf-slots" d="M6.5 14.46 11.5 17.38M6.5 18.46 11.5 21.38M6.5 22.46 11.5 25.38" />
      <circle className="lf-led" cx="13.6" cy="18.6" r="1.1" />
      <circle className="lf-led blink" cx="13.6" cy="22.6" r="1.1" />
      <circle className="lf-led off" cx="13.6" cy="26.6" r="1.1" />
      <path className="lf-edge" d="M4 9 16 16 28 9M16 16V30" />
    </svg>
  );
}
