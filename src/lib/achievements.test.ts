import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCompletion, unlockAchievement } from './achievements.ts';
import type { Achievement } from '../types/index.ts';

test('calculateCompletion: computes correct unlocked percentage', () => {
  const mockAchievements: Achievement[] = [
    { id: '1', title: 'A', description: 'Desc', unlocked: true, iconName: 'Shield' },
    { id: '2', title: 'B', description: 'Desc', unlocked: false, iconName: 'Key' },
    { id: '3', title: 'C', description: 'Desc', unlocked: false, iconName: 'Lock' },
    { id: '4', title: 'D', description: 'Desc', unlocked: true, iconName: 'Award' }
  ];

  const result = calculateCompletion(mockAchievements);
  assert.equal(result.total, 4);
  assert.equal(result.unlockedCount, 2);
  assert.equal(result.percent, 50);
});

test('unlockAchievement: unlocks an achievement and sets newlyUnlocked flag', () => {
  const mockAchievements: Achievement[] = [
    { id: 'target_id', title: 'Target', description: 'Desc', unlocked: false, iconName: 'Terminal' }
  ];

  const { updatedList, newlyUnlocked } = unlockAchievement(mockAchievements, 'target_id');
  assert.equal(newlyUnlocked, true);
  assert.equal(updatedList[0].unlocked, true);

  // Calling it again should not set newlyUnlocked to true
  const secondAttempt = unlockAchievement(updatedList, 'target_id');
  assert.equal(secondAttempt.newlyUnlocked, false);
});
