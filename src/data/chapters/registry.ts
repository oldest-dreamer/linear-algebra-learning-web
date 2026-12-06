import { ChapterContent } from '../../types/curriculum';
import { ch01Content } from './ch01';
import { ch02Content } from './ch02';
import { ch03Content } from './ch03';
import { ch04Content } from './ch04';
import { ch05Content } from './ch05';
import { ch06Content } from './ch06';
import { ch07Content } from './ch07';
import { ch08Content } from './ch08';
import { ch09Content } from './ch09';
import { ch10Content } from './ch10';
import { ch11Content } from './ch11';
import { ch12Content } from './ch12';
import { ch13Content } from './ch13';
import { ch14Content } from './ch14';
import { ch15Content } from './ch15';
import { ch16Content } from './ch16';
import { ch17Content } from './ch17';
import { ch18Content } from './ch18';
import { ch19Content } from './ch19';
import { ch20Content } from './ch20';
import { ch21Content } from './ch21';
import { ch22Content } from './ch22';
import { ch23Content } from './ch23';
import { ch24Content } from './ch24';
import { ch25Content } from './ch25';
import { ch26Content } from './ch26';
import { ch27Content } from './ch27';
import { ch28Content } from './ch28';
import { ch29Content } from './ch29';
import { ch30Content } from './ch30';
import { ch31Content } from './ch31';
import { ch32Content } from './ch32';
import { ch33Content } from './ch33';
import { ch34Content } from './ch34';
import { ch35Content } from './ch35';
import { ch36Content } from './ch36';

/**
 * Modular Chapter Registry (All 18 Expansion Waves Complete — Chapters 1..36).
 * Wave 1: Chapters 1 & 5
 * Wave 2: Chapters 2 & 3
 * Wave 3: Chapters 4 & 6
 * Wave 4: Chapters 7 & 8
 * Wave 5: Chapters 9 & 10
 * Wave 6: Chapters 11 & 12
 * Wave 7: Chapters 13 & 14
 * Wave 8: Chapters 15 & 16
 * Wave 9: Chapters 17 & 18
 * Wave 10: Chapters 19 & 20
 * Wave 11: Chapters 21 & 22
 * Wave 12: Chapters 23 & 24
 * Wave 13: Chapters 25 & 26
 * Wave 14: Chapters 27 & 28
 * Wave 15: Chapters 29 & 30
 * Wave 16: Chapters 31 & 32
 * Wave 17: Chapters 33 & 34
 * Wave 18: Chapters 35 & 36
 */
export const CHAPTER_CONTENT_REGISTRY: Record<number, ChapterContent> = {
  1: ch01Content,
  2: ch02Content,
  3: ch03Content,
  4: ch04Content,
  5: ch05Content,
  6: ch06Content,
  7: ch07Content,
  8: ch08Content,
  9: ch09Content,
  10: ch10Content,
  11: ch11Content,
  12: ch12Content,
  13: ch13Content,
  14: ch14Content,
  15: ch15Content,
  16: ch16Content,
  17: ch17Content,
  18: ch18Content,
  19: ch19Content,
  20: ch20Content,
  21: ch21Content,
  22: ch22Content,
  23: ch23Content,
  24: ch24Content,
  25: ch25Content,
  26: ch26Content,
  27: ch27Content,
  28: ch28Content,
  29: ch29Content,
  30: ch30Content,
  31: ch31Content,
  32: ch32Content,
  33: ch33Content,
  34: ch34Content,
  35: ch35Content,
  36: ch36Content,
};

export function getLoadedChapterContent(chapterId: number): ChapterContent | undefined {
  return CHAPTER_CONTENT_REGISTRY[chapterId];
}
