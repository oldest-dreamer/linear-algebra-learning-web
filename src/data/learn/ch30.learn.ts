import { LearnPack } from './types';

export const ch30Learn: LearnPack = {
  chapter: 30,
  hook: 'AI and graphics are fast because thousands of tiny workers share one instruction.',
  analogy:
    'SIMD = one teacher shouting one order to 8 students at once; a GPU = a stadium of workers; divergence = half of them waiting.',
  tinyExample:
    'Amdahl: 90% parallel on 10 cores → 1/(0.1+0.9/10) ≈ 5.26×, not 10×. One AVX2 instruction adds 8 floats.',
  symbols: [
    { symbol: 'SIMD', meaning: 'Single Instruction, Multiple Data: one CPU instruction operates on 4, 8, or 16 numbers at once.' },
    { symbol: 'SIMT', meaning: 'Single Instruction, Multiple Threads: how GPU threads run lockstep in groups.' },
    { symbol: 'warp', meaning: 'A team of 32 GPU threads that execute the same instruction together.' },
    { symbol: 'Amdahl speedup', meaning: 'Maximum speedup formula: 1 / ((1 - P) + P / N), limited by the serial fraction (1 - P).' },
    { symbol: 'FLOPs', meaning: 'Floating-Point Operations per second (a measure of raw math throughput).' },
  ],
  mistakes: [
    'Assuming 10 cores always gives a 10× speedup (the non-parallel serial part limits total speedup).',
    'Ignoring memory bandwidth when feeding thousands of parallel math lanes.',
  ],
  checks: [
    {
      question: 'How many 32-bit floats fit in one 256-bit AVX2 register?',
      answer: '8',
      why: '256 bits divided by 32 bits per float = 8 floats.',
    },
    {
      question: 'Amdahl with 50% parallel on 2 cores?',
      answer: '1/(0.5+0.25) ≈ 1.33×',
      why: 'Serial part is 0.5 and parallel part on 2 cores takes 0.5/2 = 0.25, giving 1 / 0.75 ≈ 1.33×.',
    },
  ],
};
