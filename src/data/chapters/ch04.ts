import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch04Content: ChapterContent = {
  meta: getChapterMeta(4)!,
  overview:
    'Mathematical induction and recursion are the twin engines of discrete computer science: induction proves that an invariant holds across an infinite chain of states, while recursion executes that chain on the CPU call stack. In the second half of this chapter, you will formalize graphs, trees, and Directed Acyclic Graphs (DAGs)—the exact data structures governing compilers, dependency resolvers, DaVinci Resolve Fusion node pipelines, and After Effects layer parenting hierarchies.',
  learningObjectives: [
    'Construct rigorous proofs by Ordinary Induction (Base Case, Inductive Hypothesis, Inductive Step) and diagnose flawed induction proofs such as the "all horses are the same color" fallacy.',
    'Apply Strong Induction and the Well-Ordering Principle to prove prime factorizations, coin/postage-stamp decompositions, and multi-branch recurrence invariants.',
    'Formulate and solve recurrence relations (Fibonacci, Binary Search, Tower of Hanoi) and trace how recursive calls allocate and pop stack frames (RSP/RBP) in memory.',
    'Prove and apply the Handshaking Lemma (sum of degrees equals 2|E|), distinguish trees (|E| = |V| - 1), cyclic graphs, and Directed Acyclic Graphs (DAGs), and implement Adjacency Matrix vs. Adjacency List traversals (BFS & DFS).'
  ],
  sections: [
    {
      id: 'ch04-sec01',
      title: '1. Mathematical Induction & Catching Broken Proofs',
      summary: 'Domino-chain reasoning across infinite integer domains—and why a missing overlap between n=1 and n=2 breaks an otherwise valid inductive step.',
      paragraphs: [
        'Suppose you want to prove a predicate $P(n)$ holds for every integer $n \\ge n_0$. Checking $n = 1, 2, 3, \\dots$ by hand can never cover all infinitely many integers. Mathematical Induction solves this using two strict logical requirements: first, prove the Base Case $P(n_0)$ is true; second, prove the Inductive Step—that for every arbitrary integer $k \\ge n_0$, assuming the Inductive Hypothesis $P(k)$ forces the next statement $P(k+1)$ to be true.',
        'Formally, Mathematical Induction relies on the inference rule $[P(n_0) \\land \\forall k \\ge n_0 (P(k) \\to P(k+1))] \\implies \\forall n \\ge n_0\\, P(n)$. Notice that in the inductive step you are NOT assuming the theorem is universally true—you are proving a conditional implication $P(k) \\to P(k+1)$ for a fixed arbitrary $k$.',
        'A classic warning in computer science is Pólya\'s false proof that "all horses are the same color." The base case $P(1)$ holds trivially because a set of $1$ horse has only one color. In the inductive step, a set of $k+1$ horses $\\{h_1, \\dots, h_{k+1}\\}$ is split into two overlapping subsets of size $k$: $S_1 = \\{h_1, \\dots, h_k\\}$ and $S_2 = \\{h_2, \\dots, h_{k+1}\\}$. By $P(k)$, each subset is monochromatic, and because their intersection $S_1 \\cap S_2 = \\{h_2, \\dots, h_k\\}$ is assumed non-empty, both subsets share the same color. The hidden bug? When transitioning from $k=1$ to $k+1=2$, the subsets are $S_1 = \\{h_1\\}$ and $S_2 = \\{h_2\\}$, whose intersection $S_1 \\cap S_2 = \\emptyset$ is completely empty! Because $P(1) \\not\\to P(2)$, the first domino never knocks over the second.'
      ],
      keyFormulas: [
        {
          label: 'Principle of Mathematical Induction',
          latex: '\\Big(P(n_0) \\land \\forall k \\ge n_0\\, [P(k) \\to P(k+1)]\\Big) \\implies \\forall n \\ge n_0,\\, P(n)',
          explanation: 'Proving the base case P(n0) and the conditional step P(k) -> P(k+1) establishes P(n) for all integers n >= n0.'
        },
        {
          label: 'Arithmetic & Geometric Closed-Form Summations',
          latex: '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}, \\qquad \\sum_{i=0}^{n} r^i = \\frac{r^{n+1}-1}{r-1}\\; (r \\neq 1)',
          explanation: 'Canonical summation identities proved by induction and used to evaluate loop and tree complexities.'
        },
        {
          label: 'Sum of the First n Odd Integers',
          latex: '\\sum_{i=1}^{n} (2i - 1) = 1 + 3 + 5 + \\dots + (2n-1) = n^2',
          explanation: 'Adding the (k+1)-th odd integer (2k + 1) to k^2 completes the square (k + 1)^2.'
        }
      ],
      realWorldCallout: {
        domain: 'Compiler Loop Verification & SIMD Vectorization',
        headline: 'Loop Invariants Are Mathematical Induction in Code',
        body: 'When an LLVM or GCC optimizer auto-vectorizes a C++ loop into AVX2 256-bit SIMD instructions, it relies on a Loop Invariant: (1) Base Case: the invariant holds before iteration 0; (2) Inductive Step: if the invariant holds before iteration k, it holds before iteration k+1. Off-by-one buffer overflows happen precisely when the transition at the boundary k=0 or k=N-1 fails.'
      },
      interactivePrompt: 'Open Tab 1 (Induction & Recursion Call-Tree) in the Interactive Lab above, select the Arithmetic or Geometric series preset, and step through Base Case -> Inductive Hypothesis -> Inductive Step with the Hint Toggle active.'
    },
    {
      id: 'ch04-sec02',
      title: '2. Strong Induction & the Well-Ordering Principle',
      summary: 'When proving P(k+1) requires reaching back to P(k-1), P(k-2), or P(k/2), Ordinary Induction is not enough—you need Strong Induction.',
      paragraphs: [
        'In Ordinary Induction, you only allow yourself to assume the single immediately preceding domino $P(k)$ to prove $P(k+1)$. However, many recursive structures in computer science—such as binary search trees, divide-and-conquer mergesort, Fibonacci numbers, or prime factorizations—jump back multiple steps at once (for instance, from $k+1$ down to $\\lfloor(k+1)/2\\rfloor$ or $k-2$).',
        'Strong Induction solves this by strengthening the Inductive Hypothesis: to prove $P(k+1)$, we assume that $P(j)$ holds for ALL integers $j$ from the base case $n_0$ up through $k$: $[P(n_0) \\land P(n_0+1) \\land \\dots \\land P(k)] \\to P(k+1)$. Logically, Ordinary Induction and Strong Induction are equivalent—both are equivalent to the Well-Ordering Principle, which states that every non-empty subset of non-negative integers has a least element.',
        'When using Strong Induction on multi-step recurrences or coin/postage-stamp problems (e.g., proving every amount $n \\ge 8$ cents can be formed using $3\\text{¢}$ and $5\\text{¢}$ stamps by stepping back $3$ units from $k+1$ to $k-2$), you MUST verify multiple base cases ($n=8, 9, 10$) before the inductive step can safely reach back $3$ steps without falling below the first verified base case.'
      ],
      keyFormulas: [
        {
          label: 'Strong Induction Inference Rule',
          latex: '\\Big(P(n_0) \\land \\forall k \\ge n_0\\, [(\\forall j \\in [n_0, k],\\, P(j)) \\to P(k+1)]\\Big) \\implies \\forall n \\ge n_0,\\, P(n)',
          explanation: 'Allows the inductive step for k+1 to reference any already-established state j in the prefix [n0, k].'
        },
        {
          label: 'Multi-Base Reach-Back Rule',
          latex: 'k + 1 \\leftarrow (k + 1) - d \\implies \\text{Verify } d \\text{ consecutive base cases } P(n_0), \\dots, P(n_0 + d - 1)',
          explanation: 'Preventing out-of-bounds underflow below n0 when stepping backward by d units.'
        }
      ],
      realWorldCallout: {
        domain: 'Dynamic Programming & Memory Allocators',
        headline: 'Why Buddy Memory Allocators Use Strong Induction',
        body: 'The Linux kernel buddy allocator splits and merges power-of-two RAM blocks. Proving that any memory request can be satisfied or coalesced without external fragmentation anomaly uses Strong Induction: a block of size k is decomposed into smaller sub-blocks of size j < k, requiring the hypothesis across all smaller powers of two.'
      }
    },
    {
      id: 'ch04-sec03',
      title: '3. Recurrence Relations & CPU Call Stack Frames',
      summary: 'How recursive functions translate mathematical induction into physical x86-64 stack frame allocations—and why naive branching explodes exponentially.',
      paragraphs: [
        'A recursive function defines the solution for input size $n$ in terms of smaller inputs, terminating at one or more explicit base cases. Every correct recursive algorithm mirrors an inductive proof: the base case prevents infinite recursion (stack overflow), and the recursive step reduces the argument strictly toward the base case.',
        'On real x86-64 hardware (which we will program directly in Step 2), recursion is not magic—every function call pushes a return address onto the hardware stack, decrements the Stack Pointer register (`RSP`), saves the caller\'s Base Pointer (`RBP`), and allocates local variables in a stack frame. If a recursive function reaches depth $D$, the CPU holds $D$ active stack frames simultaneously in RAM.',
        'The runtime cost of a recursive algorithm is governed by its recurrence relation $T(n)$. Binary search halves the problem each call, giving $T(n) = T(n/2) + 1 \\implies O(\\log_2 n)$ time and stack depth. The Tower of Hanoi puzzle moves $n-1$ disks twice plus $1$ largest disk: $T(n) = 2T(n-1) + 1 \\implies T(n) = 2^n - 1$. Naive Fibonacci $F(n) = F(n-1) + F(n-2)$ recomputes identical subtrees over and over in $O(\\varphi^n)$ time, whereas caching results in a hash table or array (memoization) collapses the recursion tree into a linear $O(n)$ DAG.'
      ],
      keyFormulas: [
        {
          label: 'Binary Search Halving Recurrence',
          latex: 'T(n) = T(n/2) + 1,\\; T(1)=1 \\implies T(n) = \\lfloor \\log_2 n \\rfloor + 1 = \\Theta(\\log n)',
          explanation: 'Halving the search range each step yields logarithmic stack depth.'
        },
        {
          label: 'Tower of Hanoi Exponential Recurrence',
          latex: 'T(n) = 2T(n-1) + 1,\\; T(1)=1 \\implies T(n) = 2^n - 1',
          explanation: 'Two recursive calls of size n-1 double the work at every level of the call tree.'
        },
        {
          label: 'Naive Fibonacci Golden-Ratio Growth',
          latex: 'F(n) = F(n-1) + F(n-2) \\implies T_{\\text{naive}}(n) = \\Theta\\!\\left(\\left(\\frac{1+\\sqrt{5}}{2}\\right)^n\\right)',
          explanation: 'Overlapping subproblems cause exponential call-tree branching unless memoized into an O(n) DAG.'
        }
      ],
      realWorldCallout: {
        domain: 'x86-64 Assembly Call Stack Preview (RSP & RBP)',
        headline: 'Stack Overflow Is Literally RSP Crossing the Guard Page',
        body: 'In x86-64 Linux/Windows, the call stack grows downward in virtual memory. Each `CALL` instruction pushes an 8-byte return RIP address and subtracts from `RSP`. Forgetting a base case—or running naive O(n) depth recursion on n = 1,000,000—drives `RSP` past the 8 MB OS stack limit into an unmapped guard page, triggering a hardware segmentation fault.'
      },
      interactivePrompt: 'Switch Tab 1 in the Interactive Lab to "Recursion Call-Tree & Stack", toggle between Naive Fibonacci and Memoized Fibonacci, and watch the call count and simulated RSP stack frames.'
    },
    {
      id: 'ch04-sec04',
      title: '4. Graph Theory Foundations: Handshaking, Trees & DAGs',
      summary: 'Modeling connectivity with vertices and edges, proving the Handshaking Lemma, and seeing why compositing engines must be Directed Acyclic Graphs.',
      paragraphs: [
        'A graph $G = (V, E)$ consists of a finite set of vertices (nodes) $V$ and a set of edges $E$. In an undirected graph, edges are unordered pairs $\\{u, v\\}$, and the degree $\\deg(v)$ is the number of incident edges. Because every undirected edge connects two endpoints, summing degrees across all vertices counts every edge exactly twice—yielding the foundational Handshaking Lemma: $\\sum_{v \\in V} \\deg(v) = 2|E|$. An immediate corollary is that the number of vertices with odd degree in any undirected graph must be even.',
        'A path is a sequence of edges connecting vertices; a cycle is a non-empty path that starts and ends at the same vertex. A Tree is a connected undirected graph with zero cycles. By induction on $|V|$, every tree with $|V| = n$ vertices has exactly $|E| = n - 1$ edges: adding even a single extra edge creates a cycle, and removing any single edge disconnects the tree into two components.',
        'In a directed graph (digraph), edges are ordered arrows $(u, v)$ with in-degree $\\deg^-(v)$ and out-degree $\\deg^+(v)$ satisfying $\\sum \\deg^-(v) = \\sum \\deg^+(v) = |E|$. A Directed Acyclic Graph (DAG) is a directed graph with no directed cycles. We represent graphs in code either as an Adjacency Matrix $A$ (an $n \\times n$ table where $A_{ij} = 1$ if edge $i \\to j$ exists, giving $O(1)$ edge lookup but $O(n^2)$ memory) or an Adjacency List (an array of neighbor vectors using $O(|V| + |E|)$ memory, ideal for sparse graphs and BFS/DFS).'
      ],
      keyFormulas: [
        {
          label: 'Undirected Handshaking Lemma',
          latex: '\\sum_{v \\in V} \\deg(v) = 2|E|',
          explanation: 'Every undirected edge contributes 2 to the total sum of vertex degrees.'
        },
        {
          label: 'Directed In-Degree & Out-Degree Conservation',
          latex: '\\sum_{v \\in V} \\deg^-(v) = \\sum_{v \\in V} \\deg^+(v) = |E|',
          explanation: 'Every directed arrow has exactly one tail (out-degree) and one head (in-degree).'
        },
        {
          label: 'Tree Edge Invariant',
          latex: 'G=(V,E) \\text{ is a tree } \\iff G \\text{ is connected, acyclic, and } |E| = |V| - 1',
          explanation: 'N vertices require at least N-1 edges to connect; a tree achieves connectivity with zero redundant cycle edges.'
        }
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve Fusion / Color Nodes & After Effects Parenting',
        headline: 'Every Compositing Pipeline Is a Topological Sort on a DAG',
        body: 'In DaVinci Resolve Fusion and the Color page, MediaIn, ColorCorrector, Blur, Merge, and MediaOut nodes form a Directed Acyclic Graph (DAG). To render a frame, the engine runs a DFS/Kahn topological sort so upstream nodes compute before downstream Merge nodes. If you connect a downstream node\'s output back into its own upstream input, you create a directed cycle—breaking the DAG invariant and causing an instant cyclic dependency error.'
      },
      interactivePrompt: 'Switch to Tab 2 (Interactive Graph & Adjacency Matrix Sandbox) in the lab, load the "Fusion / AE Node DAG" preset, try adding a feedback edge to create a cycle, and step through BFS and DFS traversals.'
    }
  ],
  workedExamples: [
    {
      id: 'ch04-ex01',
      title: 'Ordinary Induction: Sum of the First n Odd Integers',
      sourceStyle: 'Rosen Discrete Mathematics / MIT 6.042J Proof Walkthrough',
      problemStatement:
        'Prove by Mathematical Induction that for all positive integers $n \\ge 1$, the sum of the first $n$ odd positive integers equals $n^2$: $\\sum_{i=1}^{n} (2i - 1) = n^2$.',
      givenData: [
        'Predicate $P(n)$: $1 + 3 + 5 + \\dots + (2n - 1) = n^2$',
        'Domain: all integers $n \\ge 1$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Base Case (n = 1)',
          explanation:
            'Evaluate both the Left-Hand Side (LHS) and Right-Hand Side (RHS) at the starting integer $n = 1$. Since $\\text{LHS} = \\text{RHS} = 1$, $P(1)$ holds.',
          latex: '\\text{LHS}(1) = 2(1) - 1 = 1, \\qquad \\text{RHS}(1) = 1^2 = 1 \\implies P(1) \\text{ is true.}'
        },
        {
          stepTitle: 'Step 2 — State the Inductive Hypothesis (n = k)',
          explanation:
            'Let $k \\ge 1$ be an arbitrary positive integer, and assume $P(k)$ holds for this specific $k$. We will use this equation as a substitution tool in the next step.',
          latex: '\\text{Assume } P(k): \\quad \\sum_{i=1}^{k} (2i - 1) = k^2'
        },
        {
          stepTitle: 'Step 3 — Inductive Step (Prove P(k+1))',
          explanation:
            'We must show that $\\sum_{i=1}^{k+1} (2i - 1) = (k+1)^2$. Split off the final $(k+1)$-th term from the summation so the first $k$ terms match our Inductive Hypothesis.',
          latex: '\\sum_{i=1}^{k+1} (2i - 1) = \\underbrace{\\sum_{i=1}^{k} (2i - 1)}_{=\\, k^2 \\text{ by IH}} + \\big(2(k+1) - 1\\big)'
        },
        {
          stepTitle: 'Step 4 — Algebraic Simplification & Conclusion',
          explanation:
            'Substitute $k^2$ for the sum of the first $k$ terms and simplify the resulting quadratic polynomial.',
          latex: 'k^2 + (2k + 2 - 1) = k^2 + 2k + 1 = (k + 1)^2'
        }
      ],
      finalAnswer: 'Because P(1) holds and P(k) -> P(k+1) holds for all k >= 1, by Mathematical Induction sum_{i=1}^n (2i-1) = n^2 for all n >= 1.',
      takeaway: 'Always peel off the (k+1)-th term explicitly so the remaining prefix matches the Inductive Hypothesis verbatim.'
    },
    {
      id: 'ch04-ex02',
      title: 'Strong Induction: The Postage-Stamp / Coin Decomposition Theorem',
      sourceStyle: 'MIT 6.042J / Discrete Structures Classic Proof',
      problemStatement:
        'Prove by Strong Induction that every postage amount of $n \\ge 8$ cents can be formed using only $3\\text{¢}$ and $5\\text{¢}$ stamps (i.e., $\\exists a, b \\in \\mathbb{N}_0$ such that $n = 3a + 5b$).',
      givenData: [
        'Available stamp denominations: $3\\text{¢}$ and $5\\text{¢}$',
        'Target threshold: all integers $n \\ge 8$',
        'Because adding one $3\\text{¢}$ stamp steps forward by $3$, our inductive step will reach back $3$ steps from $k+1$ to $(k+1)-3 = k-2$.'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Verify Three Consecutive Base Cases (n = 8, 9, 10)',
          explanation:
            'Because reaching back $3$ steps from $k+1$ lands on $k-2$, we need $3$ verified base cases so $k-2 \\ge 8$ holds whenever $k+1 \\ge 11$.',
          latex: 'n = 8 = 3(1) + 5(1), \\quad n = 9 = 3(3) + 5(0), \\quad n = 10 = 3(0) + 5(2)'
        },
        {
          stepTitle: 'Step 2 — Strong Inductive Hypothesis',
          explanation:
            'Let $k \\ge 10$ be an arbitrary integer, and assume that $P(j)$ holds for EVERY integer $j$ satisfying $8 \\le j \\le k$.',
          latex: '\\text{Strong IH: For all } j \\in \\{8, 9, \\dots, k\\}, \\quad j = 3a_j + 5b_j \\text{ for some } a_j, b_j \\in \\mathbb{N}_0'
        },
        {
          stepTitle: 'Step 3 — Inductive Step for k + 1 >= 11',
          explanation:
            'Consider $n = k + 1$. Since $k \\ge 10$, subtracting $3$ gives $j = (k + 1) - 3 = k - 2 \\ge 8$. Because $8 \\le k - 2 \\le k$, $P(k-2)$ is guaranteed true by our Strong Inductive Hypothesis!',
          latex: 'k - 2 = 3a + 5b \\implies k + 1 = (k - 2) + 3 = 3(a + 1) + 5b'
        }
      ],
      finalAnswer: 'By Strong Induction with base cases n = 8, 9, 10 and inductive step (k+1) = (k-2) + 3, every integer n >= 8 can be written as 3a + 5b.',
      takeaway: 'Whenever a Strong Induction step reaches back d steps (from k+1 to k+1-d), you MUST prove d consecutive base cases.'
    },
    {
      id: 'ch04-ex03',
      title: 'Solving & Proving the Tower of Hanoi Recurrence',
      sourceStyle: 'Algorithms & Recurrence Analysis',
      problemStatement:
        'The minimum number of moves $T(n)$ required to transfer $n$ disks in the Tower of Hanoi puzzle satisfies $T(1) = 1$ and $T(n) = 2T(n-1) + 1$ for $n \\ge 2$. Unroll the recurrence to find a closed-form formula and verify it by induction.',
      givenData: [
        'Base recurrence: $T(1) = 1$',
        'Recursive rule: $T(n) = 2T(n-1) + 1$ for $n \\ge 2$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Unroll the First Few Levels',
          explanation:
            'Substitute $T(n-1) = 2T(n-2) + 1$ repeatedly to observe the geometric pattern of powers of $2$.',
          latex: '\\begin{aligned} T(n) &= 2T(n-1) + 1 \\\\ &= 2(2T(n-2) + 1) + 1 = 2^2 T(n-2) + 2 + 1 \\\\ &= 2^3 T(n-3) + 2^2 + 2^1 + 1 \\end{aligned}'
        },
        {
          stepTitle: 'Step 2 — Sum the Geometric Series at the Base Case',
          explanation:
            'After $n-1$ unrollings, we reach $T(1) = 1$, leaving a geometric sum of powers of $2$ from $2^0$ to $2^{n-1}$.',
          latex: 'T(n) = 2^{n-1}T(1) + \\sum_{i=0}^{n-2} 2^i = \\sum_{i=0}^{n-1} 2^i = 2^n - 1'
        },
        {
          stepTitle: 'Step 3 — Verify by Induction',
          explanation:
            'Base case: $T(1) = 2^1 - 1 = 1$. Assuming $T(k) = 2^k - 1$, we compute $T(k+1)$ directly from the recurrence relation.',
          latex: 'T(k+1) = 2T(k) + 1 = 2(2^k - 1) + 1 = 2^{k+1} - 2 + 1 = 2^{k+1} - 1'
        }
      ],
      finalAnswer: 'T(n) = 2^n - 1 moves (e.g., for n = 5 disks, T(5) = 31 moves; for n = 64 disks, 2^64 - 1 = 18,446,744,073,709,551,615 moves).',
      takeaway: 'Any recurrence of the form T(n) = 2T(n-1) + c doubles the work at every level, producing an exponential O(2^n) call tree.'
    },
    {
      id: 'ch04-ex04',
      title: 'Handshaking Lemma & Proving Every Tree Has |E| = |V| - 1 Edges',
      sourceStyle: 'Graph Theory & Network Topology',
      problemStatement:
        '(a) An undirected network graph has $7$ vertices: four vertices have degree $3$, two vertices have degree $4$, and one vertex has degree $2$. How many edges $|E|$ does the graph have? (b) Prove by induction on $n = |V|$ that every tree with $n \\ge 1$ vertices has $n - 1$ edges.',
      givenData: [
        'Part (a) vertex degrees: $3, 3, 3, 3, 4, 4, 2$',
        'Part (b) Tree definition: connected, acyclic undirected graph with $n = |V|$ vertices'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Apply the Handshaking Lemma to Part (a)',
          explanation:
            'Sum the degrees of all $7$ vertices and divide by $2$ since each undirected edge contributes $2$ to the total degree sum.',
          latex: '\\sum_{v \\in V} \\deg(v) = 4(3) + 2(4) + 1(2) = 12 + 8 + 2 = 22 = 2|E| \\implies |E| = 11\\text{ edges}'
        },
        {
          stepTitle: 'Step 2 — Tree Edge Proof: Base Case (n = 1) & Leaf Lemma',
          explanation:
            'For $n = 1$ vertex, an acyclic graph has $0 = 1 - 1$ edges. For any tree with $k+1 \\ge 2$ vertices, because the graph is finite and acyclic, following a maximal simple path must terminate at a leaf vertex $u$ with $\\deg(u) = 1$.',
          latex: 'n = 1 \\implies |E| = 0 = 1 - 1. \\quad \\text{For } |V| = k+1 \\ge 2, \\; \\exists \\text{ leaf } u \\in V \\text{ with } \\deg(u) = 1.'
        },
        {
          stepTitle: 'Step 3 — Inductive Step by Pruning a Leaf',
          explanation:
            'Remove leaf $u$ and its single incident edge from the $(k+1)$-vertex tree $T$. The remaining graph $T\'$ is still connected and acyclic with $k$ vertices, so by the Inductive Hypothesis $T\'$ has $k - 1$ edges. Restoring $u$ adds back $1$ edge.',
          latex: '|E(T)| = |E(T\')| + 1 = (k - 1) + 1 = k = (k + 1) - 1'
        }
      ],
      finalAnswer: 'Part (a): |E| = 11 edges. Part (b): Every tree on n vertices has exactly n - 1 edges.',
      takeaway: 'Since a connected graph on 7 vertices needs only 7 - 1 = 6 edges to be a tree, having 11 edges guarantees at least 11 - 6 = 5 fundamental cycles.'
    }
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Recursion Memoization, Adjacency Matrix/List & DAG Cycle Detector',
      filename: 'recursion_and_graphs.cpp',
      code: `#include <iostream>
#include <vector>
#include <queue>
#include <unordered_map>

// 1. Memoized Fibonacci: collapses O(phi^n) recursion tree into O(n) DAG
long long fibMemo(int n, std::unordered_map<int, long long>& memo) {
    if (n <= 1) return n;
    if (memo.count(n)) return memo[n];
    return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
}

// 2. Directed Graph with Adjacency Matrix, Adjacency List, and 3-Color DFS Cycle Detector
struct DirectedGraph {
    int V;
    std::vector<std::vector<int>> adjMatrix;
    std::vector<std::vector<int>> adjList;

    explicit DirectedGraph(int vertices)
        : V(vertices), adjMatrix(vertices, std::vector<int>(vertices, 0)), adjList(vertices) {}

    void addEdge(int u, int v) {
        adjMatrix[u][v] = 1;
        adjList[u].push_back(v);
    }

    // 3-state DFS: 0 = unvisited, 1 = visiting (on active call stack), 2 = visited
    bool dfsCycleCheck(int u, std::vector<int>& state) const {
        state[u] = 1; // Push onto active recursion stack
        for (int neighbor : adjList[u]) {
            if (state[neighbor] == 1) return true; // Back-edge to ancestor -> CYCLE!
            if (state[neighbor] == 0 && dfsCycleCheck(neighbor, state)) return true;
        }
        state[u] = 2; // Pop from active stack; subtree is verified acyclic
        return false;
    }

    bool isDAG() const {
        std::vector<int> state(V, 0);
        for (int i = 0; i < V; ++i) {
            if (state[i] == 0 && dfsCycleCheck(i, state)) return false;
        }
        return true;
    }
};

int main() {
    std::unordered_map<int, long long> memo;
    std::cout << "Fib(40) memoized = " << fibMemo(40, memo) << "\\n";

    // DaVinci Fusion Node Pipeline: 0:MediaIn -> 1:Color, 0:MediaIn -> 2:Blur, 1&2 -> 3:Merge -> 4:MediaOut
    DirectedGraph fusionGraph(5);
    fusionGraph.addEdge(0, 1);
    fusionGraph.addEdge(0, 2);
    fusionGraph.addEdge(1, 3);
    fusionGraph.addEdge(2, 3);
    fusionGraph.addEdge(3, 4);

    std::cout << "Valid Fusion DAG? " << (fusionGraph.isDAG() ? "YES" : "NO (Cycle Detected)") << "\\n";
    return 0;
}`,
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 recursion_and_graphs.cpp -o recursion_and_graphs',
      annotations: [
        {
          lines: '7-11',
          title: 'Memoized Recursion (Top-Down Dynamic Programming)',
          explanation: 'Checking memo.count(n) prunes redundant recursive subtrees before pushing new stack frames, reducing time complexity from exponential O(1.618^n) to linear O(n).'
        },
        {
          lines: '27-35',
          title: '3-Color DFS Back-Edge Cycle Detection',
          explanation: 'State 1 marks vertices currently active on the recursion call stack. Encountering an edge u -> neighbor where state[neighbor] == 1 proves a directed back-edge (cycle), invalidating the DAG.'
        }
      ]
    },
    {
      language: 'python',
      label: 'Python 3.12 BFS Traversal, Handshaking Verifier & Topological DAG Solver',
      filename: 'recursion_and_graphs.py',
      code: `from collections import deque
from functools import lru_cache

@lru_cache(maxsize=None)
def hanoi_moves(n: int) -> int:
    """Computes Tower of Hanoi recurrence T(n) = 2*T(n-1) + 1."""
    if n == 1:
        return 1
    return 2 * hanoi_moves(n - 1) + 1

def verify_handshaking(undirected_edges: list[tuple[int, int]], num_vertices: int) -> dict:
    degrees = [0] * num_vertices
    for u, v in undirected_edges:
        degrees[u] += 1
        degrees[v] += 1
    degree_sum = sum(degrees)
    assert degree_sum == 2 * len(undirected_edges), "Handshaking Lemma violated!"
    return {"degrees": degrees, "sum_degrees": degree_sum, "two_E": 2 * len(undirected_edges)}

def bfs_shortest_order(adj_list: dict[int, list[int]], start: int) -> list[int]:
    visited = {start}
    queue = deque([start])
    order = []
    while queue:
        u = queue.popleft()
        order.append(u)
        for neighbor in adj_list.get(u, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return order

if __name__ == "__main__":
    print(f"Hanoi T(5) = {hanoi_moves(5)} moves (formula 2^5 - 1 = {(1 << 5) - 1})")
    stats = verify_handshaking([(0, 1), (0, 2), (1, 2), (2, 3)], num_vertices=4)
    print("Handshaking check:", stats)
    dag = {0: [1, 2], 1: [3], 2: [3], 3: [4], 4: []}
    print("BFS traversal from node 0:", bfs_shortest_order(dag, 0))`,
      compilerNotes: 'Run with: python3 recursion_and_graphs.py',
      annotations: [
        {
          lines: '4-9',
          title: 'Recurrence Evaluation with @lru_cache',
          explanation: 'Python\'s @lru_cache automatically memoizes recursive return values keyed by function arguments.'
        },
        {
          lines: '11-18',
          title: 'Empirical Verification of the Handshaking Lemma',
          explanation: 'Each undirected edge (u, v) increments both degrees[u] and degrees[v], demonstrating why sum(degrees) always equals 2|E|.'
        },
        {
          lines: '20-31',
          title: 'Breadth-First Search (BFS) with FIFO Deque',
          explanation: 'Using collections.deque.popleft() guarantees O(1) queue pops and explores vertices strictly in order of shortest hop distance from the start node.'
        }
      ]
    }
  ],
  practiceQuestions: [
    {
      id: 'ch04-q01',
      number: 1,
      title: 'Inductive Step Substitution for Geometric Series',
      category: 'Mathematical Induction',
      prompt:
        'In an inductive proof that $\\sum_{i=0}^{n} 2^i = 2^{n+1} - 1$, you assume the Inductive Hypothesis for $n=k$: $\\sum_{i=0}^{k} 2^i = 2^{k+1} - 1$. In the inductive step for $n = k+1$, you split the sum as $\\left(\\sum_{i=0}^{k} 2^i\\right) + 2^{k+1}$ and substitute the Inductive Hypothesis. Evaluated specifically at $k = 4$ (so $k+1 = 5$), what single numerical value does $\\sum_{i=0}^{5} 2^i = 2^{5+1} - 1$ equal?',
      placeholder: 'e.g. 63',
      expectedKeywords: ['63'],
      acceptedAnswers: ['63', '63.0', '2^6-1', '2^6 - 1'],
      hint1: {
        title: 'Hint 1 — Substitute the Inductive Hypothesis at k = 4',
        nudge: 'For k = 4, the Inductive Hypothesis says sum_{i=0}^4 2^i = 2^5 - 1 = 31. Now add the next term 2^{k+1} = 2^5 = 32.',
        labActionLabel: 'Highlight Induction Step in Lab'
      },
      hint2: {
        title: 'Hint 2 — Combine the Two Powers of Two',
        skeleton: 'At $k=4$, $(2^{4+1} - 1) + 2^{4+1} = 31 + 32 = 2^6 - 1 = ?$',
        latex: '(2^5 - 1) + 2^5 = 2 \\cdot 2^5 - 1 = 2^6 - 1 = 64 - 1'
      },
      fullSolution: {
        explanation:
          'Substituting the Inductive Hypothesis gives (2^{k+1} - 1) + 2^{k+1} = 2 * 2^{k+1} - 1 = 2^{k+2} - 1. At k = 4 (n = 5), 2^6 - 1 = 64 - 1 = 63.',
        latex: '\\sum_{i=0}^{5} 2^i = (2^5 - 1) + 2^5 = 31 + 32 = 63',
        finalValue: '63'
      }
    },
    {
      id: 'ch04-q02',
      number: 2,
      title: 'Debugging the "All Horses Are the Same Color" Fallacy',
      category: 'Broken Induction Diagnosis',
      prompt:
        'In the famous false proof that "all subsets of $n$ horses have the same color," the inductive step splits a set of $k+1$ horses into two subsets of size $k$, $S_1 = \\{h_1, \\dots, h_k\\}$ and $S_2 = \\{h_2, \\dots, h_{k+1}\\}$, and argues they share a common overlap $S_1 \\cap S_2$. For what integer value of $k$ does the transition $P(k) \\to P(k+1)$ fail because the intersection $S_1 \\cap S_2$ is empty?',
      placeholder: 'Enter the integer value of k (e.g. 1)',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', 'k=1', 'k = 1'],
      hint1: {
        title: 'Hint 1 — Test the Very First Domino Transition',
        nudge: 'Write out S_1 and S_2 when moving from the base case size k = 1 to size k + 1 = 2.'
      },
      hint2: {
        title: 'Hint 2 — Check the Intersection Size k - 1',
        skeleton: 'In general, $|S_1 \\cap S_2| = k - 1$. When does $k - 1 = 0$?',
        latex: 'k = 1 \\implies S_1 = \\{h_1\\},\\; S_2 = \\{h_2\\} \\implies S_1 \\cap S_2 = \\emptyset'
      },
      fullSolution: {
        explanation:
          'When k = 1 (transitioning from 1 horse to 2 horses), S_1 = {h_1} and S_2 = {h_2} have an empty intersection, so the two subsets do not share a common horse.',
        latex: 'k = 1 \\implies S_1 \\cap S_2 = \\{h_1\\} \\cap \\{h_2\\} = \\emptyset',
        finalValue: '1'
      }
    },
    {
      id: 'ch04-q03',
      number: 3,
      title: 'Tower of Hanoi Recurrence & Call Count',
      category: 'Recurrence Relations',
      prompt:
        'The Tower of Hanoi recurrence is $T(1) = 1$ and $T(n) = 2T(n-1) + 1$ for $n \\ge 2$. How many total disk moves $T(6)$ are required for $n = 6$ disks?',
      placeholder: 'e.g. 63',
      expectedKeywords: ['63'],
      acceptedAnswers: ['63', '63 moves'],
      hint1: {
        title: 'Hint 1 — Use the Closed-Form Solution or Unroll from T(5)',
        nudge: 'Recall the closed form for T(n) = 2T(n-1) + 1 with T(1) = 1, or select Tower of Hanoi in Tab 1 of the Interactive Lab.',
        labActionLabel: 'Inspect Recursion Tree in Lab'
      },
      hint2: {
        title: 'Hint 2 — Evaluate 2^n - 1',
        skeleton: '$T(n) = 2^n - 1$. Plug in $n = 6$.',
        latex: 'T(6) = 2^6 - 1 = 64 - 1'
      },
      fullSolution: {
        explanation:
          'By induction, T(n) = 2^n - 1. For n = 6 disks, T(6) = 2^6 - 1 = 64 - 1 = 63 moves.',
        latex: 'T(6) = 2^6 - 1 = 63',
        finalValue: '63'
      }
    },
    {
      id: 'ch04-q04',
      number: 4,
      title: 'Handshaking Lemma & Edge Count',
      category: 'Graph Theory',
      prompt:
        'An undirected computer network graph has $8$ server nodes. Five nodes have degree $4$, and three nodes have degree $2$. Using the Handshaking Lemma $\\sum_{v \\in V} \\deg(v) = 2|E|$, how many undirected network links (edges) $|E|$ exist in this graph?',
      placeholder: 'Enter number of edges |E|',
      expectedKeywords: ['13'],
      acceptedAnswers: ['13', '13 edges'],
      hint1: {
        title: 'Hint 1 — Compute the Total Degree Sum First',
        nudge: 'Add the degrees of all 8 vertices: 5 vertices of degree 4 plus 3 vertices of degree 2.',
        labActionLabel: 'Highlight Handshaking Lemma in Lab'
      },
      hint2: {
        title: 'Hint 2 — Divide the Degree Sum by 2',
        skeleton: '$\\sum \\deg(v) = 5(4) + 3(2) = 26 = 2|E| \\implies |E| = ?$',
        latex: '|E| = \\frac{5(4) + 3(2)}{2} = \\frac{26}{2}'
      },
      fullSolution: {
        explanation:
          'The sum of degrees is 5(4) + 3(2) = 20 + 6 = 26. By the Handshaking Lemma, 2|E| = 26, so |E| = 13 edges.',
        latex: '2|E| = 5(4) + 3(2) = 26 \\implies |E| = 13',
        finalValue: '13'
      }
    },
    {
      id: 'ch04-q05',
      number: 5,
      title: 'Trees & Cycle Creation Threshold',
      category: 'Trees & Connectivity',
      prompt:
        'A connected undirected tree $T = (V, E)$ has $|V| = 15$ vertices. How many edges $|E|$ does $T$ have?',
      placeholder: 'Enter number of edges',
      expectedKeywords: ['14'],
      acceptedAnswers: ['14', '14 edges'],
      hint1: {
        title: 'Hint 1 — Recall the Tree Edge Invariant',
        nudge: 'Every tree on n vertices is minimally connected and acyclic. How does |E| relate to |V|?'
      },
      hint2: {
        title: 'Hint 2 — Apply |E| = |V| - 1',
        skeleton: 'For any tree, $|E| = |V| - 1 = 15 - 1 = ?$',
        latex: '|E| = 15 - 1'
      },
      fullSolution: {
        explanation:
          'Every tree with |V| = n vertices has exactly n - 1 edges. Therefore, a tree with 15 vertices has 15 - 1 = 14 edges.',
        latex: '|E| = |V| - 1 = 15 - 1 = 14',
        finalValue: '14'
      }
    },
    {
      id: 'ch04-q06',
      number: 6,
      title: 'Adjacency Matrix & Directed Acyclic Graph (DAG) Verification',
      category: 'DAGs & Traversals',
      prompt:
        'In a $5$-node DaVinci Resolve Fusion compositing graph with directed edges $0 \\to 1$, $0 \\to 2$, $1 \\to 3$, $2 \\to 3$, and $3 \\to 4$, what is the sum of all entries in its $5 \\times 5$ Adjacency Matrix $A$ (where $A_{ij} = 1$ if directed edge $i \\to j$ exists, and $0$ otherwise)?',
      placeholder: 'Enter total sum of matrix entries',
      expectedKeywords: ['5'],
      acceptedAnswers: ['5', '5 entries'],
      hint1: {
        title: 'Hint 1 — Load the Fusion / AE Node DAG Preset in Tab 2',
        nudge: 'In a directed graph (as opposed to an undirected graph), each directed edge (u -> v) places a single 1 at row u, column v.',
        labActionLabel: 'Inspect Adjacency Matrix in Lab'
      },
      hint2: {
        title: 'Hint 2 — Count the 1s in the Directed Adjacency Matrix',
        skeleton: 'In a directed graph, $\\sum_{i,j} A_{ij} = |E|$. How many directed edges were listed?',
        latex: '\\sum_{i=0}^{4} \\sum_{j=0}^{4} A_{ij} = |E| = 5'
      },
      fullSolution: {
        explanation:
          'In a directed graph, each directed edge (u, v) corresponds to exactly one entry A[u][v] = 1 in the adjacency matrix. With 5 directed edges, the sum of all matrix entries is 5.',
        latex: '\\sum_{i,j} A_{ij} = |E| = 5',
        finalValue: '5'
      }
    }
  ],
  miniProject: {
    title: 'DaVinci/Fusion-Style Node-Graph DAG Resolver',
    tagline: 'Build a CLI compositing node-graph validator that outputs the Adjacency Matrix, catches feedback loop cycles, and computes a topological render order.',
    overview:
      'Node-based compositors (DaVinci Resolve Fusion, Blender Geometry/Shader Nodes, Nuke) represent visual effects pipelines as Directed Acyclic Graphs (DAGs). Before rendering a single pixel, the engine must validate that the artist did not wire a feedback cycle and must compute a topological execution order so every upstream node finishes before any downstream node that depends on it. In this mini-project, you will build that exact DAG resolver.',
    specifications: [
      'Represent a directed node graph with named nodes (e.g., 0:MediaIn, 1:ColorCorrector, 2:GaussianBlur, 3:Merge, 4:MediaOut) in both Adjacency Matrix and Adjacency List forms.',
      'Implement a 3-color recursive DFS cycle detector (or Kahn\'s in-degree algorithm) that determines whether the graph is a valid DAG and reports the offending back-edge if a cycle exists.',
      'Compute and print a valid topological render sequence so that for every directed connection u -> v, node u renders strictly before node v.',
      'Verify the directed degree invariant: sum of in-degrees equals sum of out-degrees equals total directed connections |E|.'
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <string>
#include <queue>

int main() {
    const std::vector<std::string> names = {
        "0:MediaIn", "1:ColorCorrect", "2:DirectionalBlur", "3:Merge", "4:MediaOut"
    };
    const int V = static_cast<int>(names.size());
    std::vector<std::pair<int, int>> edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};

    std::vector<std::vector<int>> matrix(V, std::vector<int>(V, 0));
    std::vector<std::vector<int>> adj(V);
    std::vector<int> inDegree(V, 0);

    for (auto [u, v] : edges) {
        matrix[u][v] = 1;
        adj[u].push_back(v);
        inDegree[v]++;
    }

    // Kahn's BFS Topological Sort & Cycle Detector
    std::queue<int> q;
    for (int i = 0; i < V; ++i) {
        if (inDegree[i] == 0) q.push(i);
    }

    std::vector<int> renderOrder;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        renderOrder.push_back(u);
        for (int v : adj[u]) {
            if (--inDegree[v] == 0) q.push(v);
        }
    }

    if (static_cast<int>(renderOrder.size()) != V) {
        std::cout << "ERROR: Cyclic feedback loop detected! Cannot render.\\n";
    } else {
        std::cout << "VALID DAG — Topological Render Order:\\n";
        for (int id : renderOrder) std::cout << "  -> " << names[id] << "\\n";
    }
    return 0;
}`,
    pythonStarterCode: `from collections import deque

