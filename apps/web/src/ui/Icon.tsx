/**
 * Hand-drawn HUD icons. Drawn in SVG rather than text glyphs or emoji, so they look the same on every
 * phone and match the doodles: round ink strokes, slightly off true.
 */
export type IconName =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'hop'
  | 'draw'
  | 'find'
  | 'overview'
  | 'sound'
  | 'mute'
  | 'pause'
  | 'chat'
  | 'steps';

const speaker = <path d="M3.6 9.4 H7.6 L12.6 5.2 Q13 12 12.7 18.9 L7.6 14.7 H3.8 Q3.4 12 3.6 9.4 Z" />;

const PATHS: Record<IconName, React.ReactNode> = {
  left: <path className="fill" d="M16.6 4.4 Q11 8 5.6 12.1 Q11 16.2 16.9 19.6 Q15.9 12 16.6 4.4 Z" />,
  right: <path className="fill" d="M7.4 4.4 Q13 8 18.4 12.1 Q13 16.2 7.1 19.6 Q8.1 12 7.4 4.4 Z" />,
  up: <path className="fill" d="M4.4 16.6 Q8 11 12.1 5.6 Q16.2 11 19.6 16.9 Q12 15.9 4.4 16.6 Z" />,
  down: <path className="fill" d="M4.4 7.4 Q8 13 12.1 18.4 Q16.2 13 19.6 7.1 Q12 8.1 4.4 7.4 Z" />,
  hop: (
    <>
      <path d="M3 20.6 Q6.5 20.2 9.6 20.7" />
      <path d="M5.2 17.4 Q5.8 8.6 15.6 6.9" />
      <path d="M12.4 3.6 L16.4 6.9 L12.8 10.6" />
    </>
  ),
  draw: (
    <>
      <path d="M5.1 18.9 L6.2 14.6 L15.9 4.9 Q17.8 3.6 19.3 5.1 Q20.5 6.6 19.1 8.2 L9.4 17.9 Z" />
      <path d="M6.2 14.6 L9.4 17.9" />
      <path d="M14.2 6.6 L17.4 9.8" />
      <path d="M13 20.6 Q16.5 19.8 20.4 20.5" />
    </>
  ),
  find: (
    <>
      <path d="M12 5.4 Q18.7 5.2 18.6 12 Q18.8 18.7 12 18.6 Q5.2 18.8 5.4 12 Q5.3 5.6 12 5.4 Z" />
      <path
        className="fill"
        d="M12 10.2 Q13.9 10.1 13.8 12 Q13.9 13.9 12 13.8 Q10.1 13.9 10.2 12 Q10.1 10.1 12 10.2 Z"
      />
      <path d="M12 2.2 V4.6 M12 19.4 V21.8 M2.2 12 H4.6 M19.4 12 H21.8" />
    </>
  ),
  overview: (
    <>
      <path d="M3.8 9.2 Q3.6 6 3.9 3.9 Q6.2 3.6 9.2 3.8" />
      <path d="M14.8 3.8 Q18 3.6 20.1 3.9 Q20.4 6.2 20.2 9.2" />
      <path d="M20.2 14.8 Q20.4 18 20.1 20.1 Q17.8 20.4 14.8 20.2" />
      <path d="M9.2 20.2 Q6 20.4 3.9 20.1 Q3.6 17.8 3.8 14.8" />
      <path d="M8.6 12.4 Q12 9.6 15.4 12.2" />
    </>
  ),
  sound: (
    <>
      {speaker}
      <path d="M15.8 9.2 Q17.6 12 15.9 14.8" />
      <path d="M18.4 6.4 Q22 12 18.5 17.6" />
    </>
  ),
  mute: (
    <>
      {speaker}
      <path d="M16 9.4 L21 14.6 M21.1 9.3 L16.1 14.7" />
    </>
  ),
  pause: (
    <>
      <path className="fill" d="M6.6 5 Q8.4 4.6 10.1 5.1 Q10.4 12 10 19 Q8.3 19.4 6.7 18.9 Q6.3 12 6.6 5 Z" />
      <path
        className="fill"
        d="M14 5.1 Q15.7 4.6 17.4 5 Q17.7 12 17.3 18.9 Q15.6 19.4 13.9 19 Q13.6 12 14 5.1 Z"
      />
    </>
  ),
  chat: (
    <>
      <path d="M4.2 6.2 Q4 4.2 6.2 4.1 H17.9 Q20.1 4.2 19.9 6.3 V13.6 Q20 15.8 17.8 15.8 H10.2 L5.9 19.8 L6.4 15.8 Q4.1 15.9 4.1 13.7 Z" />
      <path d="M8.6 10 H8.7 M12 10 H12.1 M15.4 10 H15.5" />
    </>
  ),
  steps: (
    <>
      <path
        className="fill"
        d="M7.8 3.6 Q10.6 4 10.4 8.4 Q10.3 11.6 7.9 11.6 Q5.4 11.5 5.4 8.2 Q5.6 3.4 7.8 3.6 Z"
      />
      <path className="fill" d="M6.4 13.4 Q8.8 13.2 9.3 13.6 Q9.4 15.8 7.8 15.8 Q6.2 15.7 6.4 13.4 Z" />
      <path
        className="fill"
        d="M16.2 8.4 Q18.9 8.8 18.7 13.2 Q18.6 16.4 16.2 16.4 Q13.7 16.3 13.7 13 Q13.9 8.2 16.2 8.4 Z"
      />
      <path className="fill" d="M14.7 18.2 Q17.1 18 17.6 18.4 Q17.7 20.6 16.1 20.6 Q14.5 20.5 14.7 18.2 Z" />
    </>
  ),
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={`ico ${className ?? ''}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}
