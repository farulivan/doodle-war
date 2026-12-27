/** The parts of the browser the stack uses, passed in so a test can play the browser. */
export interface Browser {
  history: Pick<History, 'state' | 'length' | 'pushState' | 'replaceState' | 'go'>;
  /** Is a tap or key press recent enough for the browser to trust what the page does next? */
  recentTap(): boolean;
}

/** Something on screen that Back can undo: a screen, a menu, a picker. */
export interface Layer {
  /** How many Back presses it takes to get out of it. 0: none, it isn't open. Null: too early to say. */
  steps: number | null;
  onBack(): void;
}

/** What each added history entry carries: its depth, and how many pages this tab had before the game. */
interface Mark {
  doodleDepth: number;
  pagesBefore: number;
}

function readMark(state: unknown): Mark {
  const mark = state as Partial<Mark> | null;
  return { doodleDepth: mark?.doodleDepth ?? 0, pagesBefore: mark?.pagesBefore ?? 0 };
}

/**
 * Keeps one browser history entry under the page for every step the player can go back, so Back lands here
 * and not on the site before. The entries all have the page's own address: only their depth differs.
 *
 * Chrome, Firefox and Safari skip entries that a page adds without a tap, to stop sites trapping people. So
 * entries are only added right after a tap or key press. Until then Back works as it would on any page.
 */
export class BackStack {
  private readonly layers: Layer[] = [];
  /** The depth of the entry the browser is on. */
  private at: number;
  private pagesBefore: number;
  /** A go() of ours hasn't landed yet: the popstate it causes isn't the player's. */
  private travelling = false;
  /** Has the player tapped or typed since they last pressed Back? */
  private tappedSinceBack = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly browser: Browser) {
    // A reload keeps the tab's history, so the page may start deep in it.
    const mark = readMark(browser.history.state);
    this.at = mark.doodleDepth;
    this.pagesBefore = mark.pagesBefore;
  }

  add(layer: Layer): () => void {
    this.layers.push(layer);
    this.settleSoon();
    return () => {
      this.layers.splice(this.layers.indexOf(layer), 1);
      this.settleSoon();
    };
  }

  /** Call on every tap and key press. */
  tapped(): void {
    this.tappedSinceBack = true;
    this.settleSoon();
  }

  /** Call on popstate, with the state of the entry the browser moved to. */
  moved(state: unknown): void {
    const from = this.at;
    this.at = readMark(state).doodleDepth;
    const ours = this.travelling;
    this.travelling = false;
    if (!ours && this.at < from) {
      this.tappedSinceBack = false;
      this.layers
        .filter((l) => l.steps)
        .at(-1)
        ?.onBack();
    }
    this.settleSoon();
  }

  /** Call when the browser brings the whole page back from its cache, where a go() may have been cut short. */
  restored(): void {
    this.at = readMark(this.browser.history.state).doodleDepth;
    this.travelling = false;
    this.settleSoon();
  }

  /**
   * Goes to the page before the game. False when there is none: a page can't close its own tab, so the
   * next Back is left to the browser, which can.
   */
  leavePage(): boolean {
    this.tappedSinceBack = false;
    if (this.pagesBefore > 0) {
      this.browser.history.go(-(this.at + 1));
      return true;
    }
    if (this.at > 0) this.travel(-this.at);
    return false;
  }

  /**
   * Settles once everything has changed: going from one screen to the next closes a layer and opens
   * another, and only the sum of both matters.
   */
  settleSoon(): void {
    this.timer ??= setTimeout(() => {
      this.timer = null;
      this.settle();
    }, 0);
  }

  private settle(): void {
    if (this.travelling || this.layers.some((l) => l.steps === null)) return;
    const want = this.layers.reduce((sum, l) => sum + (l.steps ?? 0), 0);
    if (this.at > want) {
      this.travel(want - this.at);
      return;
    }
    if (!this.tappedSinceBack || !this.browser.recentTap()) return;
    while (this.at < want) {
      this.at++;
      const { history } = this.browser;
      history.pushState(this.mark(), '');
      // A push drops every entry ahead of it, so the ones that aren't the game's came before it.
      const pagesBefore = history.length - this.at - 1;
      if (pagesBefore === this.pagesBefore) continue;
      this.pagesBefore = pagesBefore;
      history.replaceState(this.mark(), '');
    }
  }

  private mark(): Mark {
    return { doodleDepth: this.at, pagesBefore: this.pagesBefore };
  }

  private travel(delta: number): void {
    this.travelling = true;
    this.browser.history.go(delta);
  }
}
