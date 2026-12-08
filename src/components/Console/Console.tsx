"use client";

import { useRef, useState } from "react";
import { cx } from "@/lib/css";
import styles from "./Console.module.css";
import tool from "@/components/toolWindow.module.css";
import { PANELS, TABS, type TabId } from "./Panels";

export function Console() {
  const [selected, setSelected] = useState<TabId>("chess");
  const Panel = PANELS[selected];
  const tabButtons = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  const handleTabKeyDown = (event: React.KeyboardEvent) => {
    const selectedIndex = TABS.findIndex((tab) => tab.id === selected);
    const lastIndex = TABS.length - 1;
    const targetIndex = {
      ArrowRight: selectedIndex === lastIndex ? 0 : selectedIndex + 1,
      ArrowLeft: selectedIndex === 0 ? lastIndex : selectedIndex - 1,
      Home: 0,
      End: lastIndex,
    }[event.key];
    const targetTab = targetIndex === undefined ? undefined : TABS[targetIndex];
    if (!targetTab) return;

    event.preventDefault();
    setSelected(targetTab.id);
    tabButtons.current[targetTab.id]?.focus();
  };

  return (
    <div className={cx(tool.window, styles.console)}>
      <div className={styles.tabs} role="tablist" aria-label="Things I like">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            ref={(button) => {
              tabButtons.current[tab.id] = button;
            }}
            id={`console-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected === tab.id}
            aria-controls="console-panel"
            tabIndex={selected === tab.id ? 0 : -1}
            onClick={() => setSelected(tab.id)}
            onKeyDown={handleTabKeyDown}
            onPointerEnter={"preload" in tab ? tab.preload : undefined}
            onFocus={"preload" in tab ? tab.preload : undefined}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className={styles.panel}
        id="console-panel"
        role="tabpanel"
        aria-labelledby={`console-tab-${selected}`}
        tabIndex={0}
      >
        <Panel />
      </div>
    </div>
  );
}
