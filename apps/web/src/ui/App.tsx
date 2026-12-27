import { useEffect, useState } from 'react';
import { audio } from '../game/audio';
import { controller } from '../game/controller';
import { isTouch } from '../game/device';
import { hud, useStore } from '../game/store';
import { online, session } from '../net/online';
import { leavePage, useBack, useUnloadPrompt } from './back';
import { CharacterSelect } from './CharacterSelect';
import { HowTo } from './HowTo';
import { Hud } from './Hud';
import { LeaveDialog, type Stake } from './LeaveDialog';
import { OpponentPicker, TimerPicker } from './MatchOptions';
import { Lobby, OnlineMenu } from './Online';
import { Results } from './Results';
import { Setup } from './Setup';
import { SettingsPanel } from './SettingsPanel';
import { StageSelect } from './StageSelect';
import { Title } from './Title';
import { loadSetup, quickPlayConfig, saveSetup, toMatchConfig, type SetupState } from './setupModel';

type Screen =
  | 'loading'
  | 'nowebgl'
  | 'title'
  | 'quick-doodle'
  | 'quick-stage'
  | 'setup'
  | 'custom-stage'
  | 'howto'
  | 'settings'
  | 'online'
  | 'battle';

/**
 * How many Back presses each screen is from leaving the page, and the screen Back goes to. The title is 1,
 * so the first Back there can ask before the next one leaves.
 */
const BACK: Record<Screen, { steps: number | null; to: Screen }> = {
  loading: { steps: null, to: 'title' },
  nowebgl: { steps: 0, to: 'nowebgl' },
  title: { steps: 1, to: 'title' },
  'quick-doodle': { steps: 2, to: 'title' },
  'quick-stage': { steps: 3, to: 'quick-doodle' },
  setup: { steps: 2, to: 'title' },
  'custom-stage': { steps: 3, to: 'setup' },
  howto: { steps: 2, to: 'title' },
  settings: { steps: 2, to: 'title' },
  online: { steps: 2, to: 'title' },
  battle: { steps: 4, to: 'title' },
};
/** An online room, lobby and match alike: one deeper than the online menu it was opened from. */
const ROOM_STEPS = 3;

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const inviteCode = new URLSearchParams(location.search).get('room')?.toUpperCase() ?? undefined;

