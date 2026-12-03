import { useCallback, useEffect, useState } from 'react';
import { SEED_DATA } from '../data/seedData';
import type { ClosetItem, FitCheckState, FitLog, InspoIdea, WearRecord } from '../types/fitcheck';

const STORAGE_KEY = 'fitcheck_studio_v3';

function loadInitialState(): FitCheckState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_DATA;
    const parsed = JSON.parse(raw) as Partial<FitCheckState>;
    if (!Array.isArray(parsed.closet) || !Array.isArray(parsed.fits) || !Array.isArray(parsed.inspo)) {
      return SEED_DATA;
    }
    return {
      closet: parsed.closet,
      fits: parsed.fits,
      inspo: parsed.inspo,
      wearHistory: Array.isArray(parsed.wearHistory) ? parsed.wearHistory : [],
    };
  } catch {
    return SEED_DATA;
  }
}

export function useFitCheckStore() {
  const [state, setState] = useState<FitCheckState>(loadInitialState);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const updateState = useCallback((updater: (prev: FitCheckState) => FitCheckState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setStorageWarning(null);
      } catch {
        setStorageWarning('Storage limit reached. Try removing old photos to save new changes.');
      }
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // Ignore initial seed write failure if storage is unavailable
    }
  }, [state]);

  const addClosetItem = useCallback(
    (item: Omit<ClosetItem, 'id'>) => {
      const created: ClosetItem = { ...item, id: `c-${Date.now()}` };
      updateState((prev) => ({ ...prev, closet: [created, ...prev.closet] }));
    },
    [updateState]
  );

  const deleteClosetItem = useCallback(
    (id: string) => {
      updateState((prev) => ({ ...prev, closet: prev.closet.filter((item) => item.id !== id) }));
    },
    [updateState]
  );

  const addFit = useCallback(
    (fit: Omit<FitLog, 'id'>) => {
      const fitId = `f-${Date.now()}`;
      const created: FitLog = { ...fit, id: fitId };
      const wearRecord: WearRecord | null = fit.lastWornAt
        ? {
            id: `w-${Date.now()}`,
            fitId,
            title: fit.title,
            occasion: fit.occasion,
            wornAt: fit.lastWornAt,
          }
        : null;

      updateState((prev) => ({
        ...prev,
        fits: [created, ...prev.fits],
        wearHistory: wearRecord ? [wearRecord, ...prev.wearHistory] : prev.wearHistory,
      }));
    },
    [updateState]
  );

  const deleteFit = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        fits: prev.fits.filter((fit) => fit.id !== id),
      }));
    },
    [updateState]
  );

  const markFitWornToday = useCallback(
    (id: string) => {
      const nowIso = new Date().toISOString();
      updateState((prev) => {
        const target = prev.fits.find((f) => f.id === id);
        if (!target) return prev;
        const newRecord: WearRecord = {
          id: `w-${Date.now()}`,
          fitId: target.id,
          title: target.title,
          occasion: target.occasion,
          wornAt: nowIso,
        };
        return {
          ...prev,
          fits: prev.fits.map((fit) => (fit.id === id ? { ...fit, lastWornAt: nowIso } : fit)),
          wearHistory: [newRecord, ...prev.wearHistory],
        };
      });
    },
    [updateState]
  );

  const addInspo = useCallback(
    (idea: Omit<InspoIdea, 'id'>) => {
      const created: InspoIdea = { ...idea, id: `i-${Date.now()}` };
      updateState((prev) => ({ ...prev, inspo: [created, ...prev.inspo] }));
    },
    [updateState]
  );

  const deleteInspo = useCallback(
    (id: string) => {
      updateState((prev) => ({ ...prev, inspo: prev.inspo.filter((idea) => idea.id !== id) }));
    },
    [updateState]
  );

  const resetDemoData = useCallback(() => {
    updateState(() => SEED_DATA);
  }, [updateState]);

  return {
    ...state,
    storageWarning,
    addClosetItem,
    deleteClosetItem,
    addFit,
    deleteFit,
    markFitWornToday,
    addInspo,
    deleteInspo,
    resetDemoData,
  };
}
