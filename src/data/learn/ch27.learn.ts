import { LearnPack } from './types';

export const ch27Learn: LearnPack = {
  chapter: 27,
  hook: 'Light falloff, glass and blur in games and film follow these rules.',
  analogy:
    "A flashlight beam spreads wider the farther it goes; Snell's law = a car turning when it drives from road onto sand; a lens focuses like a magnifier.",
  tinyExample:
    'distance 1→2 means brightness ¼; Snell: 1·sin30° = 1.5·sinθ2 → sinθ2 = 0.333 → θ2 ≈ 19.5°.',
  symbols: [
    { symbol: 'n (refractive index)', meaning: 'How much a material slows down light (air ≈ 1.0, glass ≈ 1.5).' },
    { symbol: 'θ (angle)', meaning: 'Angle of the light ray measured from the perpendicular normal line.' },
    { symbol: 'I ∝ 1/d²', meaning: 'Inverse-square law: light intensity drops with the square of distance d.' },
    { symbol: 'f (focal length)', meaning: 'Distance from the lens where parallel light rays meet at a sharp focus.' },
  ],
  mistakes: [
    'Using distance d instead of d² when calculating how brightness drops.',
    'Measuring ray angles from the flat surface instead of from the perpendicular normal.',
  ],
  checks: [
    {
      question: 'Distance triples → brightness?',
      answer: '1/9',
      why: 'By the inverse-square law 1/d², tripling distance gives 1/(3²) = 1/9.',
    },
    {
      question: 'Light from air into glass bends toward or away from the normal?',
      answer: 'toward',
      why: 'Glass has a higher refractive index than air, which slows the wave and bends the ray closer to the normal.',
    },
  ],
};