NODES = ["0:MediaIn", "1:ColorCorrect", "2:DirectionalBlur", "3:Merge", "4:MediaOut"]
EDGES = [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)]

def resolve_dag(nodes: list[str], edges: list[tuple[int, int]]) -> None:
    v_count = len(nodes)
    matrix = [[0] * v_count for _ in range(v_count)]
    adj = {i: [] for i in range(v_count)}
    in_degree = [0] * v_count

    for u, v in edges:
        matrix[u][v] = 1
        adj[u].append(v)
        in_degree[v] += 1

    print("Adjacency Matrix:")
    for row in matrix:
        print(" ", row)

    queue = deque([i for i in range(v_count) if in_degree[i] == 0])
    render_order = []
    while queue:
        u = queue.popleft()
        render_order.append(u)
        for nxt in adj[u]:
            in_degree[nxt] -= 1
            if in_degree[nxt] == 0:
                queue.append(nxt)

    if len(render_order) != v_count:
        print("STATUS: INVALID (Cycle detected in compositing graph!)")
    else:
        print("STATUS: VALID DAG")
        print("Render Order:", " -> ".join(nodes[i] for i in render_order))

if __name__ == "__main__":
    resolve_dag(NODES, EDGES)`,
    testCases: [
      {
        id: 'ch04-tc01',
        input: 'Edges: (0->1), (0->2), (1->3), (2->3), (3->4)',
        expectedOutput: 'VALID DAG | Render Order: 0:MediaIn -> 1:ColorCorrect -> 2:DirectionalBlur -> 3:Merge -> 4:MediaOut',
        rationale: 'Standard diamond compositing pipeline has zero directed cycles and admits a topological sort.'
      },
      {
        id: 'ch04-tc02',
        input: 'Edges: (0->1), (1->3), (3->1), (3->4)',
        expectedOutput: 'INVALID (Cycle detected between nodes 1:ColorCorrect and 3:Merge)',
        rationale: 'Connecting Merge output (3) back into ColorCorrect input (1) creates a 2-cycle 1 -> 3 -> 1.'
      },
      {
        id: 'ch04-tc03',
        input: 'Undirected Tree Edges: (0,1), (0,2), (2,3)',
        expectedOutput: '|V| = 4, |E| = 3 = |V| - 1, Sum of degrees = 6 = 2|E|',
        rationale: 'Confirms both the Tree Edge Invariant |E| = |V| - 1 and the Handshaking Lemma sum(deg) = 2|E|.'
      },
      {
        id: 'ch04-tc04',
        input: 'Pass A: (0->1), Pass B: (2->3), Final Composite: (1->4), (3->4)',
        expectedOutput: 'VALID DAG | Both source nodes 0 and 2 start with in-degree 0',
        rationale: 'Multi-input compositing graphs can have multiple source nodes with in-degree 0.'
      }
    ],
    verificationChecklist: [
      {
        id: 'ch04-ck01',
        label: 'Adjacency Matrix & List Parity',
        verificationDetail: 'Constructed and printed the exact V x V Adjacency Matrix matching the Adjacency List edges.'
      },
      {
        id: 'ch04-ck02',
        label: 'Handshaking / Directed Degree Sum Check',
        verificationDetail: 'Verified sum of degrees = 2|E| for undirected graphs and sum of in-degrees = |E| for directed graphs.'
      },
      {
        id: 'ch04-ck03',
        label: 'Topological Render Order Execution',
        verificationDetail: 'Tested the resolver on a valid DaVinci/Fusion DAG and confirmed all upstream nodes precede downstream nodes.'
      },
      {
        id: 'ch04-ck04',
        label: 'Cyclic Feedback Loop Detection',
        verificationDetail: 'Injected a cyclic feedback edge (e.g., 3 -> 1) and verified the cycle detector halts and flags the cycle.'
      }
    ]
  },
  bossGateConfig: {
    bossTitle: 'Chapter 4 Boss Gate: Induction Proof, Recurrence & Graph/DAG Mastery',
    examinerPersona:
      'Professor K. Arvind — Discrete Mathematics & Systems Graph Examiner. Demands explicit Inductive Hypothesis substitution, zero tolerance for unverified base transitions, and exact Handshaking/DAG calculations.',
    syllabusTopics: [
      'Ordinary Mathematical Induction (Base Case, Inductive Hypothesis, Inductive Step)',
      'Diagnosing broken induction proofs (missing base cases or failed k=1 -> k=2 overlap)',
      'Strong Induction, Well-Ordering Principle, and multi-step recurrence relations (Tower of Hanoi, Fibonacci, Binary Search)',
      'Graph Theory foundations: Handshaking Lemma (sum deg(v) = 2|E|), Trees (|E| = |V| - 1), Adjacency Matrices, BFS/DFS, and DAG cycle detection'
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Present a short flawed induction proof (e.g., missing second base case for a two-step recurrence or a broken k=1 to k=2 overlap) and ask the student to pinpoint the exact logical flaw and why the inductive implication fails.',
      q2CalculationFocus:
        'Give an unseen recurrence relation or summation formula requiring an explicit Inductive Step algebraic simplification PLUS a concrete numerical evaluation, OR a graph degree distribution requiring the Handshaking Lemma and tree cycle-count calculation.',
      q3AppliedScenarioFocus:
        'Provide a concrete 5- or 6-node directed compositing/build dependency graph (like a DaVinci Resolve Fusion node pipeline or compiler task graph), ask whether it is a valid DAG or contains a cycle, and ask for its Adjacency Matrix properties or BFS/topological execution order.'
    },
    gradingRubric: [
      'Q1 must identify the exact transition or base case where the induction fails rather than giving a vague answer.',
      'Q2 must show both the algebraic reasoning/formula and the exact numeric result.',
      'Q3 must accurately trace the directed edges, cycle status, or traversal order of the given graph.'
    ]
  }
};
