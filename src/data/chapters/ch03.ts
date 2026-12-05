import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch03Content: ChapterContent = {
  meta: getChapterMeta(3)!,
  overview:
    'Unit testing can show the presence of bugs on a handful of inputs, but it can never prove their absence across an infinite domain. In MIT 6.042J (Mathematics for Computer Science) and formal hardware verification, we move from truth tables over finite bits to rigorous mathematical proofs, first-order predicate logic ($\forall, \exists$), set theory, and the theory of functions. In this chapter, you will master Direct Proofs, Proof by Contrapositive, Proof by Contradiction, nested quantifier negation, Power Sets ($|\mathcal{P}(S)| = 2^{|S|}$), and why Bijections (functions that are simultaneously Injective and Surjective) are the mathematical foundation of lossless data compression, cryptography, and invertible color-space transforms in DaVinci Resolve.',
  learningObjectives: [
    'Construct rigorous Direct Proofs, Proofs by Contrapositive ($P \\to Q \\equiv \\neg Q \\to \\neg P$), and Proofs by Contradiction (such as the irrationality of $\\sqrt{2}$), and refute false claims using minimal counterexamples.',
    'Translate statements into Predicate Logic using Universal ($\\forall$) and Existential ($\\exists$) quantifiers, explain why quantifier order matters ($\\forall x \\exists y \\neq \\exists y \\forall x$), and negate nested quantifiers using Generalized De Morgan’s Laws.',
    'Compute Set Unions ($A \\cup B$), Intersections ($A \\cap B$), Differences ($A \\setminus B$), Symmetric Differences ($A \\oplus B$), Cartesian Products ($A \\times B$), and Power Sets ($|\\mathcal{P}(S)| = 2^{|S|}$).',
    'Prove or disprove whether a function $f: X \\to Y$ is Injective (One-to-One), Surjective (Onto), or Bijective (Invertible), and compute its exact inverse $f^{-1}: Y \\to X$ when bijective.',
  ],
  sections: [
    {
      id: 'ch03-sec1',
      title: '01. Mathematical Proofs: Direct, Contrapositive, Contradiction & Counterexamples',
      summary:
        'How MIT 6.042J structures watertight proofs from axioms and definitions, and when to pivot from a direct proof to the contrapositive.',
      paragraphs: [
        'A **mathematical proof** is a finite sequence of logical deductions starting from agreed-upon **axioms**, **definitions** (e.g., an integer $n$ is *even* iff $\\exists k \\in \\mathbb{Z}$ such that $n = 2k$, and *odd* iff $n = 2k + 1$), and previously established theorems, leading inexorably to a conclusion. To prove an implication $P \\to Q$ via a **Direct Proof**, you assume the hypothesis $P$ is True, unpack the formal definitions inside $P$, manipulate the algebra, and show that $Q$ must be True.',
        'What if $P$ is complicated (e.g., "If $3n + 2$ is odd, then $n$ is odd" or "If $n^2$ is even, then $n$ is even"), making it painful to isolate $n$ directly from $P$? In Chapter 2, we proved that $(P \\to Q)$ is logically identical to its **Contrapositive** $(\\neg Q \\to \\neg P)$! In a **Proof by Contrapositive**, you assume the conclusion is False ($\\neg Q$: assume $n$ is even, so $n = 2k$) and prove directly that the hypothesis must be False ($\\neg P$: $3(2k)+2 = 2(3k+1)$ is even). Never confuse the Contrapositive ($\\neg Q \\to \\neg P$, which is equivalent to $P \\to Q$) with the **Converse** ($Q \\to P$) or **Inverse** ($\\neg P \\to \\neg Q$), which are NOT equivalent!',
        'In a **Proof by Contradiction** (Reductio ad Absurdum), to prove a proposition $S$, you assume $\\neg S$ is True and deduce an impossible statement of the form $R \\land \\neg R$ (a contradiction, `0`). Since $(\\neg S \\to 0) \\equiv S$, your assumption $\\neg S$ must be false, proving $S$ is true! Conversely, to **disprove** a universal claim ("For all $x$, $P(x)$ holds"), you never need a long proof—you only need to exhibit **one concrete Counterexample** $x_0$ where $P(x_0)$ is false.',
      ],
      keyFormulas: [
        {
          label: 'The Three Pillar Proof Templates',
          latex: '\\begin{aligned} \\text{Direct Proof of } P \\to Q: & \\quad \\text{Assume } P \\implies \\dots \\implies Q \\\\ \\text{Contrapositive Proof of } P \\to Q: & \\quad \\text{Assume } \\neg Q \\implies \\dots \\implies \\neg P \\\\ \\text{Contradiction Proof of } P: & \\quad \\text{Assume } \\neg P \\implies \\dots \\implies (R \\land \\neg R) \\equiv 0 \\end{aligned}',
          explanation:
            'When the hypothesis P contains a negated property (like "x is irrational" or "n² is not divisible by 3"), Contrapositive or Contradiction gives you a clean positive equation to work with.',
        },
      ],
      realWorldCallout: {
        domain: 'CPU Hardware Verification & The $475M Intel Pentium FDIV Bug',
        headline: 'Why Chipmakers Use Formal Proof Engines (Theorem Provers) Instead of Random Testing',
        body: 'In 1994, a subtle flaw in the lookup table of the Intel Pentium floating-point division (`FDIV`) circuit escaped billions of random simulation test cases because it only occurred on specific bit patterns—costing Intel $475 million to recall the chips. Today, CPU architects at Intel, AMD, and Apple use formal theorem provers (Coq, Lean, HOL Light) to mathematically PROVE that every floating-point and ALU circuit satisfies IEEE-754 invariants across 100% of inputs.',
      },
    },
    {
      id: 'ch03-sec2',
      title: '02. Predicates, Quantifiers ($\\forall, \\exists$) & Generalized De Morgan’s Laws',
      summary:
        'Why quantifier order can flip a true theorem into a false statement, and how to push negation through nested quantifiers.',
      paragraphs: [
        'A **predicate** $P(x)$ is a statement containing one or more variables that becomes a proposition once you plug in concrete values from a **Domain of Discourse** $D$ (such as $\\mathbb{Z}$, $\\mathbb{R}$, or `uint8_t`). We bind variables using two **quantifiers**: the **Universal Quantifier** $\\forall x \\in D, P(x)$ ("for all $x$ in $D$, $P(x)$ is true"—equivalent to a giant `AND` across every element of $D$), and the **Existential Quantifier** $\\exists x \\in D, P(x)$ ("there exists at least one $x$ in $D$ such that $P(x)$ is true"—equivalent to a giant `OR` across $D$).',
        '**Order of quantifiers matters critically** whenever $\\forall$ and $\\exists$ are mixed! Consider real numbers $x, y \\in \\mathbb{R}$: the statement $\\forall x \\, \\exists y \\, (x + y = 0)$ says "For every number $x$, there is a number $y$ (namely $y = -x$, which is allowed to depend on $x$!) that sums with $x$ to $0$"—which is **TRUE**. Flip the order to $\\exists y \\, \\forall x \\, (x + y = 0)$, and it says "There is a single magic number $y$ that simultaneously cancels *every* number $x$"—which is **FALSE**!',
        'How do we negate a quantified statement? Because $\\forall$ is a generalized `AND` and $\\exists$ is a generalized `OR`, **Generalized De Morgan’s Laws for Quantifiers** work identically to Chapter 2: pushing $\\neg$ past a quantifier **flips $\\forall \\leftrightarrow \\exists$** and negates the inner predicate! For nested quantifiers, simply push $\\neg$ from left to right, flipping every quantifier along the way: $\\neg(\\forall x \\, \\exists y \\, P(x,y)) \\equiv \\exists x \\, \\forall y \\, \\neg P(x,y)$.',
      ],
      keyFormulas: [
        {
          label: 'Generalized De Morgan’s Laws for Quantifiers',
          latex: '\\neg(\\forall x \\, P(x)) \\equiv \\exists x \\, \\neg P(x), \\qquad \\neg(\\exists x \\, P(x)) \\equiv \\forall x \\, \\neg P(x)',
          explanation:
            'To disprove "All x satisfy P(x)", you show "There exists at least one counterexample x where P(x) is false."',
        },
        {
          label: 'Nested Quantifier Negation Pipeline',
          latex: '\\neg\\left(\\forall x \\in X,\\; \\exists y \\in Y,\\; P(x, y)\\right) \\;\\equiv\\; \\exists x \\in X,\\; \\forall y \\in Y,\\; \\neg P(x, y)',
          explanation:
            'Flip every ∀ to ∃, flip every ∃ to ∀, and negate the predicate at the end.',
        },
      ],
      realWorldCallout: {
        domain: 'C++20 std::ranges::all_of / any_of & Python all() / any()',
        headline: 'Quantifiers Are Direct Loops Over Finite Collections',
        body: 'In Python and C++20, universal quantification $\\forall x \\in S, P(x)$ is literally `all(P(x) for x in S)` (`std::ranges::all_of`), which short-circuits and returns `False` on the very first counterexample! Existential quantification $\\exists x \\in S, P(x)$ is `any(P(x) for x in S)` (`std::ranges::any_of`), which short-circuits and returns `True` on the first witness.',
      },
    },
    {
      id: 'ch03-sec3',
      title: '03. Set Theory, Operations, Cartesian Products & Power Sets ($2^{|S|}$)',
      summary:
        'How Boolean logic connectives map directly onto set operations and why an n-element set has exactly 2^n subsets.',
      paragraphs: [
        'A **set** is an unordered collection of distinct objects called elements ($x \\in A$). Duplicate listings and ordering do not change a set: $\\{1, 2, 2, 3\\} = \\{3, 2, 1\\}$. Set $A$ is a **subset** of $B$ ($A \\subseteq B$) iff $\\forall x (x \\in A \\to x \\in B)$, and two sets are equal ($A = B$) iff $A \\subseteq B \\land B \\subseteq A$. Notice that the **empty set** $\\emptyset = \\{\\}$ is a subset of *every* set ($\emptyset \\subseteq A$) because the implication $x \\in \\emptyset \\to x \\in A$ has a False hypothesis and is therefore vacuously True!',
        'Every set operation is defined by a Chapter 2 Boolean connective on membership predicates: **Union** $A \\cup B = \\{x : x \\in A \\lor x \\in B\\}$; **Intersection** $A \\cap B = \\{x : x \\in A \\land x \\in B\\}$; **Set Difference** $A \\setminus B = \\{x : x \\in A \\land x \\notin B\\}$; **Complement** $A^c = \\{x \\in U : x \\notin A\\}$; and **Symmetric Difference** $A \\oplus B = (A \\setminus B) \\cup (B \\setminus A) = \\{x : (x \\in A) \\oplus (x \\in B)\\}$. Because of this exact isomorphism, all of Chapter 2’s Boolean identities hold for sets—including **De Morgan’s Set Laws**: $(A \\cup B)^c = A^c \\cap B^c$ and $(A \\cap B)^c = A^c \\cup B^c$.',
        'Two structural builders create higher-order sets: (1) The **Cartesian Product** $A \\times B = \\{(a, b) : a \\in A \\land b \\in B\\}$ is the set of all *ordered pairs* (like a 2D pixel grid of width $|A|$ and height $|B|$), with cardinality $|A \\times B| = |A| \\cdot |B|$. (2) The **Power Set** $\\mathcal{P}(S)$ is the set of **all subsets** of $S$ (including $\\emptyset$ and $S$ itself). Why does a finite set of $|S| = n$ elements have exactly $|\\mathcal{P}(S)| = 2^n$ subsets? Because constructing a subset is equivalent to choosing an $n$-bit binary string where bit $i$ is `1` if element $i$ is included and `0` if excluded!',
      ],
      keyFormulas: [
        {
          label: 'Power Set & Cartesian Product Cardinalities',
          latex: '|\\mathcal{P}(S)| = 2^{|S|}, \\qquad |A \\times B| = |A| \\cdot |B|, \\qquad |A \\cup B| = |A| + |B| - |A \\cap B|',
          explanation:
            'Every subset of an n-element set corresponds 1-to-1 with an n-bit binary mask from Chapter 1.',
        },
      ],
      realWorldCallout: {
        domain: 'Screen Resolutions & Bitmask Subset Enumeration',
        headline: 'A 1920×1080 Framebuffer Is a Cartesian Product; Permission Flags Are a Power Set',
        body: 'A 1080p video frame in DaVinci Resolve is the Cartesian product $X \\times Y = \\{0, \\dots, 1919\\} \\times \\{0, \\dots, 1079\\}$, containing $|X| \\cdot |Y| = 2,073,600$ ordered pixel coordinate pairs. Meanwhile, in C++ systems code, an 8-flag bitmask (`READ | WRITE | EXEC...`) represents the Power Set $\\mathcal{P}(\\text{Flags})$ of size $2^8 = 256$ possible permission subsets.',
      },
      interactivePrompt:
        'In Tab 1 ("Venn Sets & De Morgan Laws") of the lab above, toggle elements in Sets A, B, and C, click "(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ", and check the Power Set P(S) Enumerator on the right.',
    },
    {
      id: 'ch03-sec4',
      title: '04. Functions: Injective, Surjective, Bijective & Inverse Transforms ($f^{-1}$)',
      summary:
        'Why invertibility requires both One-to-One (no collisions) and Onto (full coverage) properties.',
      paragraphs: [
        'A **function** $f: X \\to Y$ from **Domain** $X$ to **Codomain** $Y$ is a rule that assigns to *every* input $x \\in X$ **exactly one** output $f(x) \\in Y$. If any $x \\in X$ has zero outputs or two different outputs, $f$ is not a valid function. The actual set of outputs hit by $f$ is called the **Range** (or **Image**): $\\text{Range}(f) = \\{f(x) : x \\in X\\} \\subseteq Y$.',
        'A function $f: X \\to Y$ is **Injective (One-to-One)** if distinct inputs NEVER collide at the same output: $\\forall a, b \\in X,\\; (f(a) = f(b) \\to a = b)$ (or by Contrapositive, $a \\neq b \\to f(a) \\neq f(b)$). For finite sets, injectivity requires $|X| \\le |Y|$ (by the **Pigeonhole Principle**, if $|X| > |Y|$, at least two inputs must collide at the same target!).',
        'A function $f: X \\to Y$ is **Surjective (Onto)** if every single element in the codomain $Y$ is hit by at least one input ($\text{Range}(f) = Y$): $\\forall y \\in Y,\\; \\exists x \\in X,\\; f(x) = y$. For finite sets, surjectivity requires $|X| \\ge |Y|$.',
        'Finally, $f: X \\to Y$ is **Bijective (a One-to-One Correspondence)** if and only if it is **BOTH Injective and Surjective** (for finite sets, this requires $|X| = |Y|$). Why are bijections the holy grail of mathematics and computer science? Because **a function $f: X \\to Y$ has a two-sided Inverse Function $f^{-1}: Y \\to X$ satisfying $f^{-1}(f(x)) = x$ and $f(f^{-1}(y)) = y$ IF AND ONLY IF $f$ is Bijective!** If $f$ is not injective, two inputs collide at $y$, so $f^{-1}(y)$ wouldn’t know which input to recover (information was destroyed). If $f$ is not surjective, some $y \\in Y$ has no preimage, so $f^{-1}(y)$ is undefined.',
      ],
      keyFormulas: [
        {
          label: 'Formal Quantifier Definitions of Injective, Surjective & Bijective',
          latex: '\\begin{aligned} \\text{Injective (1-to-1):} & \\quad \\forall a, b \\in X,\\; f(a) = f(b) \\to a = b \\\\ \\text{Surjective (Onto):} & \\quad \\forall y \\in Y,\\; \\exists x \\in X,\\; f(x) = y \\\\ \\text{Bijective (Invertible):} & \\quad \\text{Injective} \\land \\text{Surjective} \\iff f^{-1}: Y \\to X \\text{ exists} \\end{aligned}',
          explanation:
            'To prove injectivity, start with "Assume f(a) = f(b)" and deduce "a = b". To prove surjectivity, take an arbitrary y ∈ Y, solve f(x) = y for x, and verify that x belongs to the domain X.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Color Space Transforms vs. 8-Bit Clipping & Hash Collisions',
        headline: 'Why ACES Color Transforms Must Be Bijective, While SHA-256 Is Deliberately Non-Injective',
        body: 'In DaVinci Resolve, converting camera footage from Sony S-Log3 or ARRI LogC3 into linear ACEScg space uses a strictly **bijective** (monotonically increasing, invertible) transfer curve $f: \\mathbb{R}^+ \\to \\mathbb{R}^+$ so you can convert back and forth without losing shadow or highlight data. By contrast, clamping a 32-bit float `[0.0, 4.0]` to `[0.0, 1.0]` is **NOT injective** (1.5 and 3.0 both collide at 1.0—destroying highlight detail forever!). Similarly, a hash function maps an infinite domain of files into a fixed $2^{256}$ codomain, so by the Pigeonhole Principle it cannot be injective (collisions must exist).',
      },
      interactivePrompt:
        'Switch the lab above to Tab 2 ("Function Mapping & Bijections"), click the presets for Bijective, Injective Only, Surjective Only, and Not a Function, and re-wire arrows between Domain X and Codomain Y.',
    },
  ],
  workedExamples: [
    {
      id: 'ch03-ex1',
      title: 'Proof by Contrapositive: Parity & Linear Divisibility',
      sourceStyle: 'MIT 6.042J / Discrete Mathematics Proof Problem',
      problemStatement:
        'Prove for all integers $n \\in \\mathbb{Z}$: **If $3n + 2$ is odd, then $n$ is odd.** Explain why Proof by Contrapositive is cleaner than a Direct Proof here, and write out every step.',
      givenData: [
        'Domain: n ∈ ℤ',
        'Hypothesis P: 3n + 2 is odd',
        'Conclusion Q: n is odd',
      ],
      steps: [
        {
          stepTitle: 'Step 1: State the Contrapositive (¬Q → ¬P)',
          explanation:
            'Directly starting from 3n + 2 = 2k + 1 leads to n = (2k - 1)/3, which requires awkward fraction divisibility arguments. Instead, we prove the logically equivalent Contrapositive: "If n is NOT odd (i.e., n is even), then 3n + 2 is NOT odd (i.e., 3n + 2 is even)."',
          latex: '(P \\to Q) \\equiv (\\neg Q \\to \\neg P): \\quad \\text{If } n \\text{ is even, then } 3n + 2 \\text{ is even.}',
        },
        {
          stepTitle: 'Step 2: Unpack the Definition of Even for ¬Q',
          explanation:
            'Assume n is even. By the formal definition of an even integer, there exists some integer k ∈ ℤ such that:',
          latex: 'n = 2k \\quad (k \\in \\mathbb{Z})',
        },
        {
          stepTitle: 'Step 3: Substitute n = 2k into 3n + 2 and Factor Out 2',
          explanation:
            'Substitute 2k for n and factor out 2 to match the definition of an even number:',
          latex: '3n + 2 = 3(2k) + 2 = 6k + 2 = 2(3k + 1)',
        },
        {
          stepTitle: 'Step 4: Conclude ¬P and Invoke Contrapositive Equivalence',
          explanation:
            'Since k ∈ ℤ and the integers are closed under multiplication and addition, m = 3k + 1 ∈ ℤ. Thus 3n + 2 = 2m is even (¬P). By Proof by Contrapositive, if 3n + 2 is odd, n must be odd. Q.E.D.',
          latex: '3n + 2 = 2m \\; (m \\in \\mathbb{Z}) \\implies 3n+2 \\text{ is even } (\\neg P) \\;\\blacksquare',
        },
      ],
      finalAnswer: 'Contrapositive proven: n = 2k ⇒ 3n + 2 = 2(3k + 1) is even ⇒ Original theorem holds (Q.E.D.)',
      takeaway:
        'Whenever P has a compound polynomial like 3n + 2 or n² and Q is a simple statement about n, always test the Contrapositive ¬Q → ¬P first!',
    },
    {
      id: 'ch03-ex2',
      title: 'Classic Proof by Contradiction: Irrationality of √2',
      sourceStyle: 'MIT 6.042J Hall-of-Fame Theorem',
      problemStatement:
        'Prove by Contradiction that $\\sqrt{2}$ is **irrational** (cannot be written as a ratio of integers $a/b$ with $b \\neq 0$).',
      givenData: ['Claim S: √2 is irrational', 'Negation ¬S: √2 is rational'],
      steps: [
        {
          stepTitle: 'Step 1: Assume the Negation (√2 Is Rational in Lowest Terms)',
          explanation:
            'Assume for the sake of contradiction that √2 is rational. Then there exist integers a, b ∈ ℤ with b ≠ 0 such that √2 = a/b. By dividing out any common factors, we may assume a/b is reduced to lowest terms—meaning a and b share NO common prime factor (specifically, a and b are NOT both even).',
          latex: '\\sqrt{2} = \\frac{a}{b} \\quad \\text{with } \\gcd(a, b) = 1',
        },
        {
          stepTitle: 'Step 2: Square Both Sides and Deduce That a Is Even',
          explanation:
            'Square both sides to get 2 = a² / b², or a² = 2b². Since b² is an integer, a² is even. Because the square of an odd number is always odd ((2k+1)² = 4k²+4k+1), for a² to be even, a itself must be even! Write a = 2k for some k ∈ ℤ:',
          latex: 'a^2 = 2b^2 \\implies a \\text{ is even} \\implies a = 2k \\; (k \\in \\mathbb{Z})',
        },
        {
          stepTitle: 'Step 3: Substitute a = 2k Back In and Deduce That b Is Also Even',
          explanation:
            'Substitute a = 2k into a² = 2b² and divide both sides by 2:',
          latex: '(2k)^2 = 2b^2 \\implies 4k^2 = 2b^2 \\implies b^2 = 2k^2 \\implies b \\text{ is even!}',
        },
        {
          stepTitle: 'Step 4: Identify the Contradiction',
          explanation:
            'We have deduced that BOTH a and b are even (divisible by 2), which directly contradicts our lowest-terms setup gcd(a, b) = 1! Therefore the assumption that √2 is rational is false, proving √2 is irrational. Q.E.D.',
          latex: '(2 \\mid a \\land 2 \\mid b) \\implies \\gcd(a,b) \\ge 2 \\;\\text{Contradicts}\\; \\gcd(a,b) = 1 \\;\\blacksquare',
        },
      ],
      finalAnswer: 'Assumption √2 = a/b with gcd(a,b)=1 implies both a and b are even (Contradiction) ⇒ √2 is irrational.',
      takeaway:
        'In a Proof by Contradiction on rational numbers, setting up the fraction in "lowest terms" (gcd(a, b) = 1) gives you the exact invariant to contradict.',
    },
    {
      id: 'ch03-ex3',
      title: 'Negating Nested Quantifiers & Domain Sensitivity',
      sourceStyle: 'University CSE Predicate Logic Exam',
      problemStatement:
        'Consider the nested quantified statement over positive integers $x, y \\in \\mathbb{Z}^+$: $S = \\forall x \\in \\mathbb{Z}^+,\\; \\exists y \\in \\mathbb{Z}^+,\\; (y < x)$. (a) Write the formal negation $\\neg S$ with no $\\neg$ symbol outside a quantifier. (b) Determine whether $S$ or $\\neg S$ is True, and provide the exact witness/counterexample.',
      givenData: ['Domain: Positive integers ℤ⁺ = {1, 2, 3, ...}', 'Statement S: ∀x ∈ ℤ⁺, ∃y ∈ ℤ⁺, (y < x)'],
      steps: [
        {
          stepTitle: 'Step 1: Push Negation Through the Outer Universal Quantifier (∀ → ∃)',
          explanation: 'Apply Generalized De Morgan’s Law to the outer ∀x:',
          latex: '\\neg S \\equiv \\exists x \\in \\mathbb{Z}^+,\\; \\neg\\left(\\exists y \\in \\mathbb{Z}^+,\\; (y < x)\\right)',
        },
        {
          stepTitle: 'Step 2: Push Negation Through the Inner Existential Quantifier (∃ → ∀)',
          explanation: 'Flip ∃y to ∀y and negate the inner inequality ~(y < x) into (y ≥ x):',
          latex: '\\neg S \\equiv \\exists x \\in \\mathbb{Z}^+,\\; \\forall y \\in \\mathbb{Z}^+,\\; (y \\ge x)',
        },
        {
          stepTitle: 'Step 3: Evaluate Truth Value over ℤ⁺ = {1, 2, 3, ...}',
          explanation:
            'Look at ¬S: "There exists a positive integer x such that every positive integer y satisfies y ≥ x." Since 1 is the smallest positive integer in ℤ⁺, choosing x = 1 makes y ≥ 1 true for all y ∈ ℤ⁺! Therefore ¬S is TRUE and S is FALSE (x = 1 is the counterexample to S because there is no positive integer y < 1).',
          latex: '\\text{Witness for } \\neg S: x = 1 \\in \\mathbb{Z}^+ \\implies \\forall y \\in \\mathbb{Z}^+,\\; y \\ge 1 \\;(\\text{True})',
        },
      ],
      finalAnswer: '¬S: ∃x ∈ ℤ⁺, ∀y ∈ ℤ⁺, (y ≥ x) | S is FALSE and ¬S is TRUE (Witness / Counterexample: x = 1)',
      takeaway:
        'Always check the boundary of the domain of discourse (like x = 1 in ℤ⁺ or x = 0 in ℕ)! If the domain had been all integers ℤ instead of ℤ⁺, S would have been True.',
    },
    {
      id: 'ch03-ex4',
      title: 'Proving Injective vs. Surjective: Domain/Codomain Change (ℤ vs. ℝ)',
      sourceStyle: 'MIT 6.042J Function & Bijection Analysis',
      problemStatement:
        'Consider the linear rule $f(x) = 2x + 3$. Compare two functions with this exact same formula: (a) $f_1: \\mathbb{Z} \\to \\mathbb{Z}$ (integers to integers) and (b) $f_2: \\mathbb{R} \\to \\mathbb{R}$ (reals to reals). Determine which is Injective, Surjective, and Bijective, and find $f_2^{-1}$.',
      givenData: ['Formula: f(x) = 2x + 3', 'f₁: ℤ → ℤ vs. f₂: ℝ → ℝ'],
      steps: [
        {
          stepTitle: 'Step 1: Prove Injectivity for Both f₁ and f₂',
          explanation:
            'Assume f(a) = f(b). Then 2a + 3 = 2b + 3. Subtracting 3 gives 2a = 2b, and dividing by 2 gives a = b. Since this holds for both integers and reals, BOTH f₁ and f₂ are Injective (One-to-One).',
          latex: '2a + 3 = 2b + 3 \\implies 2a = 2b \\implies a = b \\quad (\\text{Injective})',
        },
        {
          stepTitle: 'Step 2: Test Surjectivity of f₁: ℤ → ℤ (Counterexample!)',
          explanation:
            'For f₁ to be surjective onto ℤ, every integer y ∈ ℤ must equal 2x + 3 for some integer x ∈ ℤ. Notice that 2x + 3 = 2(x + 1) + 1 is ALWAYS ODD! If we pick even target y = 0 ∈ ℤ, solving 2x + 3 = 0 gives x = -3/2 ∉ ℤ. Thus f₁ is NOT surjective (and therefore NOT bijective).',
          latex: 'y = 0 \\in \\mathbb{Z} \\implies x = -\\frac{3}{2} \\notin \\mathbb{Z} \\quad (f_1 \\text{ is NOT Surjective})',
        },
        {
          stepTitle: 'Step 3: Prove Surjectivity of f₂: ℝ → ℝ and Find f₂⁻¹',
          explanation:
            'Over the real numbers ℝ, for any target y ∈ ℝ we solve 2x + 3 = y to get x = (y - 3) / 2. Since ℝ is closed under subtraction and division by 2, x = (y - 3)/2 ∈ ℝ is always a valid real input! Thus f₂ is Surjective, hence Bijective, with inverse:',
          latex: 'f_2(x) = y \\iff x = \\frac{y - 3}{2} \\implies f_2^{-1}(y) = \\frac{y - 3}{2}',
        },
      ],
      finalAnswer: 'f₁: ℤ → ℤ is Injective only (NOT Surjective) | f₂: ℝ → ℝ is Bijective with f₂⁻¹(y) = (y - 3)/2',
      takeaway:
        'A function is NEVER defined by its algebraic formula alone—changing the Domain and Codomain from ℝ to ℤ completely changes whether the function is Surjective and Invertible!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Set Operations, Power-Set Generator & Bijection Proof Checker',
      filename: 'sets_bijection_checker.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 -Wall sets_bijection_checker.cpp',
      code: `#include <iostream>
#include <vector>
#include <set>
#include <unordered_map>
#include <unordered_set>

// 1. Generates the Power Set P(S) of size 2^|S| using binary bitmask isomorphism
std::vector<std::vector<int>> generate_power_set(const std::vector<int>& s) {
    size_t n = s.size();
    size_t total_subsets = 1ULL << n;
    std::vector<std::vector<int>> power_set;
    power_set.reserve(total_subsets);

    for (size_t mask = 0; mask < total_subsets; ++mask) {
        std::vector<int> subset;
        for (size_t i = 0; i < n; ++i) {
            if ((mask >> i) & 1ULL) {
                subset.push_back(s[i]);
            }
        }
        power_set.push_back(subset);
    }
    return power_set;
}

// 2. Automated Finite Function Property Verifier (Injective, Surjective, Bijective)
struct FunctionVerdict {
    bool is_injective;
    bool is_surjective;
    bool is_bijective;
    std::unordered_map<int, int> inverse_map;
};

FunctionVerdict analyze_finite_function(
    const std::set<int>& domain,
    const std::set<int>& codomain,
    const std::unordered_map<int, int>& mapping
) {
    bool injective = true;
    std::unordered_set<int> image_seen;
    std::unordered_map<int, int> inv;

    for (int x : domain) {
        int y = mapping.at(x);
        if (image_seen.count(y)) {
            injective = false; // Two distinct x values collided at y!
        }
        image_seen.insert(y);
        inv[y] = x;
    }

    // Surjective iff every element in codomain is in the image
    bool surjective = (image_seen.size() == codomain.size());
    bool bijective = injective && surjective;

    return { injective, surjective, bijective, bijective ? inv : std::unordered_map<int, int>{} };
}

int main() {
    auto pset = generate_power_set({10, 20, 30});
    std::cout << "Power set of {10, 20, 30} has 2^3 = " << pset.size() << " subsets.\\n";

    std::set<int> X = {1, 2, 3, 4};
    std::set<int> Y = {10, 20, 30, 40};
    std::unordered_map<int, int> f = {{1, 20}, {2, 40}, {3, 10}, {4, 30}};

    auto v = analyze_finite_function(X, Y, f);
    std::cout << "Injective=" << v.is_injective
              << " | Surjective=" << v.is_surjective
              << " | Bijective=" << v.is_bijective
              << " | f^-1(40)=" << v.inverse_map[40] << "\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '8-23',
          title: 'Bitmask Power-Set Enumeration (Chapter 1 → Chapter 3 Bridge)',
          explanation:
            'Iterating a bitmask from `0` to `(1ULL << n) - 1` maps each integer directly to one of the `2^n` subsets in `P(S)` by testing bit `i` via `(mask >> i) & 1ULL`.',
        },
        {
          lines: '39-48',
          title: 'O(|X|) Hash-Based Injectivity & Collision Detector',
          explanation:
            'Tracks visited outputs in `image_seen`. If `image_seen.count(y)` is already 1 for a new domain input `x`, we have found a concrete counterexample `f(a) = f(b)` with `a != b`.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python Quantifier Verifier, Set Algebra & Bijection Inverter',
      filename: 'sets_bijection_checker.py',
      compilerNotes: 'Run with: python3 sets_bijection_checker.py',
      code: `from typing import Dict, Set, Any

def verify_nested_quantifiers(domain_x: Set[int], domain_y: Set[int]) -> dict:
    """
    Compares:
      S1: forall x in X, exists y in Y, (x + y == 0)
      S2: exists y in Y, forall x in X, (x + y == 0)
    using Python's native all() [∀] and any() [∃].
    """
    s1_forall_exists = all(any(x + y == 0 for y in domain_y) for x in domain_x)
    s2_exists_forall = any(all(x + y == 0 for x in domain_x) for y in domain_y)
    return {"forall_x_exists_y": s1_forall_exists, "exists_y_forall_x": s2_exists_forall}

def analyze_function(domain: Set[Any], codomain: Set[Any], f_map: Dict[Any, Any]) -> dict:
    # 1. Verify valid total function
    if set(f_map.keys()) != domain or not set(f_map.values()).issubset(codomain):
        return {"valid_function": False}

    # 2. Check Injective (no two inputs share the same output)
    reverse_buckets: Dict[Any, list] = {}
    for x, y in f_map.items():
        reverse_buckets.setdefault(y, []).append(x)

    collisions = {y: xs for y, xs in reverse_buckets.items() if len(xs) > 1}
    is_injective = len(collisions) == 0

    # 3. Check Surjective (every y in codomain is covered)
    uncovered = codomain - set(f_map.values())
    is_surjective = len(uncovered) == 0
    is_bijective = is_injective and is_surjective

    inverse_map = {y: x for x, y in f_map.items()} if is_bijective else None
    return {
        "valid_function": True,
        "injective": is_injective,
        "surjective": is_surjective,
        "bijective": is_bijective,
        "collisions": collisions,
        "uncovered": uncovered,
        "inverse": inverse_map,
    }

if __name__ == "__main__":
    D = {-2, -1, 0, 1, 2}
    print("Quantifier Order Test:", verify_nested_quantifiers(D, D))
    print("Bijection Test:", analyze_function({1, 2, 3}, {"R", "G", "B"}, {1: "G", 2: "B", 3: "R"}))`,
      annotations: [
        {
          lines: '10-11',
          title: 'Executable First-Order Logic via all() and any()',
          explanation:
            '`all(any(P(x, y) for y in Y) for x in X)` evaluates to `True` on `D = {-2..2}`, whereas swapping the order to `any(all(...))` evaluates to `False`.',
        },
        {
          lines: '20-32',
          title: 'Constructive Counterexample & Inverse Extraction',
          explanation:
            'Instead of returning a bare boolean, `analyze_function` reports the exact colliding preimages (`collisions`) when injectivity fails and the exact `uncovered` targets when surjectivity fails.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch03-q1',
      number: 1,
      title: 'Identifying the Contrapositive of a Theorem',
      category: 'MIT 6.042J · Proof Strategy',
      prompt:
        'Suppose you want to prove the theorem: **"If $n^2$ is divisible by $3$, then $n$ is divisible by $3$."** Which statement is the exact **Contrapositive** that you assume and prove in a Proof by Contrapositive? Write `"If n is not divisible by 3, then n^2 is not divisible by 3"` (or key phrase).',
      placeholder: 'e.g. If n is not divisible by 3, then n^2 is not divisible by 3',
      expectedKeywords: ['n is not', 'n^2 is not'],
      acceptedAnswers: [
        'if n is not divisible by 3, then n^2 is not divisible by 3',
        'if n is not divisible by 3 then n^2 is not divisible by 3',
      ],
      hint1: {
        title: 'Contrapositive vs. Converse vs. Inverse',
        nudge:
          'In P → Q, P is "n² is divisible by 3" and Q is "n is divisible by 3". The Contrapositive BOTH swaps P and Q AND negates both: ¬Q → ¬P.',
      },
      hint2: {
        title: 'Apply (P → Q) ≡ (¬Q → ¬P)',
        skeleton: 'Negate Q first as the new hypothesis, then negate P as the new conclusion:',
        latex: '\\neg Q \\to \\neg P: \\quad \\text{If } 3 \\nmid n, \\text{ then } 3 \\nmid n^2',
      },
      fullSolution: {
        explanation:
          'The contrapositive of P → Q is ¬Q → ¬P: "If n is not divisible by 3, then n² is not divisible by 3."',
        latex: '(3 \\mid n^2 \\to 3 \\mid n) \\equiv (3 \\nmid n \\to 3 \\nmid n^2)',
        finalValue: 'If n is not divisible by 3, then n^2 is not divisible by 3',
      },
    },
    {
      id: 'ch03-q2',
      number: 2,
      title: 'Negating a Nested Quantifier Statement',
      category: 'Varsity CSE · Predicate Logic',
      prompt:
        'Push the negation all the way inside for the statement $\\neg(\\forall x \\, \\exists y \\, (P(x) \\land Q(y)))$. Which sequence of quantifiers and inner connective results? Answer in the form `∃x ∀y (¬P(x) ∨ ¬Q(y))`.',
      placeholder: 'e.g. ∃x ∀y (¬P(x) ∨ ¬Q(y))',
      expectedKeywords: ['¬p', '¬q'],
      acceptedAnswers: [
        '∃x ∀y (¬p(x) ∨ ¬q(y))',
        'exists x forall y (~p(x) | ~q(y))',
        'exists x forall y (not p(x) or not q(y))',
      ],
      hint1: {
        title: 'Flip Every Quantifier AND Flip ∧ to ∨',
        nudge:
          'Moving ¬ past ∀x turns it into ∃x. Moving ¬ past ∃y turns it into ∀y. Finally, applying De Morgan’s Law to ¬(P(x) ∧ Q(y)) flips ∧ to ∨!',
      },
      hint2: {
        title: 'Step-by-Step Generalized De Morgan',
        skeleton: 'Apply quantifier De Morgan followed by propositional De Morgan:',
        latex: '\\neg(\\forall x \\, \\exists y \\, (P(x) \\land Q(y))) \\equiv \\exists x \\, \\forall y \\, \\neg(P(x) \\land Q(y)) = ?',
      },
      fullSolution: {
        explanation:
          'By Generalized De Morgan’s Laws, ∀x flips to ∃x, ∃y flips to ∀y, and ¬(P(x) ∧ Q(y)) becomes (¬P(x) ∨ ¬Q(y)).',
        latex: '\\exists x \\, \\forall y \\, (\\neg P(x) \\lor \\neg Q(y))',
        finalValue: '∃x ∀y (¬P(x) ∨ ¬Q(y))',
      },
    },
    {
      id: 'ch03-q3',
      number: 3,
      title: 'Power Set Cardinality of an Intersection',
      category: 'Interactive Lab · Set Theory (Tab 1)',
      prompt:
        'Suppose Set $A = \\{1, 2, 3, 4, 5, 6\\}$ and Set $B = \\{4, 5, 6, 7, 8\\}$. What is the cardinality $|\\mathcal{P}(A \\cap B)|$ of the **Power Set of their intersection** $A \\cap B$?',
      placeholder: 'e.g. 8',
      expectedKeywords: ['8'],
      acceptedAnswers: ['8', '2^3'],
      hint1: {
        title: 'Find the Elements of A ∩ B First',
        nudge:
          'First find which elements belong to BOTH A and B: {4, 5, 6}. That gives |A ∩ B| = 3 elements. You can verify this live in Tab 1 of the Venn Lab above!',
      },
      hint2: {
        title: 'Apply Power Set Cardinality Formula 2^|S|',
        skeleton: 'Raise 2 to the power of |A ∩ B|:',
        latex: '|A \\cap B| = |\\{4, 5, 6\\}| = 3 \\implies |\\mathcal{P}(A \\cap B)| = 2^3 = ?',
      },
      fullSolution: {
        explanation:
          'The intersection is A ∩ B = {4, 5, 6}, which has cardinality 3. Therefore its power set P(A ∩ B) has 2³ = 8 subsets.',
        latex: '|\\mathcal{P}(A \\cap B)| = 2^{|A \\cap B|} = 2^3 = 8',
        finalValue: '8',
      },
    },
    {
      id: 'ch03-q4',
      number: 4,
      title: 'Injectivity & Surjectivity of f(x) = x² Across Domains',
      category: 'MIT 6.042J · Function Classification',
      prompt:
        'Consider the function $f: \\mathbb{Z} \\to \\mathbb{Z}$ defined on all integers by $f(x) = x^2$. Is $f$ **Injective**, **Surjective**, **Bijective**, or **Neither**?',
      placeholder: 'e.g. Neither',
      expectedKeywords: ['neither', 'none'],
      acceptedAnswers: ['neither', 'none', 'not injective and not surjective'],
      hint1: {
        title: 'Test Negative Inputs and Negative Targets',
        nudge:
          'For injectivity: compare f(-2) and f(2). Do two different inputs hit the same output 4? For surjectivity: can x² ever equal -1 or 3 for an integer x ∈ ℤ?',
      },
      hint2: {
        title: 'Find One Counterexample for Each Property',
        skeleton: 'Check f(-2) = f(2) = 4 and check target y = -1 ∈ ℤ:',
        latex: 'f(-2) = f(2) = 4 \\implies \\text{Not Injective}; \\qquad \\nexists x \\in \\mathbb{Z} : x^2 = -1 \\implies \\text{Not Surjective}',
      },
      fullSolution: {
        explanation:
          'Over ℤ → ℤ, f(x) = x² is NEITHER injective (since f(-2) = f(2) = 4, violating one-to-one) NOR surjective (since negative numbers like -1 and non-squares like 2 have no integer preimage).',
        latex: '\\text{Neither Injective nor Surjective}',
        finalValue: 'Neither',
      },
    },
    {
      id: 'ch03-q5',
      number: 5,
      title: 'Pigeonhole Principle & Finite Bijection Constraints',
      category: 'Interactive Lab · Function Mapper (Tab 2)',
      prompt:
        'Suppose Domain $X$ has $|X| = 4$ elements and Codomain $Y$ has $|Y| = 3$ elements (you can test this using the `"Surjective Only"` preset in Tab 2 of the lab above). How many **Injective (One-to-One)** functions exist from $X$ to $Y$?',
      placeholder: 'e.g. 0',
      expectedKeywords: ['0', 'zero'],
      acceptedAnswers: ['0', 'zero', 'none'],
      hint1: {
        title: 'The Pigeonhole Principle',
        nudge:
          'If you have 4 arrows leaving Domain X and only 3 target nodes in Codomain Y, can each of the 4 arrows land on a different target without at least two colliding?',
      },
      hint2: {
        title: 'Cardinality Condition for Injectivity',
        skeleton: 'An injective function f: X → Y requires |X| ≤ |Y|:',
        latex: '|X| = 4 > |Y| = 3 \\implies \\text{By Pigeonhole Principle, at least 2 inputs must collide!}',
      },
      fullSolution: {
        explanation:
          'By the Pigeonhole Principle, when |X| = 4 > |Y| = 3, it is impossible to assign each of the 4 domain elements to a distinct codomain element without at least one collision. Therefore, 0 injective functions exist.',
        latex: '|X| > |Y| \\implies 0 \\text{ injective functions}',
        finalValue: '0',
      },
    },
    {
      id: 'ch03-q6',
      number: 6,
      title: 'Invertible Color Space Transform in DaVinci Resolve',
      category: 'Applied Color Science · Inverse Functions',
      prompt:
        'A simplified linear exposure & lift node in DaVinci Resolve transforms input pixel luminance $x \\in \\mathbb{R}$ via the bijection $f(x) = 4x - 1$. What is the exact formula for the inverse node $f^{-1}(y)$ that restores the original luminance $x$ from output $y$?',
      placeholder: 'e.g. (y + 1) / 4',
      expectedKeywords: ['y', '1', '4'],
      acceptedAnswers: ['(y + 1) / 4', '(y+1)/4', '0.25*y + 0.25', 'y/4 + 1/4', '(x + 1) / 4'],
      hint1: {
        title: 'Reverse the Operations in Opposite Order',
        nudge:
          'The forward function multiplies by 4 and then subtracts 1. To undo it, first add 1 to y, and then divide the result by 4.',
      },
      hint2: {
        title: 'Solve y = 4x - 1 for x',
        skeleton: 'Isolate x in terms of y:',
        latex: 'y = 4x - 1 \\implies y + 1 = 4x \\implies x = f^{-1}(y) = ?',
      },
      fullSolution: {
        explanation:
          'Solving y = 4x - 1 for x gives 4x = y + 1, so x = f⁻¹(y) = (y + 1) / 4. Checking composition: f(f⁻¹(y)) = 4((y + 1)/4) - 1 = y.',
        latex: 'f^{-1}(y) = \\frac{y + 1}{4}',
        finalValue: '(y + 1) / 4',
      },
    },
  ],
  miniProject: {
    title: 'Finite Set Algebra & Bijection Proof / Counterexample Verifier',
    tagline:
      'Build an automated C++20 / Python discrete math proof engine that verifies De Morgan Set Laws, classifies finite functions, and emits counterexamples.',
    overview:
      'In formal verification tools and database query optimizers, a verifier must not only return `true` or `false` for a set identity or function bijection—it must construct an explicit **witness or counterexample** whenever a property fails. In this mini-project, you will build a Set & Function Proof Checker that verifies De Morgan’s Set Laws, classifies arbitrary mappings $f: X \\to Y$, extracts the inverse $f^{-1}$ when bijective, and reports exact colliding inputs or uncovered targets otherwise.',
    specifications: [
      'Implement `verify_set_demorgan(U, A, B)` confirming $(A \\cup B)^c = A^c \\cap B^c$ and $(A \\cap B)^c = A^c \\cup B^c$ across universe $U$.',
      'Implement `classify_mapping(X, Y, f)` that tests whether `f` is a valid total function, Injective, Surjective, and Bijective.',
      'Whenever `f` fails injectivity, return the exact counterexample pair `(a, b)` where `a != b` and `f(a) == f(b)`.',
      'Whenever `f` is bijective, automatically construct and verify the inverse dictionary `f_inv` such that `f_inv[f[x]] == x` for all `x in X`.',
    ],
    cppStarterCode: `#include <iostream>
#include <set>
#include <map>
#include <cassert>

struct BijectionReport {
    bool injective;
    bool surjective;
    bool bijective;
    std::pair<int, int> collision_pair; // (-1, -1) if injective
    int first_uncovered_target;         // -1 if surjective
    std::map<int, int> inverse_fn;
};

BijectionReport check_bijection(
    const std::set<int>& X,
    const std::set<int>& Y,
    const std::map<int, int>& f
) {
    bool inj = true;
    std::pair<int, int> coll{-1, -1};
    std::map<int, int> rev;

    for (int x : X) {
        int y = f.at(x);
        if (rev.count(y)) {
            inj = false;
            if (coll.first == -1) coll = { rev[y], x };
        } else {
            rev[y] = x;
        }
    }

    int uncovered = -1;
    for (int y : Y) {
        if (!rev.count(y)) {
            uncovered = y;
            break;
        }
    }

    bool surj = (uncovered == -1);
    bool bij  = inj && surj;
    return { inj, surj, bij, coll, uncovered, bij ? rev : std::map<int, int>{} };
}

int main() {
    std::set<int> X = {1, 2, 3};
    std::set<int> Y = {10, 20, 30};

    // Test 1: Valid Bijection
    auto r1 = check_bijection(X, Y, {{1, 20}, {2, 30}, {3, 10}});
    assert(r1.bijective && r1.inverse_fn[20] == 1);

    // Test 2: Non-Injective & Non-Surjective (1 and 3 collide at 20; 10 is uncovered)
    auto r2 = check_bijection(X, Y, {{1, 20}, {2, 30}, {3, 20}});
    assert(!r2.injective && r2.collision_pair == std::make_pair(1, 3));
    assert(!r2.surjective && r2.first_uncovered_target == 10);

    std::cout << "All Set & Bijection Proof Checker tests passed!\\n";
    return 0;
}`,
    pythonStarterCode: `def check_bijection(X: set, Y: set, f: dict) -> dict:
    rev = {}
    collision_pair = None

    for x in sorted(X):
        y = f[x]
        if y in rev:
            if collision_pair is None:
                collision_pair = (rev[y], x)
        else:
            rev[y] = x

    uncovered = sorted(Y - set(rev.keys()))
    inj = collision_pair is None
    surj = len(uncovered) == 0
    bij = inj and surj

    return {
        "injective": inj,
        "surjective": surj,
        "bijective": bij,
        "collision_pair": collision_pair,
        "uncovered": uncovered,
        "inverse": rev if bij else None,
    }

if __name__ == "__main__":
    r1 = check_bijection({1, 2, 3}, {10, 20, 30}, {1: 20, 2: 30, 3: 10})
    assert r1["bijective"] and r1["inverse"][20] == 1

    r2 = check_bijection({1, 2, 3}, {10, 20, 30}, {1: 20, 2: 30, 3: 20})
    assert not r2["injective"] and r2["collision_pair"] == (1, 3)
    assert not r2["surjective"] and r2["uncovered"] == [10]
    print("All Set & Bijection Proof Checker tests passed!")`,
    testCases: [
      {
        id: 'ch03-tc1',
        input: 'X={1,2,3}, Y={10,20,30}, f={1:20, 2:30, 3:10}',
        expectedOutput: 'injective=true, surjective=true, bijective=true, inverse={20:1, 30:2, 10:3}',
        rationale:
          'Every element in X maps to a unique element in Y and all of Y is covered, so f⁻¹ exists.',
      },
      {
        id: 'ch03-tc2',
        input: 'X={1,2,3}, Y={10,20,30}, f={1:20, 2:30, 3:20}',
        expectedOutput: 'injective=false (collision: 1 and 3 -> 20), surjective=false (uncovered: 10)',
        rationale:
          'On equal-sized finite sets |X| = |Y|, any collision automatically leaves an element of Y uncovered!',
      },
      {
        id: 'ch03-tc3',
        input: 'X={1,2,3}, Y={10,20,30,40}, f={1:10, 2:30, 3:40}',
        expectedOutput: 'injective=true, surjective=false (uncovered: 20), bijective=false',
        rationale:
          'Demonstrates an embedding that is one-to-one into a larger codomain |Y| > |X|.',
      },
      {
        id: 'ch03-tc4',
        input: 'De Morgan Set Check: U={1..8}, A={1,2,4,5}, B={2,3,5,6}',
        expectedOutput: '(A U B)^c == A^c cap B^c == {7, 8}',
        rationale:
          'Confirms that elements outside A union B are identically the elements in both A^c and B^c.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch03-chk1',
        label: 'Verified Constructive Injectivity Collision Counterexample',
        verificationDetail:
          'Confirmed that the checker returns the exact distinct pair (a, b) whenever f(a) == f(b).',
      },
      {
        id: 'ch03-chk2',
        label: 'Verified Surjectivity Uncovered Target Detection',
        verificationDetail:
          'Confirmed that any y ∈ Y missing from Range(f) is reported as an explicit surjectivity counterexample.',
      },
      {
        id: 'ch03-chk3',
        label: 'Verified Inverse Map Synthesis (f⁻¹) on Bijections',
        verificationDetail:
          'Confirmed that f⁻¹ is constructed if and only if both injectivity and surjectivity hold.',
      },
      {
        id: 'ch03-chk4',
        label: 'Verified De Morgan Set Identities Over Universe U',
        verificationDetail:
          'Confirmed that (A ∪ B)ᶜ = Aᶜ ∩ Bᶜ and (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ match element-by-element.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 3 Boss Gate: The Formal Proof, Quantifier & Bijection Trial',
    examinerPersona:
      'Professor Lehman-Leighton — Strict MIT 6.042J Mathematics for Computer Science Examiner',
    syllabusTopics: [
      'Direct Proof, Proof by Contrapositive (P -> Q === ~Q -> ~P), and Proof by Contradiction',
      'Predicates, Universal (∀) and Existential (∃) quantifiers, quantifier order sensitivity, and negating nested quantifiers',
      'Set operations (Union, Intersection, Difference, Symmetric Difference, Complement), De Morgan Set Laws, Cartesian Products, and Power Sets |P(S)| = 2^|S|',
      'Functions: Domain, Codomain, Range, Injective (One-to-One), Surjective (Onto), Bijective (Invertible), and finding f^-1',
      'Applications to formal hardware verification, hash collisions (Pigeonhole Principle), and invertible color space transforms in DaVinci Resolve',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to: (1) state the exact Contrapositive of a fresh parity or divisibility implication (e.g., "If 5n + 3 is even, then n is odd" or "If n² + 5 is odd, then n is even") and prove it step-by-step using the formal definition of even/odd, AND (2) explain why a Contrapositive proof is logically valid whereas proving the Converse is a fallacy.',
      q2CalculationFocus:
        'Give the student TWO parts: (a) a fresh nested quantifier statement (e.g., `∀x ∈ ℝ, ∃y ∈ ℝ, (x·y = 1) ∧ (x + y > 0)`) and ask them to push a negation `¬` all the way inside and determine whether the original statement is true or false (naming the counterexample such as x = 0), AND (b) two finite sets A and B and ask them to compute `A \\ B`, `A ⊕ B` (symmetric difference), and the Power Set cardinality `|P(A ∪ B)|`.',
      q3AppliedScenarioFocus:
        'Present a concrete function (e.g., `f(x) = 3x - 2` or `f(x) = x³ + 1`) and ask the student to prove or disprove whether `f` is Injective and Surjective over (1) `ℤ → ℤ` vs. (2) `ℝ → ℝ`, and connect why bijectivity is required for an invertible DaVinci Resolve color transform whereas an 8-bit hash/clamp breaks injectivity.',
    },
    gradingRubric: [
      'Question 1 passes ONLY if the student states the exact contrapositive (¬Q → ¬P), proves it using n = 2k or n = 2k + 1 algebraically, and explains why ¬Q → ¬P is equivalent to P → Q.',
      'Question 2 passes ONLY if the student flips every quantifier (∀ ↔ ∃), applies De Morgan to the inner predicate, identifies the right truth value/counterexample, and computes the exact set operation & 2^|S| power set size.',
      'Question 3 passes ONLY if the student proves injectivity algebraically (f(a)=f(b) => a=b), gives a valid integer counterexample showing non-surjectivity over ℤ, proves bijectivity + finds f^-1 over ℝ, and explains the invertibility connection.',
    ],
  },
};
