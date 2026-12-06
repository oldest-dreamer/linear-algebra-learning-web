import { LearnPack } from './types';

export const ch28Learn: LearnPack = {
  chapter: 28,
  hook: 'Pipelining is why a 3 GHz CPU feels so much faster.',
  analogy:
    'Laundry: wash, dry and fold overlap for different loads; hazards = waiting for the dryer; a branch predictor = guessing which way the road turns.',
  tinyExample:
    '5 instructions in a 5-stage pipeline: 5+4 = 9 cycles instead of 25.',
  symbols: [
    { symbol: 'IF ID EX MEM WB', meaning: 'The 5 pipeline stages: Instruction Fetch, Decode, Execute, Memory, Write-Back.' },
    { symbol: 'stall / bubble', meaning: 'A 1-cycle pause inserted into the pipeline while waiting for data.' },
    { symbol: 'forwarding', meaning: 'Shortcut wire that sends an ALU result straight to the next instruction without waiting for Write-Back.' },
    { symbol: 'hazard', meaning: 'A situation where the next instruction cannot safely run in the very next cycle.' },
  ],
  mistakes: [
    'Thinking pipelining makes one single instruction finish in less time (it raises total throughput, not single-instruction latency).',
    'Forgetting that a load-use hazard still needs 1 bubble even when forwarding wires are installed.',
  ],
  checks: [
    {
      question: '10 instructions, 5 stages → cycles?',
      answer: '14',
      why: 'It takes 5 cycles for the first instruction to finish, plus 9 more cycles for the remaining 9 instructions (10 + 5 - 1 = 14).',
    },
    {
      question: 'How many bubbles for a load-use hazard with forwarding?',
      answer: '1',
      why: 'Memory data only becomes ready at the end of MEM, one cycle after the next instruction needs it in EX.',
    },
  ],
};
