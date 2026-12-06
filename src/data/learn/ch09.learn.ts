import { LearnPack } from './types';

export const ch09Learn: LearnPack = {
  chapter: 9,
  hook: 'The brightness of every surface in a 3D game uses a dot product.',
  analogy:
    'Dot = how much two arrows point the same way (flashlight hitting a wall); cross = the twist direction, like a screw (right-hand rule).',
  tinyExample:
    '(1,2,3)·(4,5,6)=4+10+18=32; (1,0,0)×(0,1,0)=(0,0,1).',
  symbols: [
    { symbol: 'a·b (dot)', meaning: 'Multiply matching components and add them up into one number.' },
    { symbol: 'a×b (cross)', meaning: 'Produces a 3D vector that stands perpendicular to both a and b.' },
    { symbol: 'N (normal)', meaning: 'A unit arrow sticking straight out of a 3D surface.' },
    { symbol: 'L (light direction)', meaning: 'A unit arrow pointing from the surface toward the light source.' },
    { symbol: 'cosθ', meaning: 'The alignment factor between two unit vectors (1 = same way, 0 = 90° apart).' },
  ],
  mistakes: [
    'Forgetting that dot gives a single number while cross gives a 3D vector.',
    'Assuming cross product order does not matter (cross is not commutative: a×b = -(b×a)).',
  ],
  checks: [
    {
      question: '(2,0)·(0,5)?',
      answer: '0, perpendicular',
      why: '2×0 + 0×5 = 0; a dot product of 0 means the two vectors meet at a 90° right angle.',
    },
    {
      question: 'Does a·b give a number or a vector?',
      answer: 'a number',
      why: 'The dot product adds the products of components into one scalar number.',
    },
  ],
};
