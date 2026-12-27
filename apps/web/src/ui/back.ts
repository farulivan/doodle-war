import { useEffect, useState } from 'react';
import { BackStack, type Layer } from './backStack';

const stack = new BackStack({
  history: window.history,
  // A browser too old to say gets the benefit of the doubt: the stack only asks right after a tap.
  recentTap: () => navigator.userActivation?.isActive ?? true,
});

window.addEventListener('popstate', (e) => stack.moved(e.state));
window.addEventListener('pageshow', (e) => {
  if (e.persisted) stack.restored();
});
// These count as the player using the page. A touch only counts once it lifts, and Escape never does.
window.addEventListener('pointerup', () => stack.tapped(), { capture: true, passive: true });
window.addEventListener(
  'keydown',
  (e) => {
    if (e.key !== 'Escape') stack.tapped();
  },
  true,
);

/**
 * Runs `onBack` when the player presses the browser's Back (or swipes back on a phone) and nothing opened
 * later takes it first. `steps` is how many presses it takes to get out of this layer: 0 while it's closed,
 * null while it's too early to say.
 */
export function useBack(onBack: () => void, steps: number | null): void {
  const [layer] = useState<Layer>(() => ({ steps, onBack }));
  useEffect(() => {
    layer.onBack = onBack;
  });
  useEffect(() => {
    layer.steps = steps;
    stack.settleSoon();
  }, [layer, steps]);
  useEffect(() => stack.add(layer), [layer]);
}

/** Leaves for the page before the game. False when there is none, and only the player's own Back can close it. */
export function leavePage(): boolean {
  return stack.leavePage();
}

/**
 * Has the browser ask before the page closes, reloads or goes elsewhere, while `on`. The browser words that
 * prompt itself, and iPhones may skip it.
 */
export function useUnloadPrompt(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    const ask = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Chrome before 119 looks at this one instead.
      e.returnValue = true;
    };
    window.addEventListener('beforeunload', ask);
    return () => window.removeEventListener('beforeunload', ask);
  }, [on]);
}
