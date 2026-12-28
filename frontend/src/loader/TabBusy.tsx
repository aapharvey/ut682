import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createBusyTracker, type BusyTracker } from "./busyTracker.js";
import { VanLoader } from "./VanLoader.js";

const Ctx = createContext<BusyTracker | null>(null);

/**
 * Лоадер вкладки: поверх її робочої області, поки в ній триває процес.
 * Вміст під ним inert — кліки й введення в цій вкладці заблоковані; бічна панель і інші
 * вкладки працюють. Сцена малюється, лише коли вкладка активна.
 */
export function TabBusyProvider({ active, children }: { active: boolean; children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const tracker = useMemo(() => createBusyTracker(setVisible), []);
  useEffect(() => () => tracker.dispose(), [tracker]);

  return (
    <Ctx.Provider value={tracker}>
      <div className="tab-busy-host" inert={visible}>
        {children}
      </div>
      {visible && active && <VanLoader />}
    </Ctx.Provider>
  );
}

/**
 * Повідомляє вкладці, що в ній триває процес, поки busy === true.
 * Поза вкладкою (контексти рівня застосунку, фонові перевірки) нічого не робить — і так
 * фонові запити лоадер не показують.
 */
export function useTabBusy(busy: boolean): void {
  const tracker = useContext(Ctx);
  useEffect(() => {
    if (!busy || !tracker) return;
    tracker.start();
    return () => tracker.stop();
  }, [busy, tracker]);
}
