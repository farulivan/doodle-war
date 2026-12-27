import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BackStack, type Layer } from '../src/ui/backStack';

interface Entry {
  state: unknown;
  /** Null for a page that isn't the game. */
  game: boolean;
  skip: boolean;
}

/**
 * A tab, as the player's Back button sees it. Like Chrome, it flags the game's entries when the game adds
 * one with no tap since the last Back, and Back passes over flagged entries.
 */
class FakeTab {
  entries: Entry[];
  index: number;
  recent = false;
  private activated = false;
  stack!: BackStack;

  constructor(pagesBefore = 1) {
    this.entries = Array.from({ length: pagesBefore }, () => ({ state: null, game: false, skip: false }));
    this.entries.push({ state: null, game: true, skip: false });
    this.index = pagesBefore;
    this.load();
  }

  /** Loads the game on the current entry, as a reload does. */
  load(): void {
    this.activated = false;
    this.recent = false;
    this.stack = new BackStack({ history: this.history, recentTap: () => this.recent });
  }

  get inGame(): boolean {
    return !!this.entries[this.index]?.game;
  }

  /** Entries of the game under the current one. */
  get depth(): number {
    return this.entries.slice(0, this.index).filter((e) => e.game).length;
  }

  readonly history = ((tab: FakeTab) => ({
    get state() {
      return tab.entries[tab.index].state;
    },
    get length() {
      return tab.entries.length;
    },
    pushState(state: unknown) {
      if (!tab.activated) for (const e of tab.entries) e.skip = e.game;
      tab.entries.splice(tab.index + 1, Infinity, { state, game: true, skip: false });
      tab.index++;
    },
    replaceState(state: unknown) {
      tab.entries[tab.index].state = state;
    },
    go(delta: number) {
      setTimeout(() => {
        if (tab.entries[tab.index + delta]) tab.land(tab.index + delta);
      }, 5);
    },
  }))(this);

  private land(index: number): void {
    const wasGame = this.inGame;
    this.index = index;
    if (wasGame && this.inGame) this.stack.moved(this.entries[index].state);
  }

  tap(): void {
    this.activated = true;
    this.recent = true;
    for (const e of this.entries) e.skip = false;
    this.stack.tapped();
    vi.advanceTimersByTime(50);
  }

  back(): void {
    this.activated = false;
    this.recent = false;
    let to = this.index - 1;
    while (to >= 0 && this.entries[to].skip) to--;
    if (to >= 0) this.land(to);
    vi.advanceTimersByTime(50);
  }

  forward(): void {
    if (this.index + 1 < this.entries.length) this.land(this.index + 1);
    vi.advanceTimersByTime(50);
  }
}

