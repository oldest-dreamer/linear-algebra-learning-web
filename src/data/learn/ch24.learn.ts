import { LearnPack } from './types';

export const ch24Learn: LearnPack = {
  chapter: 24,
  hook: 'Motion smoothness in After Effects comes from derivatives.',
  analogy:
    'Position = odometer, speed = speedometer; derivative = slope of a hill.',
  tinyExample:
    'x=t²: average speed from t=1 to 2 is (4-1)/1 = 3; shrink the gap and it approaches 2 = derivative 2t at t=1.',
  symbols: [
    { symbol: 'Δ (change)', meaning: 'Difference between two values, such as Δx = x2 - x1.' },
    { symbol: 'lim', meaning: 'What value a formula approaches as the step size shrinks closer and closer to 0.' },
    { symbol: 'dx/dt', meaning: 'Instantaneous rate of change of position x with respect to time t (speed).' },
    { symbol: 'f′(x)', meaning: 'The derivative (tangent slope) of function f at input x.' },
  ],
  mistakes: [
    'Confusing average speed over a wide time gap with instantaneous speed at one exact moment.',
    'Panicking about "dividing by zero" in a limit (a limit checks what the ratio approaches as Δt nears 0 without setting Δt = 0).',
  ],
  checks: [
    {
      question: 'x=t²: average speed from t=0 to 2?',
      answer: '2',
      why: '(2² - 0²) / (2 - 0) = 4 / 2 = 2.',
    },
    {
      question: 'Derivative of t² at t=3?',
      answer: '6',
      why: 'The derivative of t² is 2t, and at t=3 that gives 2 × 3 = 6.',
    },
  ],
};
