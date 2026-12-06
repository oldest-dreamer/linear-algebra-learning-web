import { LearnPack } from './types';

export const ch31Learn: LearnPack = {
  chapter: 31,
  hook: 'Virtual memory is why one crashing app does not crash the whole computer.',
  analogy:
    'An apartment building: each tenant (program) thinks it owns its own street numbers; the page table = the address book translating fake numbers to real rooms; the TLB = a sticky note of recent lookups.',
  tinyExample:
    '4 KB pages: virtual address 0x1234 → page 0x1, offset 0x234.',
  symbols: [
    { symbol: 'page', meaning: 'A fixed-size block of virtual memory (typically 4 KB = 4096 bytes).' },
    { symbol: 'frame', meaning: 'A matching 4 KB slot in real physical RAM.' },
    { symbol: 'page table', meaning: 'Per-process lookup map that translates Virtual Page Numbers into Physical Frame Numbers.' },
    { symbol: 'TLB', meaning: 'Translation Lookaside Buffer: a fast hardware cache storing recent page-to-frame translations.' },
    { symbol: 'page fault', meaning: 'Trap to the OS when a virtual page is not currently mapped in physical RAM.' },
    { symbol: 'syscall', meaning: 'Controlled doorway for an unprivileged app to ask the OS kernel to perform a service.' },
    { symbol: 'SIGSEGV', meaning: 'Segmentation fault signal sent by the OS when a program touches an unmapped or forbidden address.' },
  ],
  mistakes: [
    'Mixing up virtual addresses (what the program sees) and physical addresses (where bytes sit in RAM chips).',
    'Thinking every page fault is a crash (most page faults just load a page from disk; only an illegal access gives SIGSEGV).',
  ],
  checks: [
    {
      question: '0x2ABC with 4 KB pages: page and offset?',
      answer: 'page 2, offset 0xABC',
      why: '4 KB is 2^12 = 0x1000, so the last 3 hex digits (0xABC) are the offset and 2 is the virtual page number.',
    },
    {
      question: 'What does the TLB cache?',
      answer: 'recent address translations',
      why: 'Caching recent Virtual-Page-to-Physical-Frame mappings avoids walking the page table in RAM on every memory access.',
    },
  ],
};