/** A layer that notes each Back it gets. */
function layer(steps: number | null, onBack: () => void = () => undefined) {
  const l = { steps, onBack: vi.fn(onBack) };
  return l satisfies Layer;
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const later = () => vi.advanceTimersByTime(50);

describe('BackStack', () => {
  it('gives each step its own Back, then lets the player go', () => {
    const tab = new FakeTab();
    const screen = layer(1);
    screen.onBack.mockImplementation(() => void (screen.steps = Math.max(1, screen.steps! - 1)));
    tab.stack.add(screen);
    tab.tap();
    for (const steps of [2, 3]) {
      screen.steps = steps;
      tab.tap();
    }
    expect(tab.depth).toBe(3);

    tab.back();
    tab.back();
    expect(screen.steps).toBe(1);
    expect(tab.depth).toBe(1);

    // The title asks here; a second Back leaves.
    tab.back();
    expect(screen.onBack).toHaveBeenCalledTimes(3);
    expect(tab.inGame).toBe(true);
    tab.back();
    expect(tab.inGame).toBe(false);
  });

  it('adds nothing until the player taps, so Back still leaves an untouched page', () => {
    const tab = new FakeTab();
    const title = layer(1);
    tab.stack.add(title);
    later();
    expect(tab.depth).toBe(0);
    tab.back();
    expect(title.onBack).not.toHaveBeenCalled();
    expect(tab.inGame).toBe(false);
  });

  it('waits for the next tap when the last one is too old', () => {
    const tab = new FakeTab();
    const screen = layer(1);
    tab.stack.add(screen);
    tab.tap();
    // An online match starting on a message from the server.
    tab.recent = false;
    screen.steps = 3;
    tab.stack.settleSoon();
    later();
    expect(tab.depth).toBe(1);
    tab.tap();
    expect(tab.depth).toBe(3);
  });

  it('keeps asking, however many times the player stays', () => {
    const tab = new FakeTab();
    const match = layer(4);
    tab.stack.add(match);
    tab.tap();
    for (let i = 1; i <= 5; i++) {
      tab.back();
      expect(match.onBack).toHaveBeenCalledTimes(i);
      tab.tap();
      expect(tab.depth).toBe(4);
    }
  });

  it('catches several Backs in a row, but never holds the player', () => {
    const tab = new FakeTab();
    const match = layer(4);
    tab.stack.add(match);
    tab.tap();
    for (let i = 0; i < 4; i++) tab.back();
    expect(match.onBack).toHaveBeenCalledTimes(4);
    expect(tab.inGame).toBe(true);
    tab.back();
    expect(tab.inGame).toBe(false);
  });

  it('hands Back to the layer opened last, and skips closed ones', () => {
    const tab = new FakeTab();
    const screen = layer(2);
    const menu = layer(1, () => void (menu.steps = 0));
    const picker = layer(0);
    tab.stack.add(screen);
    tab.stack.add(menu);
    tab.stack.add(picker);
    tab.tap();
    expect(tab.depth).toBe(3);
    tab.back();
    tab.back();
    expect(menu.onBack).toHaveBeenCalledTimes(1);
    expect(screen.onBack).toHaveBeenCalledTimes(1);
    expect(picker.onBack).not.toHaveBeenCalled();
  });

  it('steps back on its own when a screen closes, and does not take that for a Back press', () => {
    const tab = new FakeTab();
    const screen = layer(1);
    tab.stack.add(screen);
    const remove = tab.stack.add(layer(2));
    tab.tap();
    expect(tab.depth).toBe(3);
    remove();
    later();
    expect(tab.depth).toBe(1);
    expect(screen.onBack).not.toHaveBeenCalled();
  });

  it('undoes a Forward press', () => {
    const tab = new FakeTab();
    const screen = layer(2, () => void (screen.steps = 1));
    tab.stack.add(screen);
    tab.tap();
    tab.back();
    tab.forward();
    expect(tab.depth).toBe(1);
    expect(screen.onBack).toHaveBeenCalledTimes(1);
  });

  it('picks up where a reload left it, with no dead Back presses', () => {
    const tab = new FakeTab();
    tab.stack.add(layer(4));
    tab.tap();
    tab.load();
    const title = layer(null);
    tab.stack.add(title);
    later();
    // Still loading: too early to move.
    expect(tab.depth).toBe(4);
    title.steps = 1;
    tab.stack.settleSoon();
    later();
    expect(tab.depth).toBe(1);
    expect(title.onBack).not.toHaveBeenCalled();
    tab.back();
    expect(title.onBack).toHaveBeenCalledTimes(1);
  });

  describe('leavePage', () => {
    it('goes to the page before the game', () => {
      const tab = new FakeTab(2);
      tab.stack.add(layer(1));
      tab.tap();
      tab.back();
      tab.tap();
      expect(tab.stack.leavePage()).toBe(true);
      later();
      expect(tab.inGame).toBe(false);
      expect(tab.index).toBe(1);
    });

    it('still knows about that page after a reload', () => {
      const tab = new FakeTab();
      tab.stack.add(layer(1));
      tab.tap();
      tab.load();
      tab.stack.add(layer(1));
      later();
      expect(tab.stack.leavePage()).toBe(true);
      later();
      expect(tab.inGame).toBe(false);
    });

    it('steps aside when there is none, until the next tap', () => {
      const tab = new FakeTab(0);
      tab.stack.add(layer(1));
      tab.tap();
      expect(tab.stack.leavePage()).toBe(false);
      later();
      // On the tab's first entry, where the browser's own Back closes the tab or the app.
      expect(tab.index).toBe(0);
      tab.tap();
      expect(tab.depth).toBe(1);
    });
  });
});
