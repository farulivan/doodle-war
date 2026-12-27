import { useEffect, useRef } from 'react';
import { useStore } from '../game/store';
import { online } from '../net/online';

/** What the player would give up: a match on this device, an online match, a seat in a room, or the page. */
export type Stake = 'match' | 'online' | 'room' | 'game';

const COPY: Record<Stake, { title: string; text(code: string): string; stay: string; leave: string }> = {
  match: {
    title: 'Leave the match?',
    text: () => 'This match will be lost.',
    stay: 'Keep playing',
    leave: 'Leave match',
  },
  online: {
    title: 'Leave the match?',
    text: () =>
      "A bot takes over your doodle, and you can't come back to this match. It keeps going while you decide.",
    stay: 'Keep playing',
    leave: 'Leave match',
  },
  room: {
    title: 'Leave the room?',
    text: (code) => `You'll give up your spot in room ${code}.`,
    stay: 'Stay',
    leave: 'Leave room',
  },
  game: {
    title: 'Close the game?',
    text: () => 'Your setup is saved for next time.',
    stay: 'Keep playing',
    leave: 'Close game',
  },
};

interface Props {
  stake: Stake;
  onStay(): void;
  onLeave(): void;
}

/**
 * Asks before the player leaves something behind. It's a native modal dialog, so the browser keeps the focus
 * inside it, blocks everything under it, and closes it on Escape, or on Back in Chrome on Android.
 */
export function LeaveDialog({ stake, onStay, onLeave }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const code = useStore(online, (s) => s.lobby?.code ?? '');
  const copy = COPY[stake];

  // Nothing closes it on the way out: that would fire onClose, which means "stay".
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  // The game listens for keys on the window, so P or Space would reach the match under the dialog. Buttons,
  // Tab and Escape still work: those are the browser's.
  useEffect(() => {
    const keep = (e: KeyboardEvent) => e.stopImmediatePropagation();
    window.addEventListener('keydown', keep, true);
    return () => window.removeEventListener('keydown', keep, true);
  }, []);

  return (
    <dialog
      ref={ref}
      className="leave-dialog sheet overlay-card ruled interactive"
      aria-labelledby="leave-title"
      aria-describedby="leave-text"
      onClose={onStay}
    >
      <h2 id="leave-title">{copy.title}</h2>
      <p id="leave-text">{copy.text(code)}</p>
      <div className="menu">
        {/* First, so it has the focus when the dialog opens and a stray Enter keeps the match. */}
        <button className="btn primary" onClick={onStay}>
          {copy.stay}
        </button>
        <button className="btn" onClick={onLeave}>
          {copy.leave}
        </button>
      </div>
    </dialog>
  );
}