export function App() {
  const [screen, setScreen] = useState<Screen>('loading');
  const [setup, setSetupState] = useState<SetupState>(loadSetup);
  const setSetup = (s: SetupState) => {
    setSetupState(s);
    saveSetup(s);
  };
  const summary = useStore(hud, (s) => s.summary);
  const status = useStore(online, (s) => s.status);
  const lobbyPhase = useStore(online, (s) => s.lobby?.phase);
  const inOnlineMatch = useStore(hud, (s) => s.online && s.mode === 'match');
  const connected = status === 'connected' || status === 'reconnecting';
  const matchOn = useStore(hud, (s) => s.mode === 'match' && s.phase !== 'over');
  const [asking, setAsking] = useState(false);
  const [closeHint, setCloseHint] = useState(false);

  useEffect(() => {
    let alive = true;
    if (!hasWebGL()) {
      setScreen('nowebgl');
      return;
    }
    void controller.mount(document.getElementById('game')!).then(async () => {
      if (!alive) return;
      const resumed = await session.resume();
      if (!alive) return;
      setScreen(inviteCode && !resumed ? 'online' : 'title');
      if (!resumed) void controller.startDemo();
    });
    return () => {
      alive = false;
    };
  }, []);

  // Back in the lobby after an online match: drop the battle view, show bots in the background.
  useEffect(() => {
    if (inOnlineMatch && lobbyPhase === 'lobby') {
      controller.leaveOnlineView();
      void controller.startDemo();
    }
  }, [inOnlineMatch, lobbyPhase]);

  // Lost the connection for good mid-match.
  useEffect(() => {
    if (!connected && inOnlineMatch) {
      controller.stop();
      setScreen('online');
      void controller.startDemo();
    }
  }, [connected, inOnlineMatch]);

  const toMenu = () => {
    controller.stop();
    setScreen('title');
    void controller.startDemo();
  };

  const leaveOnline = () => {
    void session.leave();
    toMenu();
  };

  /** What leaving from here would cost. Null on the menus and after a match, where nothing is lost. */
  const stake: Stake | null = connected
    ? inOnlineMatch && matchOn
      ? 'online'
      : 'room'
    : screen === 'battle' && matchOn
      ? 'match'
      : screen === 'title'
        ? 'game'
        : null;

  const askToLeave = () => {
    controller.setPaused(true);
    setAsking(true);
  };

  const stay = () => {
    setAsking(false);
    controller.setPaused(false);
  };

  const leave = () => {
    setAsking(false);
    if (stake === 'game') setCloseHint(!leavePage());
    else if (connected) leaveOnline();
    else toMenu();
  };

  useBack(
    () => {
      if (asking) stay();
      else if (stake) askToLeave();
      else if (screen === 'battle') toMenu();
      else setScreen(BACK[screen].to);
    },
    screen !== 'loading' && connected ? ROOM_STEPS : BACK[screen].steps,
  );
  useUnloadPrompt(stake !== null && stake !== 'game');

  // The question is void once what it was about is gone: the connection dropped, or the match ended. A match
  // starting or ending in the room is still the same room.
  const askingAbout = stake === 'online' ? 'room' : stake;
  useEffect(stay, [askingAbout]);

  useEffect(() => {
    if (!closeHint) return;
    const id = window.setTimeout(() => setCloseHint(false), 2200);
    return () => window.clearTimeout(id);
  }, [closeHint]);

  const startCustom = () => {
    audio.unlock();
    setScreen('battle');
    void controller.startMatch(toMatchConfig(setup), { turnSeconds: setup.turnSeconds });
  };

  const startQuick = () => {
    audio.unlock();
    setScreen('battle');
    void controller.startMatch(quickPlayConfig(setup), { turnSeconds: setup.turnSeconds });
  };

  const you = setup.teams[0][0];

  if (screen === 'nowebgl') {
    return (
      <div className="screen">
        <div className="sheet overlay-card ruled interactive">
          <h2>No WebGL here</h2>
          <p>
            Doodle War needs WebGL to draw the battlefield. Try a recent Chrome, Firefox, Safari or Edge, or
            turn on hardware acceleration.
          </p>
        </div>
      </div>
    );
  }

  if (screen === 'loading') {
    return (
      <div className="screen">
        <div className="sheet overlay-card">
          <h2>Sharpening pencils...</h2>
        </div>
      </div>
    );
  }

  const leaveDialog = asking && stake && <LeaveDialog stake={stake} onStay={stay} onLeave={leave} />;

  if (connected) {
    if (inOnlineMatch) {
      return (
        <>
          <Hud onQuit={askToLeave} asking={asking} />
          {summary && (
            <Results
              summary={summary}
              onRematch={() => session.send('backToLobby', {})}
              onSetup={() => session.send('backToLobby', {})}
              onMenu={leaveOnline}
            />
          )}
          {status === 'reconnecting' && <div className="toast sheet">Connection lost. Reconnecting...</div>}
          {leaveDialog}
        </>
      );
    }
    return (
      <>
        <Lobby onLeave={leaveOnline} />
        {leaveDialog}
      </>
    );
  }

  return (
    <>
      {screen === 'title' && (
        <Title
          onQuickPlay={(kind) => {
            audio.unlock();
            if (kind) {
              const teams = [setup.teams[0].slice(), setup.teams[1]] as SetupState['teams'];
              teams[0][0] = { ...teams[0][0], kind };
              setSetup({ ...setup, teams });
            }
            setScreen('quick-doodle');
          }}
          onCustom={() => setScreen('setup')}
          onOnline={() => {
            audio.unlock();
            setScreen('online');
          }}
          onHowTo={() => setScreen('howto')}
          onSettings={() => {
            audio.unlock();
            setScreen('settings');
          }}
        />
      )}
      {screen === 'settings' && <SettingsPanel onClose={() => setScreen('title')} />}
      {screen === 'quick-doodle' && (
        <CharacterSelect
          title="Choose your doodle"
          teamIndex={0}
          value={you.kind}
          step="Step 1 of 2"
          confirmLabel="Next: pick a stage →"
          onBack={() => setScreen('title')}
          onConfirm={(kind) => {
            const teams = [setup.teams[0].slice(), setup.teams[1]] as SetupState['teams'];
            teams[0][0] = {
              ...you,
              kind,
              controller: 'human',
              name: you.controller === 'human' ? you.name : 'You',
            };
            setSetup({ ...setup, teams });
            setScreen('quick-stage');
          }}
        />
      )}
      {screen === 'quick-stage' && (
        <StageSelect
          mapId={setup.mapId}
          mapSeed={setup.mapSeed}
          perTeam={1}
          step="Step 2 of 2"
          confirmLabel="Fight!"
          onChange={(mapId, mapSeed) => setSetup({ ...setup, mapId, mapSeed })}
          onBack={() => setScreen('quick-doodle')}
          onConfirm={startQuick}
        >
          <OpponentPicker
            opponent={setup.quick.opponent}
            level={setup.quick.botLevel}
            onOpponent={(opponent) => setSetup({ ...setup, quick: { ...setup.quick, opponent } })}
            onLevel={(botLevel) => setSetup({ ...setup, quick: { ...setup.quick, botLevel } })}
          />
        </StageSelect>
      )}
      {screen === 'setup' && (
        <Setup
          setup={setup}
          onChange={setSetup}
          onBack={() => setScreen('title')}
          onNext={() => setScreen('custom-stage')}
        />
      )}
      {screen === 'custom-stage' && (
        <StageSelect
          mapId={setup.mapId}
          mapSeed={setup.mapSeed}
          perTeam={setup.teamSize}
          step="Step 2 of 2"
          confirmLabel="Fight!"
          onChange={(mapId, mapSeed) => setSetup({ ...setup, mapId, mapSeed })}
          onBack={() => setScreen('setup')}
          onConfirm={startCustom}
        >
          <TimerPicker
            value={setup.turnSeconds}
            onChange={(turnSeconds) => setSetup({ ...setup, turnSeconds })}
          />
        </StageSelect>
      )}
      {screen === 'howto' && <HowTo onBack={() => setScreen('title')} />}
      {screen === 'online' && <OnlineMenu onBack={() => setScreen('title')} initialCode={inviteCode} />}
      {screen === 'battle' && (
        <>
          <Hud onQuit={askToLeave} asking={asking} />
          {summary && (
            <Results
              summary={summary}
              onRematch={() => void controller.rematch()}
              onSetup={() => {
                controller.stop();
                setSetupState(loadSetup());
                setScreen('setup');
                void controller.startDemo();
              }}
              onMenu={toMenu}
            />
          )}
        </>
      )}
      {closeHint && (
        <div className="toast sheet close-hint" role="status">
          {isTouch ? 'Press Back once more to close the game' : 'You can close this tab now'}
        </div>
      )}
      {leaveDialog}
    </>
  );
}
