import type { Achievement } from '../types/index.ts';

export function calculateCompletion(achievements: Achievement[]): {
  total: number;
  unlockedCount: number;
  percent: number;
} {
  const total = achievements.length;
  if (total === 0) return { total: 0, unlockedCount: 0, percent: 0 };
  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const percent = Math.round((unlockedCount / total) * 100);
  return { total, unlockedCount, percent };
}

export function unlockAchievement(
  achievements: Achievement[],
  id: string
): { updatedList: Achievement[]; newlyUnlocked: boolean } {
  let newlyUnlocked = false;
  const updatedList = achievements.map(item => {
    if (item.id === id && !item.unlocked) {
      newlyUnlocked = true;
      return { ...item, unlocked: true };
    }
    return item;
  });

  return { updatedList, newlyUnlocked };
}

export function loadStoredAchievements(initial: Achievement[]): Achievement[] {
  if (typeof window === 'undefined') return initial;
  try {
    const raw = localStorage.getItem('control_plane_achievements');
    if (!raw) return initial;
    const parsed: Record<string, boolean> = JSON.parse(raw);
    return initial.map(a => ({
      ...a,
      unlocked: parsed[a.id] ?? a.unlocked
    }));
  } catch {
    return initial;
  }
}

export function saveStoredAchievements(achievements: Achievement[]): void {
  if (typeof window === 'undefined') return;
  try {
    const record: Record<string, boolean> = {};
    achievements.forEach(a => {
      record[a.id] = a.unlocked;
    });
    localStorage.setItem('control_plane_achievements', JSON.stringify(record));
  } catch {
    // Graceful no-op for privacy or restricted storage
  }
}
