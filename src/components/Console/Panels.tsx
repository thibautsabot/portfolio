import Image from "next/image";
import { gameAchievements, getProjectUrl, hobbies, profile } from "@/content";
import { cx } from "@/lib/css";
import styles from "./Console.module.css";
import consoleLine from "./ConsoleLine.module.css";
import {
  HookDemo,
  loadHookDemo,
  loadLights,
  loadLockPick,
  loadPiano,
  LockPick,
  Piano,
  SmartHomeLights,
} from "./Skeletons";
import { ChessPuzzle } from "./tabs/ChessPuzzle/ChessPuzzle";

export const TABS = [
  { id: "chess", label: "Chess" },
  { id: "mechanisms", label: "Mechanisms", preload: loadLockPick },
  { id: "reverse", label: "Reverse engineering", preload: loadHookDemo },
  { id: "home", label: "Smart home", preload: loadLights },
  { id: "games", label: "Video games" },
  { id: "piano", label: "Piano", preload: loadPiano },
] as const;

export type TabId = (typeof TABS)[number]["id"];

function ConsoleLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, index) => (
        <p key={line} className={cx(consoleLine.line, index === 0 && consoleLine.info)}>
          {line}
        </p>
      ))}
    </>
  );
}

function ChessTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.chess} />
      <p className={consoleLine.line}>
        I'm always up for a game or a puzzle, feel free to <a href={profile.links.chessCom}>challenge me.</a>
      </p>
      <ChessPuzzle />
    </>
  );
}

function MechanismsTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.mechanisms} />
      <LockPick />
    </>
  );
}

function ReverseEngineeringTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.reverseEngineering} />
      <p className={consoleLine.line}>
        I built <a href={getProjectUrl("AURA")}>AURA</a> to inspect Unity IL2CPP applications at runtime.
      </p>
      <HookDemo />
    </>
  );
}

function SmartHomeTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.smartHome} />
      <SmartHomeLights />
    </>
  );
}

function GamesTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.games} />
      <ul className={styles.achievements}>
        {gameAchievements.map((achievement) => (
          <li key={achievement.title}>
            <Image className={styles.gameLogo} src={achievement.logo} alt="" width={160} height={64} unoptimized />
            <span>
              <strong>{achievement.title}</strong>
              <span>{achievement.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function PianoTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.piano} />
      <Piano />
    </>
  );
}

export const PANELS: Record<TabId, () => React.ReactNode> = {
  chess: ChessTab,
  mechanisms: MechanismsTab,
  reverse: ReverseEngineeringTab,
  home: SmartHomeTab,
  games: GamesTab,
  piano: PianoTab,
};
