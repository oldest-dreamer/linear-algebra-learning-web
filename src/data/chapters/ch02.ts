import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch02Content: ChapterContent = {
  meta: getChapterMeta(2)!,
  overview:
    'In Chapter 1, you saw how CPUs represent numbers as high and low voltage levels (`1` and `0`). How do we wire transistors together so those raw bits can make decisions, evaluate `if` statements, add Two’s Complement registers, and blend alpha mattes in After Effects and DaVinci Resolve? The mathematical bridge between silicon physics and computer science is Boolean Algebra (named after George Boole and connected to switching circuits by Claude Shannon’s famous 1937 MIT thesis). In this chapter, you will master propositional logic, vacuous implication, the complete suite of Boolean algebraic laws, Canonical Sum-of-Products (SOP) synthesis, and why a single `NAND` gate is functionally complete enough to build an entire x86-64 processor.',
  learningObjectives: [
    'Evaluate compound propositions built from negation ($\\neg$), conjunction ($\\land$), disjunction ($\\lor$), exclusive-OR ($\\oplus$), implication ($\\to$), and biconditional ($\\leftrightarrow$), and explain why $P \\to Q$ is vacuously true when $P$ is false.',
    'Classify any logical formula as a Tautology (always 1), Contradiction (always 0), or Contingency, and verify logical equivalence ($F \\equiv G$) via both truth tables and algebraic laws.',
    'Apply Identity, Null/Domination, Idempotent, Complement, Distributive, Absorption, and De Morgan’s Laws to minimize multi-gate hardware circuits.',
    'Extract the Canonical Sum-of-Products (minterm SOP) expression from any truth table and construct `NOT`, `AND`, `OR`, and `XOR` using solely universal `NAND` gates.',
  ],
  sections: [
    {
      id: 'ch02-sec1',
      title: '01. Propositions, Connectives & The Vacuous Truth of Implication ($P \\to Q$)',
      summary:
        'Precision definitions of the 6 core logical operators, tautologies, contradictions, and why a false hypothesis makes an implication true.',
      paragraphs: [
        'A **proposition** is a declarative statement that is unambiguously either **True (`1`)** or **False (`0`)**, never both and never neither. Statements like "$2^8 = 256$" or "Register AL equals `0x00`" are propositions; commands or questions are not. Given $n$ independent propositional variables ($P, Q, R, \\dots$), there are exactly **$2^n$ rows** in their joint truth table.',
        'The six fundamental connectives transform propositions into compound formulas: **Negation** ($\\neg P$, logical `NOT`) flips `0` $\\leftrightarrow$ `1`; **Conjunction** ($P \\land Q$, logical `AND`) is `1` if and only if both inputs are `1`; **Inclusive Disjunction** ($P \\lor Q$, logical `OR`) is `1` whenever at least one input is `1`; **Exclusive-OR** ($P \\oplus Q$, `XOR`) is `1` when inputs differ ($P \\neq Q$); and **Biconditional** ($P \\leftrightarrow Q$, "if and only if") is `1` when both inputs share the exact same truth value ($P = Q$).',
        'The connective that trips up the most CSE students is **Implication** ($P \\to Q$, read "if $P$, then $Q$"). Think of $P \\to Q$ as a **hardware contract or software assertion**: "If the overheat sensor $P$ triggers (`1`), then the emergency fan $Q$ turns on (`1`)." When is the contract **violated (False = `0`)**? ONLY in the single case where $P = 1$ (overheat occurred) and $Q = 0$ (fan stayed off)! If $P = 0$ (the CPU never overheated), the contract was **never broken** regardless of whether the fan $Q$ is spinning (`1`) or idle (`0`). Hence, whenever the hypothesis $P$ is False (`0`), $P \\to Q$ is **vacuously True (`1`)**, establishing the foundational identity $(P \\to Q) \\equiv (\\neg P \\lor Q)$.',
        'A compound proposition is a **Tautology** if its truth-table column is `1` on every single row (e.g., $P \\lor \\neg P \\equiv 1$), a **Contradiction** if its column is `0` on every row (e.g., $P \\land \\neg P \\equiv 0$), and a **Contingency** if it is `1` on some rows and `0` on others (satisfiable, not always true).',
      ],
      keyFormulas: [
        {
          label: 'Implication Disjunction & Contrapositive Equivalences',
          latex: '(P \\to Q) \\equiv (\\neg P \\lor Q) \\equiv (\\neg Q \\to \\neg P), \\qquad \\neg(P \\to Q) \\equiv (P \\land \\neg Q)',
          explanation:
            'Notice how negating an implication does NOT produce another implication: the negation of "If P then Q" is "P happened AND Q failed to happen" (P ∧ ¬Q).',
        },
        {
          label: 'Exclusive-OR (XOR) & Biconditional (XNOR) Duality',
          latex: 'P \\oplus Q \\equiv (P \\land \\neg Q) \\lor (\\neg P \\land Q) \\equiv \\neg(P \\leftrightarrow Q)',
          explanation:
            'XOR outputs 1 when inputs differ; Biconditional (XNOR) outputs 1 when inputs match.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects & DaVinci Resolve Alpha Matte Set Logic',
        headline: 'Every Track Matte & Power Window Mask Operation Is a Boolean Connective',
        body: 'In Adobe After Effects (Set Matte / Mask Modes) and DaVinci Resolve (Node Key Mixer), combining two binary stencil masks A and B uses exact Boolean logic per pixel: **Add** mode computes Disjunction ($A \\lor B$), **Intersect** mode computes Conjunction ($A \\land B$), **Difference** mode computes Exclusive-OR ($A \\oplus B$), and **Subtract** computes ($A \\land \\neg B$).',
      },
      interactivePrompt:
        'Select "Implication Disjunction Law: (A → B) ≡ (¬A ∨ B)" in the Boolean Lab above and inspect rows #0 (A=0, B=0) and #1 (A=0, B=1) where A → B evaluates to 1.',
    },
    {
      id: 'ch02-sec2',
      title: '02. The Laws of Boolean Algebra & Circuit Minimization',
      summary:
        'Mastering De Morgan’s Laws, Distributive factoring, and Absorption to strip redundant logic gates from silicon.',
      paragraphs: [
        'While a truth table proves equivalence by brute force in $O(2^n)$ time, a 64-bit ALU circuit has $2^{64} \\approx 1.84 \\times 10^{19}$ input combinations—far too many to tabulate. Instead, hardware compilers (like Verilog/VHDL synthesis engines) use the **algebraic laws of Boolean Algebra** to transform complex expressions into minimal gate networks.',
        'Unlike ordinary real-number algebra, Boolean Algebra obeys **two Distributive Laws** (not only does $\\land$ distribute over $\\lor$, $A \\land (B \\lor C) \\equiv (A \\land B) \\lor (A \\land C)$, but $\\lor$ also distributes over $\\land$: $A \\lor (B \\land C) \\equiv (A \\lor B) \\land (A \\lor C)$!), **Idempotence** ($A \\lor A \\equiv A$ and $A \\land A \\equiv A$), and **Absorption** ($A \\lor (A \\land B) \\equiv A$ and $A \\land (A \\lor B) \\equiv A$).',
        'Most famous of all are **De Morgan’s Laws**: negating a conjunction turns it into a disjunction of negations, $\\neg(A \\land B) \\equiv \\neg A \\lor \\neg B$, and negating a disjunction turns it into a conjunction of negations, $\\neg(A \\lor B) \\equiv \\neg A \\land \\neg B$. Remember the golden rule of De Morgan: **"Break the overbar, change the sign ($\\land \\leftrightarrow \\lor$)."** Forgetting to flip $\\land$ to $\\lor$ is the #1 bug in both software `while`/`if` condition refactoring and digital logic exams.',
      ],
      keyFormulas: [
        {
          label: 'Core Boolean Algebraic Identities (Dual Pairs)',
          latex: '\\begin{aligned} \\text{Identity:} & \\quad A \\lor 0 \\equiv A, & A \\land 1 &\\equiv A \\\\ \\text{Domination (Null):} & \\quad A \\lor 1 \\equiv 1, & A \\land 0 &\\equiv 0 \\\\ \\text{Idempotent & Complement:} & \\quad A \\lor A \\equiv A,\\; A \\lor \\neg A \\equiv 1, & A \\land A &\\equiv A,\\; A \\land \\neg A \\equiv 0 \\\\ \\text{Absorption:} & \\quad A \\lor (A \\land B) \\equiv A, & A \\land (A \\lor B) &\\equiv A \\\\ \\text{De Morgan’s Laws:} & \\quad \\neg(A \\land B) \\equiv \\neg A \\lor \\neg B, & \\neg(A \\lor B) &\\equiv \\neg A \\land \\neg B \\end{aligned}',
          explanation:
            'Every Boolean identity comes in a dual pair obtained by swapping ∨ ↔ ∧ and 0 ↔ 1.',
        },
      ],
      realWorldCallout: {
        domain: 'CPU Die Area, Thermal Power (TDP) & Propagation Delay',
        headline: 'Why Removing 4 Redundant Logic Gates Saves Millions of Transistors Across 64-Bit Lanes',
        body: 'In CMOS silicon, a 2-input gate requires 4 to 6 MOSFET transistors and introduces a propagation delay of ~15 picoseconds. If an unoptimized Boolean formula for a 1-bit pixel or ALU lane uses 6 gates instead of 1 (such as `(A & B & C) | (A & ~B & C)` instead of `A & C`), replicating that across a 512-bit AVX-512 vector unit wastes over 12,000 transistors and slows down the processor’s maximum clock frequency!',
      },
      interactivePrompt:
        'Click "Counterexample Trap: ¬(A ∧ B) vs. ¬A ∧ ¬B" in the lab above and toggle the Hint Overlay to see the two red counterexample rows where forgetting to flip ∧ to ∨ fails.',
    },
    {
      id: 'ch02-sec3',
      title: '03. Functional Completeness: Building an Entire CPU from NAND Gates Alone',
      summary:
        'Why CMOS engineers love NAND (A ↑ B = ¬(A ∧ B)) and how to synthesize NOT, AND, OR, and XOR from pure NANDs.',
      paragraphs: [
        'A set of logical operators is called **functionally complete** if *every* possible truth table can be expressed using only operators from that set. We know $\\{\\neg, \\land, \\lor\\}$ is functionally complete, and by De Morgan’s Laws we can eliminate either $\\lor$ or $\\land$. Amazingly, the single operator **`NAND`** ($A \\uparrow B \\equiv \\neg(A \\land B)$) is **functionally complete all by itself** (as is `NOR`, $A \\downarrow B \\equiv \\neg(A \\lor B)$)!',
        'Why is `NAND` the undisputed king of physical chip fabrication (including SSD NAND Flash memory and CMOS standard cells)? In CMOS technology, a `NAND` gate requires only **4 transistors** (two fast nMOS in series and two pMOS in parallel), whereas an `AND` gate actually requires **6 transistors** (a 4-transistor `NAND` followed by a 2-transistor `NOT` inverter)!',
        'Here is how `NAND` synthesizes every basic gate: (1) **`NOT(A)`**: tie both inputs of a `NAND` together, since $A \\uparrow A = \\neg(A \\land A) \\equiv \\neg A$ (1 NAND gate). (2) **`AND(A, B)`**: invert the output of a `NAND`, $(A \\uparrow B) \\uparrow (A \\uparrow B) \\equiv \\neg\\neg(A \\land B) \\equiv A \\land B$ (2 NAND gates). (3) **`OR(A, B)`**: by De Morgan’s Law, $A \\lor B \\equiv \\neg(\\neg A \\land \\neg B) = (A \\uparrow A) \\uparrow (B \\uparrow B)$ (3 NAND gates). (4) **`XOR(A, B)`**: can be synthesized using just **4 NAND gates**!',
      ],
      keyFormulas: [
        {
          label: 'Universal NAND Gate Synthesis Equations',
          latex: '\\begin{aligned} \\neg A &\\equiv A \\uparrow A \\\\ A \\land B &\\equiv (A \\uparrow B) \\uparrow (A \\uparrow B) \\\\ A \\lor B &\\equiv (A \\uparrow A) \\uparrow (B \\uparrow B) \\end{aligned}',
          explanation:
            'Because NOT, AND, and OR can all be built from ↑ (NAND), any digital circuit—from a half-adder to an entire GPU—can be fabricated out of identical 2-input NAND cells.',
        },
      ],
      realWorldCallout: {
        domain: 'ASIC Standard Cell Libraries & NAND Flash Storage',
        headline: 'Why NAND Is Faster and Smaller Than AND in Real Silicon',
        body: 'Because CMOS logic naturally inverts voltage (pulling the output up to VDD when inputs are low, and down to Ground when inputs are high), `NAND` and `NOR` are the native hardware primitives. Every `AND` gate inside your CPU is physically a `NAND` gate with an inverter bolted onto its output!',
      },
    },
    {
      id: 'ch02-sec4',
      title: '04. Canonical Sum-of-Products (SOP) & Karnaugh Adjacency Intuition',
      summary:
        'Translating any truth table into an exact algebraic formula via minterms and eliminating variable pairs.',
      paragraphs: [
        'Suppose a hardware spec gives you an arbitrary truth table—say, an alarm that triggers (`F = 1`) on specific combinations of inputs $A, B, C$. How do you systematically turn ANY truth table into a valid Boolean formula? The algorithm is **Canonical Sum-of-Products (SOP)**, also called **Disjunctive Normal Form (DNF)**.',
        'Step 1: Look ONLY at the rows in the truth table where the output is **`1`**. Step 2: For each such row, write a **minterm**—an `AND` product of all input variables where a variable is written normally ($X$) if its input in that row is `1`, and negated ($\\neg X$) if its input in that row is `0`. This guarantees that the minterm evaluates to `1` on that exact row and `0` on every other row! Step 3: Join all those minterms together with `OR` ($\\lor$).',
        'Once you have the Canonical SOP expression, how do you simplify it (the exact algebraic principle behind **Karnaugh Maps**)? Whenever two minterms differ in **only one variable** (e.g., one has $B$ and the other has $\\neg B$, such as $(A \\land B) \\lor (A \\land \\neg B)$), you factor out the common part and cancel the differing variable via the **Adjacency / Complement rule**: $(X \\land Y) \\lor (X \\land \\neg Y) \\equiv X \\land (Y \\lor \\neg Y) \\equiv X \\land 1 \\equiv X$.',
      ],
      keyFormulas: [
        {
          label: 'Karnaugh Adjacency / Variable Elimination Identity',
          latex: '(X \\land Y) \\lor (X \\land \\neg Y) \\equiv X \\land (Y \\lor \\neg Y) \\equiv X',
          explanation:
            'Whenever an output is 1 whether Y is 0 or 1 (while X remains fixed), the output does not depend on Y at all—so Y is eliminated!',
        },
      ],
      realWorldCallout: {
        domain: 'Half-Adder ALU Synthesis & Shader Branch Elimination',
        headline: 'Synthesizing the 1-Bit Half-Adder from Its Truth Table',
        body: 'To add two 1-bit numbers A and B, a Half-Adder has two outputs: `Sum` (which is 1 on rows `01` and `10`) and `Carry` (which is 1 only on row `11`). Reading the minterms directly off the truth table gives `Sum = (~A & B) | (A & ~B) = A ^ B` (`XOR`) and `Carry = A & B` (`AND`). Stacking 64 of these with carry-in produces a 64-bit CPU adder!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch02-ex1',
      title: 'Algebraic & Truth-Table Proof of De Morgan’s Law and Absorption Reduction',
      sourceStyle: 'MIT 6.042J / Discrete Mathematics Exam Problem',
      problemStatement:
        'Using the laws of Boolean Algebra, simplify the compound proposition $F(A, B) = \\neg(\\neg A \\land B) \\land (A \\lor B)$ step-by-step down to a single literal, naming the exact Boolean law used at each step.',
      givenData: ['Initial expression: F(A, B) = ¬(¬A ∧ B) ∧ (A ∨ B)'],
      steps: [
        {
          stepTitle: 'Step 1: Apply De Morgan’s First Law to ¬(¬A ∧ B)',
          explanation:
            'Break the negation over the conjunction and flip ∧ to ∨:',
          latex: 'F \\equiv (\\neg(\\neg A) \\lor \\neg B) \\land (A \\lor B)',
        },
        {
          stepTitle: 'Step 2: Apply Double Negation Law (¬(¬A) ≡ A)',
          explanation: 'Two negations cancel out:',
          latex: 'F \\equiv (A \\lor \\neg B) \\land (A \\lor B)',
        },
        {
          stepTitle: 'Step 3: Factor Out A via the Second Distributive Law',
          explanation:
            'Recall that ∨ distributes over ∧: (A ∨ X) ∧ (A ∨ Y) ≡ A ∨ (X ∧ Y):',
          latex: 'F \\equiv A \\lor (\\neg B \\land B)',
        },
        {
          stepTitle: 'Step 4: Apply Complement Law and Identity Law',
          explanation:
            'Since (¬B ∧ B) ≡ 0 (Contradiction) and (A ∨ 0) ≡ A (Identity):',
          latex: 'F \\equiv A \\lor 0 \\equiv A',
        },
      ],
      finalAnswer: 'F(A, B) ≡ A (Reduces 5 logic gates down to 0 gates—just wire A directly!)',
      takeaway:
        'The second Distributive Law (A ∨ X) ∧ (A ∨ Y) ≡ A ∨ (X ∧ Y) is a secret weapon in Boolean minimization.',
    },
    {
      id: 'ch02-ex2',
      title: 'Simplifying an Implication Chain & Proving Tautology',
      sourceStyle: 'MIT 6.042J Propositional Logic Proof',
      problemStatement:
        'Prove algebraically (without writing a truth table) that Modus Ponens, $((P \\land (P \\to Q)) \\to Q)$, is a **Tautology** (always equal to `1`).',
      givenData: ['Formula: ((P ∧ (P → Q)) → Q)'],
      steps: [
        {
          stepTitle: 'Step 1: Replace Both Implications Using (X → Y) ≡ (¬X ∨ Y)',
          explanation:
            'First rewrite inner (P → Q) as (¬P ∨ Q), then rewrite outer implication:',
          latex: '(P \\land (\\neg P \\lor Q)) \\to Q \\equiv \\neg(P \\land (\\neg P \\lor Q)) \\lor Q',
        },
        {
          stepTitle: 'Step 2: Distribute P Inside the Inner Parentheses',
          explanation:
            'Expand P ∧ (¬P ∨ Q) into (P ∧ ¬P) ∨ (P ∧ Q), which simplifies via Complement Law (P ∧ ¬P ≡ 0) to (P ∧ Q):',
          latex: '\\equiv \\neg(0 \\lor (P \\land Q)) \\lor Q \\equiv \\neg(P \\land Q) \\lor Q',
        },
        {
          stepTitle: 'Step 3: Apply De Morgan’s Law to ¬(P ∧ Q)',
          explanation: 'Break the negation and flip ∧ to ∨:',
          latex: '\\equiv (\\neg P \\lor \\neg Q) \\lor Q',
        },
        {
          stepTitle: 'Step 4: Regroup by Associative Law & Apply Complement + Domination Laws',
          explanation:
            'Since (¬Q ∨ Q) ≡ 1 and (¬P ∨ 1) ≡ 1:',
          latex: '\\equiv \\neg P \\lor (\\neg Q \\lor Q) \\equiv \\neg P \\lor 1 \\equiv 1 \\quad (\\text{Tautology!})',
        },
      ],
      finalAnswer: '((P ∧ (P → Q)) → Q) ≡ 1 (Verified Tautology)',
      takeaway:
        'Every valid rule of logical inference corresponds to an implication that simplifies algebraically to 1 (Tautology).',
    },
    {
      id: 'ch02-ex3',
      title: 'Synthesizing Exclusive-OR (A ⊕ B) Using Only 4 NAND Gates',
      sourceStyle: 'MIT 6.004 Digital Logic Synthesis',
      problemStatement:
        'An ASIC engineer has a spare quad-`NAND` chip (containing exactly 4 two-input `NAND` gates). Show how to wire those 4 `NAND` gates to compute $A \\oplus B$, and prove algebraically that the output equals $(A \\land \\neg B) \\lor (\\neg A \\land B)$.',
      givenData: ['Available hardware: 4 two-input NAND gates (X ↑ Y = ¬(X ∧ Y))'],
      steps: [
        {
          stepTitle: 'Step 1: Compute Gate 1 as Shared NAND of A and B',
          explanation: 'Let wire N₁ be the output of the first NAND gate:',
          latex: 'N_1 = A \\uparrow B = \\neg(A \\land B) \\equiv \\neg A \\lor \\neg B',
        },
        {
          stepTitle: 'Step 2: Feed A and N₁ into Gate 2, and B and N₁ into Gate 3',
          explanation: 'Compute N₂ and N₃ using two more NAND gates:',
          latex: 'N_2 = A \\uparrow N_1 = \\neg(A \\land (\\neg A \\lor \\neg B)) \\equiv \\neg(A \\land \\neg B)',
        },
        {
          stepTitle: 'Step 3: Simplify N₃ By Symmetry',
          explanation: 'Similarly, Gate 3 combines B and N₁:',
          latex: 'N_3 = B \\uparrow N_1 = \\neg(B \\land (\\neg A \\lor \\neg B)) \\equiv \\neg(\\neg A \\land B)',
        },
        {
          stepTitle: 'Step 4: Feed N₂ and N₃ into Gate 4 and Apply De Morgan’s Law',
          explanation:
            'Gate 4 computes N₂ ↑ N₃ = ¬(N₂ ∧ N₃) ≡ ¬N₂ ∨ ¬N₃. Double negations cancel!',
          latex: 'Y = N_2 \\uparrow N_3 = \\neg(\\neg(A \\land \\neg B) \\land \\neg(\\neg A \\land B)) \\equiv (A \\land \\neg B) \\lor (\\neg A \\land B) = A \\oplus B',
        },
      ],
      finalAnswer: 'N₁ = A ↑ B; N₂ = A ↑ N₁; N₃ = B ↑ N₁; Output = N₂ ↑ N₃ ≡ A ⊕ B (4 NAND gates total)',
      takeaway:
        'Sharing the intermediate signal N₁ = ¬(A ∧ B) across both branches saves a 5th gate, making the 4-NAND XOR circuit an iconic hardware design.',
    },
    {
      id: 'ch02-ex4',
      title: '3-Variable Canonical SOP Extraction & Circuit Minimization',
      sourceStyle: 'University CSE Digital Design Exam',
      problemStatement:
        'A 3-sensor safety circuit $F(A, B, C)$ outputs `1` if and only if $(A, B, C)$ equals $(0, 1, 1)$, $(1, 0, 1)$, or $(1, 1, 1)$. (a) Write the Canonical Sum-of-Products (SOP) expression. (b) Minimize $F$ algebraically down to just 2 gates.',
      givenData: ['Active minterm rows: m₃ = (0,1,1), m₅ = (1,0,1), m₇ = (1,1,1)'],
      steps: [
        {
          stepTitle: 'Step 1: Write the Canonical SOP Minterm Expansion',
          explanation:
            'Form an AND term for each 1-output row (negating 0-inputs) and OR them together:',
          latex: 'F(A,B,C) = (\\neg A \\land B \\land C) \\lor (A \\land \\neg B \\land C) \\lor (A \\land B \\land C)',
        },
        {
          stepTitle: 'Step 2: Duplicate Minterm m₇ by Idempotence (X ≡ X ∨ X)',
          explanation:
            'Because (A ∧ B ∧ C) is adjacent to both m₃ and m₅, we can pair it with both!',
          latex: 'F \\equiv [(\\neg A \\land B \\land C) \\lor (A \\land B \\land C)] \\lor [(A \\land \\neg B \\land C) \\lor (A \\land B \\land C)]',
        },
        {
          stepTitle: 'Step 3: Apply Karnaugh Adjacency (Factor & Cancel Complement Pairs)',
          explanation:
            'In the first bracket, (¬A ∨ A) = 1 leaves (B ∧ C). In the second bracket, (¬B ∨ B) = 1 leaves (A ∧ C):',
          latex: 'F \\equiv (B \\land C) \\lor (A \\land C)',
        },
        {
          stepTitle: 'Step 4: Factor Out C for the 2-Gate Minimal Circuit',
          explanation: 'By the Distributive Law, factor out C:',
          latex: 'F \\equiv (A \\lor B) \\land C',
        },
      ],
      finalAnswer: 'Canonical SOP: (¬A∧B∧C) ∨ (A∧¬B∧C) ∨ (A∧B∧C) | Minimal Circuit: (A ∨ B) ∧ C (2 gates)',
      takeaway:
        'By Idempotence (m₇ ∨ m₇ ≡ m₇), a single 1-cell in a truth table or Karnaugh map can be shared across multiple overlapping groups to achieve maximum gate reduction.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Universal NAND Engine, Truth-Table & Canonical SOP Verifier',
      filename: 'boolean_nand_sop.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 -Wall boolean_nand_sop.cpp',
      code: `#include <iostream>
#include <vector>
#include <string>
#include <functional>

// 1. The single universal primitive: 2-input NAND gate
constexpr bool nand_gate(bool a, bool b) noexcept {
    return !(a && b);
}

// 2. Synthesizing NOT, AND, OR, and 4-gate XOR strictly from nand_gate()
constexpr bool nand_not(bool a) noexcept {
    return nand_gate(a, a);
}

constexpr bool nand_and(bool a, bool b) noexcept {
    bool n = nand_gate(a, b);
    return nand_gate(n, n);
}

constexpr bool nand_or(bool a, bool b) noexcept {
    return nand_gate(nand_gate(a, a), nand_gate(b, b));
}

constexpr bool nand_xor(bool a, bool b) noexcept {
    bool n1 = nand_gate(a, b);
    bool n2 = nand_gate(a, n1);
    bool n3 = nand_gate(b, n1);
    return nand_gate(n2, n3);
}

// 3. Automated 3-Variable Truth Table, Equivalence & Canonical SOP Extractor
void verify_3var_equivalence(
    const std::string& label,
    std::function<bool(bool, bool, bool)> expr_f,
    std::function<bool(bool, bool, bool)> expr_g
) {
    bool all_match = true;
    std::vector<std::string> minterms;

    std::cout << "=== " << label << " ===\\n";
    std::cout << "A B C | F | G | Match\\n";
    std::cout << "------+---+---+------\\n";

    for (int i = 0; i < 8; ++i) {
        bool a = (i >> 2) & 1;
        bool b = (i >> 1) & 1;
        bool c =  i       & 1;

        bool f = expr_f(a, b, c);
        bool g = expr_g(a, b, c);
        bool match = (f == g);
        if (!match) all_match = false;

        if (f) {
            std::string term = "(";
            term += (a ? "A" : "~A");
            term += " & ";
            term += (b ? "B" : "~B");
            term += " & ";
            term += (c ? "C" : "~C");
            term += ")";
            minterms.push_back(term);
        }

        std::cout << a << " " << b << " " << c << " | "
                  << f << " | " << g << " | " << (match ? "OK" : "DIFF") << "\\n";
    }

    std::cout << "Equivalent: " << (all_match ? "YES (F === G)" : "NO") << "\\n";
    std::cout << "Canonical SOP: ";
    for (size_t i = 0; i < minterms.size(); ++i) {
        std::cout << minterms[i] << (i + 1 < minterms.size() ? " | " : "");
    }
    std::cout << "\\n\\n";
}

int main() {
    // Verify 4-NAND XOR matches native (a != b)
    for (int i = 0; i < 4; ++i) {
        bool a = (i >> 1) & 1, b = i & 1;
        if (nand_xor(a, b) != (a != b)) return 1;
    }

    // Verify 6-gate SOP reduces to 2-gate (A | B) & C
    verify_3var_equivalence(
        "Safety Circuit Minimization",
        [](bool a, bool b, bool c) { return (!a && b && c) || (a && !b && c) || (a && b && c); },
        [](bool a, bool b, bool c) { return (a || b) && c; }
    );
    return 0;
}`,
      annotations: [
        {
          lines: '7-30',
          title: 'Zero-Operator Universal NAND Library',
          explanation:
            'Notice that `nand_not`, `nand_and`, `nand_or`, and `nand_xor` never touch `!`, `&&`, or `||`—they call only `nand_gate()`, proving functional completeness in executable C++20.',
        },
        {
          lines: '44-47',
          title: 'Exhaustive Binary Enumeration via Bit Shifts',
          explanation:
            'Iterating `i` from `0` to `(1 << n) - 1` and extracting bit positions `(i >> k) & 1` visits all 2^n truth-table rows in canonical binary order.',
        },
        {
          lines: '54-63',
          title: 'Automated Minterm String Synthesis',
          explanation:
            'Whenever `f == true`, the loop emits `X` for 1-inputs and `~X` for 0-inputs, building the exact Canonical Sum-of-Products expression.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python Truth-Table, Tautology Classifier & NAND Synthesizer',
      filename: 'boolean_nand_sop.py',
      compilerNotes: 'Run with: python3 boolean_nand_sop.py',
      code: `from itertools import product
from typing import Callable, List

def nand_gate(a: bool, b: bool) -> bool:
    return not (a and b)

def nand_not(a: bool) -> bool:
    return nand_gate(a, a)

def nand_and(a: bool, b: bool) -> bool:
    n = nand_gate(a, b)
    return nand_gate(n, n)

def nand_or(a: bool, b: bool) -> bool:
    return nand_gate(nand_gate(a, a), nand_gate(b, b))

def nand_xor(a: bool, b: bool) -> bool:
    n1 = nand_gate(a, b)
    return nand_gate(nand_gate(a, n1), nand_gate(b, n1))

def analyze_boolean_formula(var_names: List[str], fn: Callable[..., bool]) -> dict:
    """Evaluates all 2^n truth-table rows, classifies the formula, and extracts Canonical SOP."""
    n = len(var_names)
    rows = []
    minterms = []

    for bits in product([False, True], repeat=n):
        out = bool(fn(*bits))
        rows.append((bits, out))
        if out:
            literals = [
                name if val else f"¬{name}"
                for name, val in zip(var_names, bits)
            ]
            minterms.append("(" + " ∧ ".join(literals) + ")")

    true_count = sum(1 for _, out in rows if out)
    if true_count == len(rows):
        classification = "TAUTOLOGY (Always 1)"
    elif true_count == 0:
        classification = "CONTRADICTION (Always 0)"
    else:
        classification = f"CONTINGENCY ({true_count}/{len(rows)} rows True)"

    sop = " ∨ ".join(minterms) if minterms else "0"
    return {
        "classification": classification,
        "canonical_sop": sop,
        "truth_vector": [int(out) for _, out in rows],
    }

if __name__ == "__main__":
    # 1. Test Modus Ponens Tautology: ((P and (P -> Q)) -> Q)
    implication = lambda x, y: (not x) or y
    modus_ponens = analyze_boolean_formula(
        ["P", "Q"],
        lambda p, q: implication(p and implication(p, q), q)
    )
    print("Modus Ponens:", modus_ponens)

    # 2. Test 4-NAND XOR
    xor_info = analyze_boolean_formula(["A", "B"], nand_xor)
    print("4-NAND XOR:", xor_info)`,
      annotations: [
        {
          lines: '27-35',
          title: 'Cartesian Product Enumeration via itertools.product',
          explanation:
            '`itertools.product([False, True], repeat=n)` cleanly generates all 2^n Boolean input tuples for arbitrary variable counts `n`.',
        },
        {
          lines: '37-43',
          title: 'Tautology vs. Contradiction vs. Contingency Classifier',
          explanation:
            'Counts the number of 1s in the truth vector: `2^n` ones is a Tautology, `0` ones is a Contradiction, and anything in between is a satisfiable Contingency.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch02-q1',
      number: 1,
      title: 'The Vacuous Truth Trap of Implication (P → Q)',
      category: 'MIT 6.042J · Propositional Logic',
      prompt:
        'Suppose proposition $P$ is **False (`0`)** and proposition $Q$ is **False (`0`)**. What is the truth value of the compound proposition $(P \\to Q) \\land (\\neg P \\to Q)$? Answer `1` (True) or `0` (False).',
      placeholder: 'e.g. 0 or 1',
      expectedKeywords: ['0', 'false'],
      acceptedAnswers: ['0', 'false', 'f'],
      hint1: {
        title: 'Evaluate Each Implication Separately',
        nudge:
          'First evaluate (P → Q) when P=0, Q=0: since the hypothesis P is False, (0 → 0) is vacuously True (1)! Now carefully evaluate the second clause (¬P → Q) when P=0 (so ¬P = 1) and Q=0.',
      },
      hint2: {
        title: 'Substitute P = 0 and Q = 0 into Both Clauses',
        skeleton: 'Recall that (1 → 0) is the ONLY case where an implication is False (0):',
        latex: '(0 \\to 0) \\land (1 \\to 0) = 1 \\land 0 = ?',
      },
      fullSolution: {
        explanation:
          'When P = 0 and Q = 0: the first implication (0 → 0) is vacuously True (1), because the hypothesis is 0. However, in the second implication (¬P → Q), the hypothesis is ¬0 = 1 and the conclusion is Q = 0, so (1 → 0) evaluates to False (0). Finally, 1 ∧ 0 = 0 (False).',
        latex: '(0 \\to 0) \\land (\\neg 0 \\to 0) = 1 \\land (1 \\to 0) = 1 \\land 0 = 0',
        finalValue: '0',
      },
    },
    {
      id: 'ch02-q2',
      number: 2,
      title: 'Negating an Implication Without Falling for the Fallacy',
      category: 'Varsity CSE-1102 · De Morgan & Implication',
      prompt:
        'Using the identity $(P \\to Q) \\equiv (\\neg P \\lor Q)$ and De Morgan’s Law, which simplified expression is logically equivalent to the **negation** of an implication, $\\neg(P \\to Q)$? Write your answer using `AND` / `∧` and `NOT` / `¬` (e.g., `P ∧ ¬Q`).',
      placeholder: 'e.g. P ∧ ¬Q',
      expectedKeywords: ['p', 'q'],
      acceptedAnswers: ['p ∧ ¬q', 'p and not q', 'p & ~q', 'p && !q', 'p ^ ~q'],
      hint1: {
        title: 'When Is a Promise Broken?',
        nudge:
          'The negation of "If it rains (P), I bring an umbrella (Q)" is NOT an implication—it is the single counterexample situation where it DID rain (P is True) AND I did NOT bring an umbrella (Q is False).',
      },
      hint2: {
        title: 'Apply De Morgan’s Law to ¬(¬P ∨ Q)',
        skeleton: 'Distribute ¬ across (¬P ∨ Q) and flip ∨ to ∧:',
        latex: '\\neg(P \\to Q) \\equiv \\neg(\\neg P \\lor Q) \\equiv \\neg(\\neg P) \\land \\neg Q = ?',
      },
      fullSolution: {
        explanation:
          'Replacing (P → Q) with (¬P ∨ Q) and applying De Morgan’s Second Law gives ¬(¬P ∨ Q) ≡ ¬(¬P) ∧ ¬Q ≡ P ∧ ¬Q.',
        latex: '\\neg(P \\to Q) \\equiv P \\land \\neg Q',
        finalValue: 'P ∧ ¬Q',
      },
    },
    {
      id: 'ch02-q3',
      number: 3,
      title: 'Gate Minimization via Absorption & Complement Laws',
      category: 'Digital Logic Design · Gate Reduction',
      prompt:
        'A junior engineer writes the filter condition `F = A ∨ (¬A ∧ B)`. By applying the Second Distributive Law ($X \\lor (Y \\land Z) \\equiv (X \\lor Y) \\land (X \\lor Z)$), what 2-literal expression does `A ∨ (¬A ∧ B)` simplify to?',
      placeholder: 'e.g. A ∨ B',
      expectedKeywords: ['a', 'b'],
      acceptedAnswers: ['a ∨ b', 'a or b', 'a | b', 'a || b', 'a + b'],
      hint1: {
        title: 'Intuitive Truth Check',
        nudge:
          'If A is 1, the whole expression is 1. If A is 0, then ¬A is 1, so (¬A ∧ B) becomes (1 ∧ B) = B. So the expression is 1 whenever A is 1 OR B is 1!',
      },
      hint2: {
        title: 'Distribute ∨ Over ∧',
        skeleton: 'Expand A ∨ (¬A ∧ B) and use (A ∨ ¬A) ≡ 1:',
        latex: 'A \\lor (\\neg A \\land B) \\equiv (A \\lor \\neg A) \\land (A \\lor B) \\equiv 1 \\land (A \\lor B) = ?',
      },
      fullSolution: {
        explanation:
          'By the second Distributive Law, A ∨ (¬A ∧ B) ≡ (A ∨ ¬A) ∧ (A ∨ B). Since (A ∨ ¬A) ≡ 1, this simplifies to 1 ∧ (A ∨ B) ≡ A ∨ B.',
        latex: 'A \\lor (\\neg A \\land B) \\equiv A \\lor B',
        finalValue: 'A ∨ B',
      },
    },
    {
      id: 'ch02-q4',
      number: 4,
      title: 'Universal NAND Gate Transistor Count',
      category: 'Hardware Architecture · Functional Completeness',
      prompt:
        'Using only 2-input `NAND` gates, what is the **minimum number of `NAND` gates** required to build a 2-input `OR` gate ($A \\lor B \\equiv (A \\uparrow A) \\uparrow (B \\uparrow B)$)?',
      placeholder: 'e.g. 3',
      expectedKeywords: ['3'],
      acceptedAnswers: ['3', 'three'],
      hint1: {
        title: 'Apply De Morgan’s Law to A ∨ B',
        nudge:
          'Rewrite A ∨ B using double negation and De Morgan: A ∨ B ≡ ¬(¬A ∧ ¬B). That is one outer NAND gate whose two inputs are ¬A and ¬B!',
      },
      hint2: {
        title: 'Count the NAND Gates in (A ↑ A) ↑ (B ↑ B)',
        skeleton: 'One NAND gate inverts A, one NAND gate inverts B, and one NAND gate combines them:',
        latex: 'A \\lor B \\equiv \\underbrace{(A \\uparrow A)}_{\\text{Gate 1}} \\;\\underbrace{\\uparrow}_{\\text{Gate 3}}\\; \\underbrace{(B \\uparrow B)}_{\\text{Gate 2}}',
      },
      fullSolution: {
        explanation:
          'By De Morgan’s Law, A ∨ B ≡ ¬(¬A ∧ ¬B). We use 1 NAND gate for ¬A = (A ↑ A), 1 NAND gate for ¬B = (B ↑ B), and 1 final NAND gate to compute (¬A) ↑ (¬B), totaling 3 NAND gates.',
        latex: '(A \\uparrow A) \\uparrow (B \\uparrow B) \\implies 3 \\text{ NAND gates}',
        finalValue: '3',
      },
    },
    {
      id: 'ch02-q5',
      number: 5,
      title: 'Canonical Sum-of-Products (SOP) Minterm Counting',
      category: 'Interactive Lab · Truth Table Analysis',
      prompt:
        'A 3-variable Boolean function $F(A, B, C)$ evaluates to `1` whenever **at least two** of its three inputs $(A, B, C)$ are `1` (the hardware **3-Input Majority Vote / Full-Adder Carry-Out** circuit). How many minterms (product terms) appear in its unminimized Canonical Sum-of-Products (SOP) expansion?',
      placeholder: 'e.g. 4',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', 'four'],
      hint1: {
        title: 'Count Rows in the 8-Row Truth Table with Weight ≥ 2',
        nudge:
          'Out of the 2³ = 8 binary strings of length 3 (000 through 111), count how many have two 1s plus how many have three 1s.',
      },
      hint2: {
        title: 'List the Winning Input Combinations',
        skeleton: 'Check (0,1,1), (1,0,1), (1,1,0), and (1,1,1):',
        latex: 'm_3(011),\\; m_5(101),\\; m_6(110),\\; m_7(111) \\implies \\text{Count} = ?',
      },
      fullSolution: {
        explanation:
          'There are 3 combinations with exactly two 1s (011, 101, 110) and 1 combination with all three 1s (111). Thus F = 1 on 3 + 1 = 4 rows, producing 4 minterms in its Canonical SOP form.',
        latex: 'F_{\\text{SOP}} = m_3 \\lor m_5 \\lor m_6 \\lor m_7 \\quad (4\\text{ minterms})',
        finalValue: '4',
      },
    },
    {
      id: 'ch02-q6',
      number: 6,
      title: 'After Effects / DaVinci Resolve Alpha Matte Set Subtraction',
      category: 'Applied Visual Compositing · Mask Logic',
      prompt:
        'In After Effects, you have a foreground circular mask $A$ and an overlapping rectangular mask $B$ set to **Subtract** mode (keep pixels inside $A$ that are **not** inside $B$, written $A \\land \\neg B$). If you invert the entire combined matte ($\\neg(A \\land \\neg B)$), what simplified disjunction is it equivalent to by De Morgan’s Law?',
      placeholder: 'e.g. ¬A ∨ B',
      expectedKeywords: ['a', 'b'],
      acceptedAnswers: ['¬a ∨ b', '~a | b', 'not a or b', '!a || b', 'a -> b'],
      hint1: {
        title: 'Break the Overbar on ¬(A ∧ ¬B)',
        nudge:
          'Apply De Morgan’s First Law to ¬(A ∧ ¬B): negate the first term (¬A), flip ∧ to ∨, and negate the second term (¬(¬B) = B).',
      },
      hint2: {
        title: 'De Morgan + Double Negation',
        skeleton: 'Simplify the double negation on B:',
        latex: '\\neg(A \\land \\neg B) \\equiv \\neg A \\lor \\neg(\\neg B) = ?',
      },
      fullSolution: {
        explanation:
          'By De Morgan’s Law and Double Negation, ¬(A ∧ ¬B) ≡ ¬A ∨ ¬(¬B) ≡ ¬A ∨ B (which is also the exact formula for implication A → B!).',
        latex: '\\neg(A \\land \\neg B) \\equiv \\neg A \\lor B',
        finalValue: '¬A ∨ B',
      },
    },
  ],
  miniProject: {
    title: 'Boolean Formula Evaluator, Truth-Table & Canonical SOP Simplifier',
    tagline:
      'Build an automated C++20 / Python hardware verification engine that tabulates 3-variable circuits, extracts Canonical SOP minterms, and proves equivalence.',
    overview:
      'Before taping out a processor or deploying a complex compositing mask shader, engineers run an automated equivalence checker (LEC — Logical Equivalence Checking) to guarantee that an optimized 2-gate circuit produces the exact same output bit on all $2^n$ rows as the original specification. In this mini-project, you will build a truth-table evaluator, Canonical SOP generator, and equivalence verifier.',
    specifications: [
      'Implement a 3-variable truth-table evaluator `evaluate_truth_table(fn)` that iterates over all $2^3 = 8$ input combinations $(A, B, C) \\in \\{0, 1\\}^3$.',
      'Implement `extract_canonical_sop(fn)` that returns the exact minterm sum-of-products string (and returns `"0"` for a contradiction).',
      'Implement `check_equivalence(fn1, fn2)` that returns `true` if and only if both functions match on all 8 rows, or returns the exact counterexample row $(A, B, C)$ where they diverge.',
      'Verify that the 3-input Majority Vote circuit $(\\neg A\\land B\\land C)\\lor(A\\land\\neg B\\land C)\\lor(A\\land B\\land\\neg C)\\lor(A\\land B\\land C)$ is logically equivalent to $(A\\land B)\\lor(B\\land C)\\lor(A\\land C)$.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <string>
#include <cassert>
#include <functional>

struct EquivalenceReport {
    bool equivalent;
    int first_counterexample_row; // -1 if equivalent
    std::string canonical_sop;
};

EquivalenceReport verify_circuits_3var(
    std::function<bool(bool, bool, bool)> spec_fn,
    std::function<bool(bool, bool, bool)> opt_fn
) {
    bool eq = true;
    int bad_row = -1;
    std::vector<std::string> minterms;

    for (int i = 0; i < 8; ++i) {
        bool a = (i >> 2) & 1;
        bool b = (i >> 1) & 1;
        bool c =  i       & 1;

        bool f = spec_fn(a, b, c);
        bool g = opt_fn(a, b, c);

        if (f != g && bad_row == -1) {
            eq = false;
            bad_row = i;
        }
        if (f) {
            std::string m = std::string("(") + (a ? "A" : "~A") + "&"
                          + (b ? "B" : "~B") + "&" + (c ? "C" : "~C") + ")";
            minterms.push_back(m);
        }
    }

    std::string sop = minterms.empty() ? "0" : "";
    for (size_t i = 0; i < minterms.size(); ++i) {
        sop += minterms[i] + (i + 1 < minterms.size() ? " | " : "");
    }
    return { eq, bad_row, sop };
}

int main() {
    // Full-Adder Carry-Out (3-Input Majority Vote): 4 minterms vs 3 pairs
    auto rep1 = verify_circuits_3var(
        [](bool a, bool b, bool c) {
            return (!a && b && c) || (a && !b && c) || (a && b && !c) || (a && b && c);
        },
        [](bool a, bool b, bool c) {
            return (a && b) || (b && c) || (a && c);
        }
    );
    assert(rep1.equivalent && rep1.first_counterexample_row == -1);

    // Broken De Morgan fallacy check: ~(A & B) vs (~A & ~B)
    auto rep2 = verify_circuits_3var(
        [](bool a, bool b, bool) { return !(a && b); },
        [](bool a, bool b, bool) { return !a && !b; }
    );
    assert(!rep2.equivalent && rep2.first_counterexample_row == 2); // A=0, B=1, C=0 -> row 2

    std::cout << "All LEC Equivalence & Canonical SOP tests passed!\\n";
    return 0;
}`,
    pythonStarterCode: `from itertools import product

def verify_circuits_3var(spec_fn, opt_fn) -> dict:
    equivalent = True
    counterexample = None
    minterms = []

    for idx, (a, b, c) in enumerate(product([False, True], repeat=3)):
        f = bool(spec_fn(a, b, c))
        g = bool(opt_fn(a, b, c))
        if f != g and counterexample is None:
            equivalent = False
            counterexample = (int(a), int(b), int(c))
        if f:
            term = f"({'A' if a else '~A'}&{'B' if b else '~B'}&{'C' if c else '~C'})"
            minterms.append(term)

    return {
        "equivalent": equivalent,
        "counterexample": counterexample,
        "canonical_sop": " | ".join(minterms) if minterms else "0",
    }

if __name__ == "__main__":
    rep1 = verify_circuits_3var(
        lambda a, b, c: ((not a) and b and c) or (a and (not b) and c) or (a and b and (not c)) or (a and b and c),
        lambda a, b, c: (a and b) or (b and c) or (a and c),
    )
    assert rep1["equivalent"] and rep1["counterexample"] is None

    rep2 = verify_circuits_3var(
        lambda a, b, c: not (a and b),
        lambda a, b, c: (not a) and (not b),
    )
    assert not rep2["equivalent"] and rep2["counterexample"] == (0, 1, 0)
    print("All LEC Equivalence & Canonical SOP tests passed!")`,
    testCases: [
      {
        id: 'ch02-tc1',
        input: 'Majority Vote 4-Minterm SOP vs. (A∧B) ∨ (B∧C) ∨ (A∧C)',
        expectedOutput: 'equivalent = true, counterexample = None, 4 SOP minterms (m3, m5, m6, m7)',
        rationale:
          'Verifies that the Full-Adder Carry-Out circuit simplifies cleanly from 4 three-input ANDs down to 3 two-input ANDs.',
      },
      {
        id: 'ch02-tc2',
        input: 'De Morgan Fallacy Check: ¬(A ∧ B) vs. (¬A ∧ ¬B)',
        expectedOutput: 'equivalent = false, first counterexample at (A=0, B=1)',
        rationale:
          'Catches the classic bug of forgetting to flip ∧ to ∨ when distributing negation.',
      },
      {
        id: 'ch02-tc3',
        input: 'Contradiction Check: (A ∧ ¬B) ∧ (¬A ∨ B)',
        expectedOutput: 'canonical_sop = "0" (0 minterms)',
        rationale:
          'Since ¬(A ∧ ¬B) ≡ ¬A ∨ B, ANDing a proposition with its own negation produces a contradiction.',
      },
      {
        id: 'ch02-tc4',
        input: '4-NAND XOR vs. (A ∨ B) ∧ ¬(A ∧ B)',
        expectedOutput: 'equivalent = true, canonical_sop = "(~A&B) | (A&~B)"',
        rationale:
          'Confirms that the 4-NAND gate topology implements exact Exclusive-OR.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch02-chk1',
        label: 'Verified Exhaustive 2^n Truth-Table Row Enumeration',
        verificationDetail:
          'Confirmed that all 8 combinations of (A, B, C) are evaluated in standard binary order 000 through 111.',
      },
      {
        id: 'ch02-chk2',
        label: 'Verified Canonical SOP Minterm String Extraction',
        verificationDetail:
          'Confirmed that every 1-output row generates a product term where 1-inputs are positive and 0-inputs are complemented.',
      },
      {
        id: 'ch02-chk3',
        label: 'Verified Counterexample Detection on Non-Equivalent Formulas',
        verificationDetail:
          'Confirmed that comparing ¬(A ∧ B) against (¬A ∧ ¬B) flags the exact counterexample row (A=0, B=1).',
      },
      {
        id: 'ch02-chk4',
        label: 'Verified Full-Adder Carry-Out (Majority Vote) Reduction',
        verificationDetail:
          'Confirmed that (A∧B) ∨ (B∧C) ∨ (A∧C) matches the 4-minterm specification on all 8 rows.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 2 Boss Gate: The Boolean Algebra & NAND Synthesis Trial',
    examinerPersona:
      'Professor Shannon-Boole — Strict MIT 6.042J / 6.004 Logic & Switching Circuit Examiner',
    syllabusTopics: [
      'Propositions, truth tables, and why implication P -> Q is vacuously true when P = 0',
      'Negating an implication: ~(P -> Q) === P & ~Q, and contrapositive equivalence (P -> Q) === (~Q -> ~P)',
      'Boolean Algebra laws: Identity, Domination/Null, Idempotent, Complement, Distributive (both forms), Absorption, and De Morgan’s Laws',
      'Functional completeness of NAND (and NOR) and synthesizing NOT, AND, OR, XOR from pure NAND gates',
      'Extracting Canonical Sum-of-Products (minterm SOP) from a truth table and minimizing gate counts',
      'Applying Boolean operations to CPU bitwise masks and After Effects / DaVinci Resolve alpha matte compositing',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain: (1) why an implication P -> Q is defined as True (1) whenever the hypothesis P is False (0), AND (2) why the single NAND gate is functionally complete and preferred over AND gates in physical CMOS silicon.',
      q2CalculationFocus:
        'Generate a fresh, unseen compound Boolean expression (e.g., `F(A, B, C) = ¬(A → B) ∨ (A ∧ B)` or `(A ∧ B ∧ C) ∨ (A ∧ ¬B ∧ C) ∨ (A ∧ B ∧ ¬C)` or `¬(¬A ∨ B) ∨ (A ∧ B)`). Ask the student to simplify it step-by-step using named Boolean Algebra laws (De Morgan, Implication law, Distributive, Complement, Absorption) down to its minimal form.',
      q3AppliedScenarioFocus:
        'Present an applied hardware alarm or After Effects / DaVinci Resolve alpha-mask scenario with 3 binary inputs (A, B, C) and specify which input rows must output 1. Ask the student to write both (1) the unminimized Canonical Sum-of-Products (SOP) minterm formula and (2) the simplified minimal gate expression.',
    },
    gradingRubric: [
      'Question 1 passes ONLY if the student clearly explains vacuous truth (the contract P -> Q can only be violated when P=1 and Q=0) AND explains how NAND alone can synthesize NOT/AND/OR (plus its 4-transistor CMOS advantage).',
      'Question 2 passes ONLY if the student performs each algebraic step accurately (correctly flipping ∧ ↔ ∨ under De Morgan) and arrives at the exact minimal expression.',
      'Question 3 passes ONLY if the student writes the correct minterms for the specified 1-rows and simplifies them accurately.',
    ],
  },
};
