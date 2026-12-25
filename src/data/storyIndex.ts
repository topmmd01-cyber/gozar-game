import { DialogueNode } from '../types/game';
import { day01Nodes } from './days/day01';
import { day02Nodes } from './days/day02';
import { day03Nodes } from './days/day03';
import { day04Nodes } from './days/day04';
import { day05Nodes } from './days/day05';
import { day06Nodes } from './days/day06';
import { day07Nodes } from './days/day07';
import { day08Nodes } from './days/day08';
import { day09Nodes } from './days/day09';
import { day10Nodes } from './days/day10';
import { endingNodes } from './endings';

export const ALL_NODES: DialogueNode[] = [
  ...day01Nodes,
  ...day02Nodes,
  ...day03Nodes,
  ...day04Nodes,
  ...day05Nodes,
  ...day06Nodes,
  ...day07Nodes,
  ...day08Nodes,
  ...day09Nodes,
  ...day10Nodes,
  ...endingNodes,
];

export const NODE_MAP: Record<string, DialogueNode> = {};
export const NEXT_SEQUENTIAL_MAP: Record<string, string | undefined> = {};

ALL_NODES.forEach((node, idx) => {
  NODE_MAP[node.id] = node;
  if (idx + 1 < ALL_NODES.length) {
    NEXT_SEQUENTIAL_MAP[node.id] = ALL_NODES[idx + 1].id;
  }
});

export const DAY_TITLES: Record<number, string> = {
  1: 'روز اول — زیرگذر',
  2: 'روز دوم — مدرسه',
  3: 'روز سوم — پوشاک هدیه',
  4: 'روز چهارم — مرغ بریون',
  5: 'روز پنجم — نینجا',
  6: 'روز ششم — پارک',
  7: 'روز هفتم — کمپوت',
  8: 'روز هشتم — انکار',
  9: 'روز نهم — فروپاشی',
  10: 'روز دهم — حقیقت',
};

export function interpolateText(
  raw: string,
  playerName: string,
  replayCount: number
): string {
  const safeName = playerName.trim() || 'بازیکن';
  return raw
    .replace(/\{\{playerName\}\}/g, safeName)
    .replace(/\{\{replayCount\}\}/g, String(replayCount));
}
