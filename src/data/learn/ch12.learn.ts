import { LearnPack } from './types';

export const ch12Learn: LearnPack = {
  chapter: 12,
  hook: 'Memory and the clock are what make a computer "remember" and keep time.',
  analogy:
    'A flip-flop = a camera that photographs its input only at the click of the clock; a register = a row of photo slots; the clock = a metronome.',
  tinyExample:
    'D=1 at the rising edge → Q becomes 1 and stays 1 even if D changes later. fmax = 1/(t_clk-to-q + t_logic + t_setup): 1/(2+5+1 ns) = 125 MHz.',
  symbols: [
    { symbol: 'D (input)', meaning: 'The incoming data bit waiting to be captured.' },
    { symbol: 'Q (output)', meaning: 'The stored bit currently held by the flip-flop.' },
    { symbol: 'CLK (clock)', meaning: 'The heartbeat pulse that tells all flip-flops when to snap a new value.' },
    { symbol: 'setup time', meaning: 'How long D must sit still before the clock edge arrives.' },
    { symbol: 'hold time', meaning: 'How long D must stay still right after the clock edge.' },
    { symbol: 'fmax', meaning: 'The fastest safe clock speed, equal to 1 divided by the longest path delay.' },
  ],
  mistakes: [
    'Mixing up level-triggered latches (open the whole time the clock is high) and edge-triggered flip-flops (capture only at the instant the clock rises).',
    'Ignoring setup time when calculating the maximum clock frequency.',
  ],
  checks: [
    {
      question: 'Total delay 8 ns → max clock?',
      answer: '125 MHz',
      why: '1 / (8 ns) = 1 / (8 × 10^-9 s) = 125,000,000 Hz = 125 MHz.',
    },
    {
      question: 'When does an edge-triggered flip-flop copy D to Q?',
      answer: 'only at the clock edge',
      why: 'Between clock edges, Q ignores changes on D and holds its stored snapshot.',
    },
  ],
};
