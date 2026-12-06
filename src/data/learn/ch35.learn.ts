import { LearnPack } from './types';

export const ch35Learn: LearnPack = {
  chapter: 35,
  hook: 'Music apps, noise cancelling and image filters all run the FFT.',
  analogy:
    'Sampling = photographing a spinning wheel (it can look backwards = aliasing); DFT = asking "how much of each pure note is in this sound?"; FFT = the clever shortcut.',
  tinyExample:
    'fs=1000 Hz → max clean frequency 500 Hz; a 700 Hz tone aliases to 300 Hz. N=64: N²=4096 steps vs N·log2N=384.',
  symbols: [
    { symbol: 'fs', meaning: 'Sample rate: how many snapshots per second are recorded.' },
    { symbol: 'Nyquist fs/2', meaning: 'The highest frequency that can be captured without aliasing, equal to half the sample rate.' },
    { symbol: 'X[k]', meaning: 'The DFT frequency bin measuring the strength and phase of frequency k.' },
    { symbol: 'N', meaning: 'Total number of time samples in the analysis window.' },
    { symbol: 'window', meaning: 'A smooth fade-in/fade-out curve (like Hann) applied before the FFT to reduce edge leakage.' },
    { symbol: 'aliasing', meaning: 'When a frequency above fs/2 folds back and impersonates a lower fake frequency.' },
  ],
  mistakes: [
    'Sampling below 2× the highest signal frequency, which causes irreversible aliasing.',
    'Forgetting that a hard rectangular cut leaks energy across neighboring frequency bins.',
  ],
  checks: [
    {
      question: 'fs=8000 Hz → highest clean frequency?',
      answer: '4000 Hz',
      why: 'The Nyquist limit is half the sample rate: 8000 / 2 = 4000 Hz.',
    },
    {
      question: 'N=8: N² vs N·log2N?',
      answer: '64 vs 24',
      why: '8² = 64 operations for direct DFT, whereas 8 × log2(8) = 8 × 3 = 24 operations for FFT.',
    },
  ],
};
