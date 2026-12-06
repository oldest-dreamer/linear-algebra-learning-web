/// <reference types="vite/client" />
import { LearnPack } from './types';

const modules = import.meta.glob('./ch*.learn.ts', { eager: true }) as Record<
  string,
  Record<string, unknown>
>;

const learnPackRegistry: Record<number, LearnPack> = {};

for (const mod of Object.values(modules)) {
  if (!mod || typeof mod !== 'object') continue;
  for (const exportedVal of Object.values(mod)) {
    if (
      exportedVal &&
      typeof exportedVal === 'object' &&
      'chapter' in exportedVal &&
      typeof (exportedVal as LearnPack).chapter === 'number'
    ) {
      const pack = exportedVal as LearnPack;
      learnPackRegistry[pack.chapter] = pack;
    }
  }
}

export function getLearnPack(chapterNumber: number): LearnPack | null {
  return learnPackRegistry[chapterNumber] ?? null;
}
