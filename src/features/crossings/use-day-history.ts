import { useEffect, useState } from "react";

import {
  fetchDayHistory,
  historyKey,
  type DayHistory,
  type HistoryQuery,
} from "./history";

type Result = { key: string; history: DayHistory | null };

/** `history` is null when CBP's history couldn't be loaded. */
export function useDayHistory({ id, mode, month, weekday }: HistoryQuery) {
  const key = historyKey({ id, mode, month, weekday });
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    let current = true;
    fetchDayHistory({ id, mode, month, weekday }).then(
      (history) => current && setResult({ key, history }),
      () => current && setResult({ key, history: null }),
    );
    return () => {
      current = false;
    };
  }, [key, id, mode, month, weekday]);

  const loaded = result?.key === key;
  return { loading: !loaded, history: loaded ? result.history : null };
}
