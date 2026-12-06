import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { ChapterId } from '@/app/chapters';

const memoryFallback = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem(name) {
    if (typeof window === 'undefined') return memoryFallback.get(name) ?? null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memoryFallback.get(name) ?? null;
    }
  },
  setItem(name, value) {
    memoryFallback.set(name, value);
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Safe fallback when storage is disabled or quota exceeded
    }
  },
  removeItem(name) {
    memoryFallback.delete(name);
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

export type MemoryGridSize = '4x3' | '4x4' | '6x4';

export interface CustomDreamItem {
  id: string;
  text: string;
  createdAt: number;
}

export interface ProgressState {
  visitedChapters: ChapterId[];
  seenIntro: boolean;
  foundSecrets: string[];
  favoritePhotoIds: string[];
  foundReasonIds: string[];
  letterUnsealed: boolean;
  openedEnvelopeIds: string[];
  cakeWish: string;
  candlesBlown: boolean;
  cakeCut: boolean;
  memoryBestMoves: Partial<Record<MemoryGridSize, number>>;
  quizBestScore: number;
  quizTitle: string;
  catcherHighScore: number;
  completedDreamIds: string[];
  customDreams: CustomDreamItem[];
  revealedCouponIds: string[];
  redeemedCouponIds: string[];
  nextYearWish: string;
  secretUnlocked: boolean;
  secretUnlockReason: string;
  lovePoints: number;
  audioMuted: boolean;
  markVisited: (chapterId: ChapterId) => void;
  setSeenIntro: (seen: boolean) => void;
  markSecretFound: (secretId: string, points?: number) => boolean;
  toggleFavoritePhoto: (photoId: string) => void;
  markReasonFound: (reasonId: string) => boolean;
  setLetterUnsealed: (unsealed: boolean) => void;
  markEnvelopeOpened: (envelopeId: string) => boolean;
  setCakeWish: (wish: string) => void;
  setCandlesBlown: (blown: boolean) => void;
  setCakeCut: (cut: boolean) => void;
  recordMemoryWin: (size: MemoryGridSize, moves: number, bonusPoints: number) => void;
  recordQuizFinish: (score: number, title: string, bonusPoints: number) => void;
  recordCatcherFinish: (score: number, bonusPoints: number) => void;
  toggleDreamCompleted: (dreamId: string) => boolean;
  addCustomDream: (text: string) => CustomDreamItem | null;
  removeCustomDream: (dreamId: string) => void;
  markCouponRevealed: (couponId: string) => void;
  redeemCoupon: (couponId: string, bonusPoints?: number) => boolean;
  setNextYearWish: (wish: string) => void;
  unlockSecretRoom: (reason: string) => boolean;
  addLovePoints: (amount: number) => void;
  setAudioMuted: (muted: boolean) => void;
  resetProgress: () => void;
}

const INITIAL_DATA = {
  visitedChapters: [] as ChapterId[],
  seenIntro: false,
  foundSecrets: [] as string[],
  favoritePhotoIds: [] as string[],
  foundReasonIds: [] as string[],
  letterUnsealed: false,
  openedEnvelopeIds: [] as string[],
  cakeWish: '',
  candlesBlown: false,
  cakeCut: false,
  memoryBestMoves: {} as Partial<Record<MemoryGridSize, number>>,
  quizBestScore: 0,
  quizTitle: '',
  catcherHighScore: 0,
  completedDreamIds: [] as string[],
  customDreams: [] as CustomDreamItem[],
  revealedCouponIds: [] as string[],
  redeemedCouponIds: [] as string[],
  nextYearWish: '',
  secretUnlocked: false,
  secretUnlockReason: '',
  lovePoints: 0,
  audioMuted: false,
};

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...INITIAL_DATA,
      markVisited: (chapterId) => {
        const existing = get().visitedChapters;
        if (existing.includes(chapterId)) return;
        set({
          visitedChapters: [...existing, chapterId],
          lovePoints: get().lovePoints + 10,
        });
      },
      setSeenIntro: (seen) => set({ seenIntro: seen }),
      markSecretFound: (secretId, points = 25) => {
        const existing = get().foundSecrets;
        if (existing.includes(secretId)) return false;
        set({
          foundSecrets: [...existing, secretId],
          lovePoints: get().lovePoints + points,
        });
        return true;
      },
      toggleFavoritePhoto: (photoId) => {
        const existing = get().favoritePhotoIds;
        const next = existing.includes(photoId)
          ? existing.filter((id) => id !== photoId)
          : [...existing, photoId];
        set({ favoritePhotoIds: next });
      },
      markReasonFound: (reasonId) => {
        const existing = get().foundReasonIds;
        if (existing.includes(reasonId)) return false;
        set({
          foundReasonIds: [...existing, reasonId],
          lovePoints: get().lovePoints + 2,
        });
        return true;
      },
      setLetterUnsealed: (unsealed) => set({ letterUnsealed: unsealed }),
      markEnvelopeOpened: (envelopeId) => {
        const existing = get().openedEnvelopeIds;
        if (existing.includes(envelopeId)) return false;
        set({
          openedEnvelopeIds: [...existing, envelopeId],
          lovePoints: get().lovePoints + 5,
        });
        return true;
      },
      setCakeWish: (wish) => set({ cakeWish: wish }),
      setCandlesBlown: (blown) => set({ candlesBlown: blown }),
      setCakeCut: (cut) => set({ cakeCut: cut }),
      recordMemoryWin: (size, moves, bonusPoints) => {
        const current = get().memoryBestMoves[size];
        const nextBest = current === undefined ? moves : Math.min(current, moves);
        set({
          memoryBestMoves: { ...get().memoryBestMoves, [size]: nextBest },
          lovePoints: get().lovePoints + bonusPoints,
        });
      },
      recordQuizFinish: (score, title, bonusPoints) =>
        set({
          quizBestScore: Math.max(get().quizBestScore, score),
          quizTitle: title,
          lovePoints: get().lovePoints + bonusPoints,
        }),
      recordCatcherFinish: (score, bonusPoints) =>
        set({
          catcherHighScore: Math.max(get().catcherHighScore, score),
          lovePoints: get().lovePoints + bonusPoints,
        }),
      toggleDreamCompleted: (dreamId) => {
        const existing = get().completedDreamIds;
        const already = existing.includes(dreamId);
        set({
          completedDreamIds: already
            ? existing.filter((id) => id !== dreamId)
            : [...existing, dreamId],
        });
        return !already;
      },
      addCustomDream: (rawText) => {
        const cleaned = rawText.trim().slice(0, 140);
        if (!cleaned) return null;
        const item: CustomDreamItem = {
          id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          text: cleaned,
          createdAt: Date.now(),
        };
        set({ customDreams: [...get().customDreams, item] });
        return item;
      },
      removeCustomDream: (dreamId) => {
        set({
          customDreams: get().customDreams.filter((item) => item.id !== dreamId),
          completedDreamIds: get().completedDreamIds.filter((id) => id !== dreamId),
        });
      },
      markCouponRevealed: (couponId) => {
        const existing = get().revealedCouponIds;
        if (existing.includes(couponId)) return;
        set({ revealedCouponIds: [...existing, couponId] });
      },
      redeemCoupon: (couponId, bonusPoints = 10) => {
        const existingRedeemed = get().redeemedCouponIds;
        if (existingRedeemed.includes(couponId)) return false;
        const existingRevealed = get().revealedCouponIds;
        set({
          revealedCouponIds: existingRevealed.includes(couponId)
            ? existingRevealed
            : [...existingRevealed, couponId],
          redeemedCouponIds: [...existingRedeemed, couponId],
          lovePoints: get().lovePoints + bonusPoints,
        });
        return true;
      },
      setNextYearWish: (wish) => set({ nextYearWish: wish.slice(0, 180) }),
      unlockSecretRoom: (reason) => {
        if (get().secretUnlocked) return false;
        set({ secretUnlocked: true, secretUnlockReason: reason });
        return true;
      },
      addLovePoints: (amount) =>
        set((state) => ({ lovePoints: Math.max(0, state.lovePoints + amount) })),
      setAudioMuted: (muted) => set({ audioMuted: muted }),
      resetProgress: () => set({ ...INITIAL_DATA }),
    }),
    {
      name: 'written-in-the-stars-progress',
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        visitedChapters: state.visitedChapters,
        seenIntro: state.seenIntro,
        foundSecrets: state.foundSecrets,
        favoritePhotoIds: state.favoritePhotoIds,
        foundReasonIds: state.foundReasonIds,
        letterUnsealed: state.letterUnsealed,
        openedEnvelopeIds: state.openedEnvelopeIds,
        cakeWish: state.cakeWish,
        candlesBlown: state.candlesBlown,
        cakeCut: state.cakeCut,
        memoryBestMoves: state.memoryBestMoves,
        quizBestScore: state.quizBestScore,
        quizTitle: state.quizTitle,
        catcherHighScore: state.catcherHighScore,
        completedDreamIds: state.completedDreamIds,
        customDreams: state.customDreams,
        revealedCouponIds: state.revealedCouponIds,
        redeemedCouponIds: state.redeemedCouponIds,
        nextYearWish: state.nextYearWish,
        secretUnlocked: state.secretUnlocked,
        secretUnlockReason: state.secretUnlockReason,
        lovePoints: state.lovePoints,
        audioMuted: state.audioMuted,
      }),
    },
  ),
);
