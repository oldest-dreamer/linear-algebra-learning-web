import { LearnPack } from './types';

export const ch22Learn: LearnPack = {
  chapter: 22,
  hook: 'Eigenvectors power Google PageRank, vibrations and PCA.',
  analogy:
    'On a stretching rubber sheet, some special directions only stretch and never turn; change of basis = translating between two languages.',
  tinyExample:
    'A=[[2,0],[0,3]]: A(1,0)=2·(1,0), so eigenvalue 2 for (1,0), and 3 for (0,1).',
  symbols: [
    { symbol: 'Av = λv', meaning: 'Matrix A acting on eigenvector v only scales it by number λ without rotating its line.' },
    { symbol: 'λ (eigenvalue)', meaning: 'The stretch or flip factor along that eigenvector’s line.' },
    { symbol: 'v (eigenvector)', meaning: 'A non-zero vector whose direction stays on the same line after applying A.' },
    { symbol: 'P⁻¹AP', meaning: 'Change of basis: convert to the eigenvector language P, apply A, and convert back.' },
  ],
  mistakes: [
    'Allowing the zero vector (0,0) as an eigenvector (eigenvectors must be non-zero).',
    'Assuming real eigenvalues always exist (pure 2D rotations have no real eigenvectors because every arrow turns).',
  ],
  checks: [
    {
      question: 'Eigenvalues of [[3,0],[0,5]]?',
      answer: '3 and 5',
      why: 'A diagonal matrix scales the x-axis by 3 and the y-axis by 5, so its diagonal entries are the eigenvalues.',
    },
    {
      question: "What does Av=λv say about v's direction?",
      answer: 'it stays on the same line',
      why: 'Multiplying v by a scalar λ stretches, shrinks, or flips v along its original line without turning it off that line.',
    },
  ],
};
