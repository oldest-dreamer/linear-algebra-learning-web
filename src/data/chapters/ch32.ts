import { ChapterContent } from '../../types/curriculum';

export const ch32Content: ChapterContent = {
  meta: {
    id: 32,
    code: 'CH-32',
    title: 'How Compilers Turn High-Level Math into Machine Code',
    subtitle:
      'Lexer DFA tokens, Recursive-Descent ASTs, Semantic Type Checking, LLVM-style SSA Three-Address IR, Constant Folding/Strength Reduction/CSE/DCE & Chaitin Graph-Coloring Register Allocation',
    track: 'A',
    step: 3,
    prerequisites: [31],
    labType: 'compiler_pipeline',
    estimatedHours: 7.0,
    tags: [
      'Lexer → AST → SSA IR',
      'Constant Folding & CSE',
      'Chaitin Graph Coloring',
      'RISC-V & x86 Codegen',
    ],
    realWorldAnchor:
      'C++20 LLVM/GCC Optimizing Compilers, DaVinci Resolve DCTL/GLSL GPU Shader JITs & Track A Systems Finale',
    waveAvailable: 16,
  },
  overview:
    'Welcome to the Grand Finale of Track A (Computer Science, Hardware & Systems)! Across Chapters 1, 2, 3, 6, 11–17, and 28–31, you built logic gates, an ALU, flip-flops, a CPU datapath, RISC-V and x86-64 assembly, pipelines, caches, SIMD/GPU units, and an OS virtual memory manager. This final Track A chapter reveals the crowning bridge that connects human mathematical notation to raw silicon: how modern compilers (LLVM/Clang, GCC, V8, and GPU Shader JITs) transform high-level math into optimized machine code through Lexical Analysis (DFAs), Recursive-Descent Parsing (ASTs), Semantic Analysis, Static Single Assignment (SSA) Intermediate Representation, target-independent optimization passes, and Chaitin Graph-Coloring Register Allocation.',
  videoEmbed: {
    title: 'MIT 6.172 Performance Engineering: How LLVM Compiles and Optimizes Code',
    author: 'MIT OpenCourseWare (Prof. Charles Leiserson / TB Schardl)',
    embedUrl: 'https://www.youtube.com/embed/bSkpMdDe4g4',
    watchNotes:
      'MIT lecture exploring the 3-phase LLVM compiler architecture (Frontend -> SSA Intermediate Representation Optimizer -> Target Backend), demonstrating how Static Single Assignment (SSA) enables Constant Folding, Common Subexpression Elimination (CSE), Dead Code Elimination (DCE), and vectorization.',
  },
  learningObjectives: [
    'Explain why modern compilers use a 3-tier Frontend $\\to$ SSA IR Middle-End $\\to$ Backend architecture that scales as $M + N$ rather than $M \\times N$.',
    'Tokenize source expressions with a DFA Lexer and construct an unambiguous, precedence-respecting Abstract Syntax Tree (AST) via Recursive-Descent Parsing.',
    'Lower an AST into Static Single Assignment (SSA) Three-Address Code (including $\\phi$-nodes at control-flow joins) and apply Constant Folding, Strength Reduction, Common Subexpression Elimination (CSE), and Dead Code Elimination (DCE).',
    'Perform backward Liveness Analysis (`live_in` / `live_out`) on an IR basic block, construct the Register Interference Graph $G = (V, E)$, and allocate $K$ physical CPU registers via Chaitin Graph Coloring (identifying stack spills when $\\chi(G) > K$).',
  ],
  sections: [
    {
      id: 'ch32-sec1',
      title: '1. The 3-Tier Compiler Architecture (M + N), Lexical Analysis (DFAs) & AST Parsing',
      summary:
        'Why LLVM separates Frontend, Middle-End IR, and Backend, how finite automata scan tokens, and how recursive-descent grammars encode operator precedence.',
      paragraphs: [
        'Suppose the world has $M = 10$ programming and shader languages (C++20, Rust, Swift, Python, GLSL, HLSL, DaVinci DCTL...) and $N = 8$ hardware instruction sets (x86-64, ARM64, RISC-V, NVIDIA PTX, AMD RDNA, Apple Metal...). Writing a monolithic compiler directly from each language to each CPU/GPU would require $M \\times N = 80$ separate compilers! Instead, modern compilers like **LLVM/Clang** and **GCC** use a **3-Tier Hourglass Architecture**: (1) $M$ language-specific **Frontends** parse source code into a universal **Intermediate Representation (IR)**; (2) a shared **Middle-End Optimizer** transforms that IR into faster IR; and (3) $N$ target-specific **Backends** lower the optimized IR into native machine code—requiring only **$M + N = 18$** modules!',
        '**Stage 1: Lexical Analysis (The Scanner / Lexer)** reads a raw stream of ASCII/UTF-8 characters (`"y = a * x + 28"`) and groups them into meaningful atomic words called **Tokens** (`IDENT("y")`, `ASSIGN("=")`, `IDENT("a")`, `OP("*")`, `IDENT("x")`, `OP("+")`, `NUM("28")`), stripping out whitespace and comments. Under the hood, every lexer is a **Deterministic Finite Automaton (DFA)**—the exact finite state machine you built in Chapter 12! Starting in `STATE_START`, seeing a letter transitions to `STATE_IN_IDENT` (looping while characters are alphanumeric); seeing a digit transitions to `STATE_IN_NUMBER`.',
        '**Stage 2: Syntax Analysis (The Parser)** takes the flat 1D token list and builds a hierarchical 2D **Abstract Syntax Tree (AST)** (connecting directly to Tree graphs from Chapter 6!). How do we ensure `a + b * c` parses as `a + (b * c)` and never `(a + b) * c`? By layering our **Context-Free Grammar (BNF)** by precedence level: an `Expr` handles lowest-precedence `+`/`-` (`Expr -> Expr + Term`), a `Term` handles higher-precedence `*`/`/` (`Term -> Term * Factor`), and a `Factor` handles highest-precedence literals, identifiers, and parentheses (`Factor -> NUM | IDENT | ( Expr )`). A **Recursive-Descent Parser** turns each grammar rule into a mutually recursive C++/Python function (`parseExpr()` calls `parseTerm()`, which calls `parseFactor()`), automatically placing `*` nodes deeper in the AST than `+` nodes! Finally, **Stage 3: Semantic Analysis** walks the AST with a **Symbol Table** to verify that every variable is declared in scope and that operand types match (inserting explicit promotion nodes like `sitofp` when mixing `int` and `float`).',
      ],
      keyFormulas: [
        {
          label: 'The M + N Compiler Modularity Theorem (Frontend → IR → Backend)',
          latex:
            '\\text{Monolithic Compilers} = M \\times N \\quad \\xrightarrow{\\text{Shared SSA IR}} \\quad \\text{Modular Components} = M + N',
          explanation:
            'Adding a brand-new CPU or GPU architecture requires writing only 1 new Backend from LLVM IR, instantly supporting C++, Rust, Swift, and Julia.',
        },
        {
          label: 'Unambiguous Precedence Grammar for Arithmetic Expressions',
          latex:
            '\\begin{aligned} \\text{Expr} &\\to \\text{Term} \\;\\big(\\; (+ \\mid -)\\; \\text{Term} \\;\\big)^* \\\\ \\text{Term} &\\to \\text{Factor} \\;\\big(\\; (\\times \\mid /)\\; \\text{Factor} \\;\\big)^* \\\\ \\text{Factor} &\\to \\texttt{IDENT} \\mid \\texttt{NUM} \\mid (\\; \\text{Expr} \\;) \\end{aligned}',
          explanation:
            'Higher-precedence operators appear deeper in the grammar hierarchy so they bind tighter in the resulting AST.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve DCTL, OpenFX & GLSL/Metal GPU Shaders',
        headline: 'Every Time You Type a Custom Shader or Color Script, a JIT Compiler Runs Inside Your GPU Driver!',
        body: 'When you write a custom DCTL color transform in DaVinci Resolve or a GLSL/HLSL fragment shader in a game engine, the GPU cannot execute ASCII text. At load time, the shader compiler runs a Lexer -> Recursive-Descent AST Parser -> Semantic Type Checker -> SPIR-V / DXIL SSA IR Optimizer -> GPU ISA Backend to emit raw binary SIMT machine code tailored to your exact RTX, Radeon, or Apple M-series GPU!',
      },
    },
    {
      id: 'ch32-sec2',
      title: '2. Static Single Assignment (SSA) Three-Address IR & Target-Independent Optimizations',
      summary:
        'How LLVM lowers ASTs into Three-Address SSA form with Phi-nodes, and how Constant Folding, Strength Reduction, CSE, LICM, and DCE eliminate redundant work.',
      paragraphs: [
        'Once the AST passes semantic type checking, **Stage 4** lowers the tree via a post-order traversal (Chapter 6!) into **Three-Address Intermediate Representation (IR)**. Each instruction has at most one operator and assigns to a virtual register: `%t1 = mul i32 %a, %x`. Modern optimizing compilers (LLVM, GCC, WebAssembly, SPIR-V) enforce a deceptively simple invariant called **SSA (Static Single Assignment) Form**: **every virtual register is assigned a value at most ONCE in the entire program text!** If C++ source code mutates `x = x + 1; x = x * 2;`, SSA renames each version into distinct immutable values: `%x1 = add i32 %x0, 1` followed by `%x2 = mul i32 %x1, 2`. What if an `if/else` branch assigns `%x_then` on the true path and `%x_else` on the false path? At the merge block in the **Control Flow Graph (CFG)**, SSA places a selector function called a **$\\phi$ (Phi) Node**: `%x_merged = phi i32 [ %x_then, %if_true ], [ %x_else, %if_false ]`.',
        'Why do compiler engineers love SSA? Because when every variable `%t` has a single unique definition site, use-def chains are explicit, turning complex data-flow optimizations (**Stage 5**) into clean, compositional graph passes: (1) **Constant Folding & Constant Propagation**: if both operands of `%t2 = add i32 2, 6` are compile-time constants, the compiler evaluates `2 + 6 = 8` at compile time and replaces every downstream use of `%t2` with `8`; (2) **Algebraic Simplification & Strength Reduction**: replaces algebraic identities (`x + 0 -> x`, `x * 1 -> x`, `x * 0 -> 0`) and replaces expensive multi-cycle operations with cheaper bitwise equivalents from Chapter 1 (`x * 8 -> x << 3`, `u / 16 -> u >> 4`); (3) **Common Subexpression Elimination (CSE)**: if `%t1 = add i32 %x, 1` and later `%t2 = add i32 %x, 1` compute the exact same pure expression, CSE deletes `%t2` and reuses `%t1`!',
        'Rounding out the Middle-End optimizer are two powerhouse passes: (4) **Loop-Invariant Code Motion (LICM)**: if an expression inside a `for (int j=0; j<N; ++j)` loop (like `A[i * N + k]` in our Chapter 29 `ikj` matrix multiply!) does not depend on the loop index `j`, LICM hoists the computation out into the loop pre-header so it executes once instead of $N$ times; and (5) **Dead Code Elimination (DCE)**: in SSA form, if a virtual register `%dead = mul i32 99, 2` has **zero readers** in its use-list (and no observable side effects), DCE deletes the instruction in $O(1)$ time!',
      ],
      keyFormulas: [
        {
          label: 'SSA Single-Assignment Invariant & Phi-Node Merge Function',
          latex:
            '\\forall v \\in V_{\\text{SSA}},\\; |\\text{Def}(v)| = 1, \\qquad v_{\\text{join}} = \\phi(v_{\\text{branch1}},\\, v_{\\text{branch2}})',
          explanation:
            'Every SSA virtual register has exactly one static definition; control-flow merges select between incoming definitions via a phi-node.',
        },
        {
          label: 'Bitwise Strength Reduction Equivalences (Connecting Back to Chapter 1)',
          latex:
            'x \\times 2^k \\;\\xrightarrow{\\text{Strength Red.}}\\; x \\ll k, \\qquad u \\bmod 2^k \\;\\xrightarrow{\\text{Strength Red.}}\\; u \\;\\&\\; (2^k - 1)',
          explanation:
            'Replacing a 3–4 cycle integer multiply or 20-cycle division by a 1-cycle bitwise shift or mask.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects Expressions & PyTorch torch.compile()',
        headline: 'Why Hoisting Loop-Invariant Math Out of Pixel Loops Saves Millions of ALU Cycles',
        body: 'When a 4K pixel shader computes `color * sin(time * 6.28318)` across 8,294,400 pixels, the subexpression `sin(time * 6.28318)` is identical for every pixel in the frame! A compiler’s Loop-Invariant Code Motion (LICM) + Constant Folding pass hoists `sin(time * 6.28318)` out of the pixel kernel into a single scalar uniform calculated once per frame—saving 8.3 million transcendental function evaluations!',
      },
    },
    {
      id: 'ch32-sec3',
      title: '3. Backend Code Generation: Instruction Selection, Chaitin Graph-Coloring Register Allocation, Linking & JIT',
      summary:
        'How the backend maps infinite SSA virtual registers onto finite CPU registers using Graph Theory (Ch. 6), schedules instructions to avoid pipeline hazards (Ch. 28), and links binaries.',
      paragraphs: [
        'After the Middle-End finishes optimizing SSA IR, **Stage 6 (The Backend)** translates IR into real hardware instructions in three steps: first, **Instruction Selection** matches subtrees of the IR against target ISA patterns (for example, matching `add(mul(%a, 4), %b)` into a single x86-64 `lea eax, [rsi + rdi*4]` instruction, or matching `add(mul(a, b), c)` into a single RISC-V/AVX2 Fused Multiply-Add `fmadd.s`). Second, **Instruction Scheduling** reorders independent instructions so that a memory load (`lw`) is separated from its first consumer by unrelated math instructions—eliminating the 1-cycle **Load-Use Pipeline Hazard Stall** we studied in Chapter 28!',
        'Third comes the most famous problem in compiler backends: **Register Allocation**. SSA IR uses an unlimited number of virtual registers (`%v1, %v2, ..., %v500`), Today a real CPU has only $K$ general-purpose registers (e.g., $31$ in RISC-V, $16$ in x86-64). How do we pack hundreds of virtual registers into $K$ physical registers without corrupting values? In 1981, Gregory Chaitin proved that register allocation is literally **Graph $K$-Coloring** (from Chapter 6!): first, we run backward **Liveness Analysis** across the instructions to determine each virtual register’s **Live Range**—the interval from its definition (`DEF`) to its final read (`LAST USE`). Second, we build an undirected **Register Interference Graph $G = (V, E)$**, where each vertex is a virtual register and an edge $(u, v) \\in E$ connects any two virtual registers that are **simultaneously live at the same instruction**. Two connected nodes *interfere* and CANNOT share the same physical CPU register! If the graph’s chromatic number $\\chi(G) \\le K$, we assign each color $0..K-1$ to a physical register (`t0, t1, ...`) with zero RAM overhead. If a dense clique causes $\\chi(G) > K$, the allocator picks a victim node and emits a **Register Spill**—storing it to the **Stack Frame** (`sw t0, -4(sp)` from Chapter 16!) and reloading it (`lw`) when needed.',
        'Finally, the **Assembler** encodes mnemonic instructions into 32-bit binary machine words inside an object file (`.o` ELF/COFF) containing a relocation table for unresolved external symbols, and the **Linker (`ld` / `lld`)** stitches multiple `.o` files and libraries together, patching final virtual addresses (`jal` / `call` offsets) into an executable binary that the OS Virtual Memory loader (Chapter 31!) maps into RAM via `mmap`!',
      ],
      keyFormulas: [
        {
          label: 'Backward Data-Flow Liveness Equations (per Instruction i)',
          latex:
            '\\text{LiveIn}[i] = \\text{Use}[i] \\cup \\Big(\\text{LiveOut}[i] \\setminus \\text{Def}[i]\\Big), \\qquad \\text{LiveOut}[i] = \\bigcup_{s \\in \\text{succ}(i)} \\text{LiveIn}[s]',
          explanation:
            'A variable is live entering instruction i if instruction i reads it, OR if it is live leaving instruction i and instruction i does not overwrite it.',
        },
        {
          label: 'Interference Graph Edge Condition & Chaitin K-Colorability Criterion',
          latex:
            '(u, v) \\in E \\iff \\exists i:\\; \\{u, v\\} \\subseteq \\text{LiveOut}[i], \\qquad \\chi(G) \\le K \\implies \\text{Zero Stack Spills}',
          explanation:
            'The minimum number of physical registers required to avoid stack spilling equals the size of the largest simultaneously-live clique (for interval graphs, ω(G) = χ(G)).',
        },
      ],
      realWorldCallout: {
        domain: 'Track A Synthesis: How Every Chapter (Ch. 1–32) Fits Together',
        headline: 'From a Single C++ Line to Transistors Firing in Silicon',
        body: 'Trace what happens when you write `C[i*N + j] += A[i*N + k] * B[k*N + j];` in C++20: (1) The Compiler (Ch. 32) parses the AST, hoists `A[i*N+k]` via LICM, auto-vectorizes into 8-wide AVX2 SIMD FMA instructions (Ch. 17, 30), and colors registers via Graph Theory (Ch. 6); (2) The OS loader (Ch. 31) maps the ELF binary into 4 KB Virtual Pages translated by the TLB; (3) The Row-Major unit stride hits 93.75% in the 64-byte L1 SRAM Cache (Ch. 29); (4) The 5-Stage/Superscalar Pipeline (Ch. 28) predicts the loop branch via a 2-Bit Saturating FSM (Ch. 12) and forwards results across pipeline registers (Ch. 13–16); and (5) The ALU’s CMOS logic gates and Two’s Complement adders (Ch. 1, 2, 10, 11) flip voltages in 0.25 nanoseconds!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch32-ex1',
      title: 'Example 1: DFA Tokenization, Precedence AST & Three-Address SSA Lowering',
      sourceStyle: 'Dragon Book (Aho, Lam, Sethi, Ullman) / MIT 6.035',
      problemStatement:
        'Consider the high-level statement: `y = a * (b + c * 4) - d`. (a) Write the exact sequence of tokens emitted by the Lexer. (b) Show the parenthesized structure of the Abstract Syntax Tree (AST) enforcing standard operator precedence (`( )` $>$ `*` $>$ `+`,`-`). (c) Lower the AST via post-order traversal into unoptimized Three-Address SSA Intermediate Representation (`%t1, %t2, ...`).',
      givenData: [
        'Input source string: "y = a * (b + c * 4) - d"',
        'Precedence hierarchy: Parentheses > Multiplication (*) > Addition/Subtraction (+, -)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Lexical Analysis (11 Tokens)',
          explanation:
            'The DFA scanner emits 11 typed tokens, discarding whitespace.',
          latex:
            '[\\texttt{IDENT}(y),\\, \\texttt{ASSIGN}(=),\\, \\texttt{IDENT}(a),\\, \\texttt{OP}(*),\\, \\texttt{LPAREN},\\, \\texttt{IDENT}(b),\\, \\texttt{OP}(+),\\, \\texttt{IDENT}(c),\\, \\texttt{OP}(*),\\, \\texttt{NUM}(4),\\, \\texttt{RPAREN},\\, \\texttt{OP}(-),\\, \\texttt{IDENT}(d)]',
        },
        {
          stepTitle: 'Step 2: Recursive-Descent Precedence AST',
          explanation:
            'Inside the parentheses `(b + c * 4)`, multiplication `c * 4` binds tighter than `+`. That parenthesized sum then becomes the right child of `a * (...)`, which in turn becomes the left child of the root subtraction `(...) - d`.',
          latex:
            '\\text{AST} = \\texttt{Assign}\\Big(y,\\; \\texttt{Sub}\\big(\\texttt{Mul}(a,\\, \\texttt{Add}(b,\\, \\texttt{Mul}(c, 4))),\\; d\\big)\\Big)',
        },
        {
          stepTitle: 'Step 3: Post-Order Lowering to Three-Address SSA IR',
          explanation:
            'Visit children before parents, emitting a fresh SSA virtual register `%t1..%t4` for each interior operator node.',
          latex:
            '\\begin{aligned} \\%t_1 &= \\texttt{mul i32 } \\%c,\\; 4 \\\\ \\%t_2 &= \\texttt{add i32 } \\%b,\\; \\%t_1 \\\\ \\%t_3 &= \\texttt{mul i32 } \\%a,\\; \\%t_2 \\\\ \\%y   &= \\texttt{sub i32 } \\%t_3,\\; \\%d \\end{aligned}',
        },
      ],
      finalAnswer:
        '4 SSA IR instructions: %t1 = c * 4; %t2 = b + %t1; %t3 = a * %t2; %y = %t3 - d.',
      takeaway:
        'And if the optimizer enables Strength Reduction on `%t1 = mul i32 %c, 4`, it immediately rewrites `%t1` to `%t1 = shl i32 %c, 2`!',
    },
    {
      id: 'ch32-ex2',
      title: 'Example 2: Chaining Constant Folding, Strength Reduction, CSE & Dead Code Elimination',
      sourceStyle: 'LLVM Middle-End Pass Pipeline Analysis',
      problemStatement:
        'An unoptimized frontend lowers a function body into the following 7-instruction SSA basic block (where only `%out` is returned at the end of the function):\n`%t1 = add i32 3, 5`\n`%t2 = add i32 %x, %t1`\n`%t3 = mul i32 %t2, 8`\n`%t4 = add i32 %x, 8`\n`%t5 = mul i32 %t4, 8`\n`%t6 = mul i32 %y, 99`\n`%out = add i32 %t3, %t5`\nApply (1) Constant Folding & Propagation, (2) Common Subexpression Elimination (CSE), (3) Strength Reduction, and (4) Dead Code Elimination (DCE) to reduce this 7-instruction block to its minimal optimized form.',
      givenData: [
        'Initial SSA block = 7 instructions (%t1 through %out)',
        'Only %out is live on exit from the basic block',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Constant Folding & Propagation on %t1',
          explanation:
            '`%t1 = add i32 3, 5` folds at compile time to constant `8`. Propagating `%t1 -> 8` rewrites `%t2` into `%t2 = add i32 %x, 8` (and `%t1` becomes dead).',
          latex:
            '\\%t_1 \\to 8 \\implies \\%t_2 = \\texttt{add i32 } \\%x,\\; 8',
        },
        {
          stepTitle: 'Step 2: Common Subexpression Elimination (CSE) on %t4 and %t5',
          explanation:
            'Now `%t4 = add i32 %x, 8` is identical to `%t2 = add i32 %x, 8`! CSE replaces `%t4` with `%t2`. That turns `%t5 = mul i32 %t4, 8` into `mul i32 %t2, 8`, which is identical to `%t3`! CSE replaces `%t5` with `%t3`.',
          latex:
            '\\%t_4 \\to \\%t_2, \\quad \\%t_5 \\to \\%t_3 \\implies \\%\\text{out} = \\texttt{add i32 } \\%t_3,\\; \\%t_3',
        },
        {
          stepTitle: 'Step 3: Strength Reduction & Dead Code Elimination (DCE)',
          explanation:
            '`%t6 = mul i32 %y, 99` has zero readers -> eliminated by DCE! Moreover, `%t3 = mul i32 %t2, 8` is strength-reduced to `%t3 = shl i32 %t2, 3`, and `%out = %t3 + %t3 = %t3 * 2 = (%t2 << 3) << 1` combines into a single shift `%out = shl i32 %t2, 4`!',
          latex:
            '\\begin{aligned} \\%t_2 &= \\texttt{add i32 } \\%x,\\; 8 \\\\ \\%\\text{out} &= \\texttt{shl i32 } \\%t_2,\\; 4 \\quad (\\text{since } 2 \\times 8(x+8) = 16(x+8) = (x+8) \\ll 4) \\end{aligned}',
        },
      ],
      finalAnswer:
        'The 7-instruction block collapses to just 2 fast instructions (zero multiplies!): %t2 = add i32 %x, 8; %out = shl i32 %t2, 4.',
      takeaway:
        'Notice how Constant Folding unlocked CSE! That is why production compilers run optimization passes in an iterative pipeline: one pass exposes opportunities for the next.',
    },
    {
      id: 'ch32-ex3',
      title: 'Example 3: Backward Liveness Analysis, Interference Graph & Chaitin Register Allocation',
      sourceStyle: 'Chaitin (1981) / Stanford CS143 Register Allocation',
      problemStatement:
        'Consider the 6-instruction basic block from Tab 2 of the Compiler Lab:\n`I1: %v1 = load [a]`\n`I2: %v2 = add %v1, 4`\n`I3: %v3 = mul %v1, %v2`\n`I4: %v4 = sub %v3, %v1` (last use of `%v1` and `%v3`)\n`I5: %v5 = add %v2, %v4` (last use of `%v2`)\n`I6: ret %v5, %v4` (last use of `%v4` and `%v5`)\n(a) Determine the Live Range `[Def, LastUse]` of each virtual register `%v1`–`%v5`. (b) List all edges of the Interference Graph $G = (V, E)$ and find its chromatic number $\\chi(G)$. (c) Construct a valid assignment of physical registers using $K = 3$ physical registers (`t0, t1, t2`) with zero stack spills.',
      givenData: [
        '5 SSA virtual registers: %v1, %v2, %v3, %v4, %v5 across instructions I1..I6',
        'Two variables interfere iff their live intervals overlap at any instruction boundary',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Exact Live Intervals [Def .. LastUse]',
          explanation:
            'Inspect where each virtual register is defined and where it is read for the final time.',
          latex:
            '\\%v_1: [1..4], \\quad \\%v_2: [2..5], \\quad \\%v_3: [3..4], \\quad \\%v_4: [4..6], \\quad \\%v_5: [5..6]',
        },
        {
          stepTitle: 'Step 2: Build Interference Graph Edges & Find Max Clique ω(G) = χ(G)',
          explanation:
            'After `I3` (entering `I4`), `%v1`, `%v2`, and `%v3` are all simultaneously live! After `I4` (entering `I5`), `%v2` and `%v4` are simultaneously live. After `I5` (entering `I6`), `%v4` and `%v5` are simultaneously live.',
          latex:
            'E = \\big\\{(\\%v_1, \\%v_2),\\, (\\%v_1, \\%v_3),\\, (\\%v_2, \\%v_3),\\, (\\%v_2, \\%v_4),\\, (\\%v_4, \\%v_5)\\big\\} \\implies \\text{Clique } \\{\\%v_1,\\%v_2,\\%v_3\\} \\implies \\chi(G) = 3',
        },
        {
          stepTitle: 'Step 3: 3-Color the Interference Graph into Physical Registers {t0, t1, t2}',
          explanation:
            'Assign `t0, t1, t2` to the triangle `%v1, %v2, %v3`. Once `%v1` and `%v3` die at `I4`, their physical registers (`t0` and `t2`) can be immediately reused for `%v4` and `%v5`!',
          latex:
            '\\text{Color}(\\%v_1) = \\texttt{t0}, \\quad \\text{Color}(\\%v_2) = \\texttt{t1}, \\quad \\text{Color}(\\%v_3) = \\texttt{t2}, \\quad \\text{Color}(\\%v_4) = \\texttt{t0}, \\quad \\text{Color}(\\%v_5) = \\texttt{t2}',
        },
      ],
      finalAnswer:
        '(a) Live ranges: %v1[1..4], %v2[2..5], %v3[3..4], %v4[4..6], %v5[5..6]; (b) 5 edges with max clique {%v1,%v2,%v3} -> χ(G) = 3; (c) Allocation: %v1->t0, %v2->t1, %v3->t2, %v4->t0, %v5->t2 (0 spills!).',
      takeaway:
        'If the target CPU only had K = 2 registers available, coloring the triangle {%v1, %v2, %v3} is mathematically impossible—forcing the compiler to spill 1 variable to the stack!',
    },
    {
      id: 'ch32-ex4',
      title: 'Example 4: Converting Mutable If/Else Code into SSA Form with a Phi (φ) Node',
      sourceStyle: 'Cytron et al. (1991) SSA Construction / MIT 6.035',
      problemStatement:
        'Convert the following mutable C-style code fragment into valid **Static Single Assignment (SSA)** form by renaming every assignment to a unique virtual register (`%x0, %x1, ...`) and inserting a `$\\phi$-node` at the control-flow join block `merge`:\n`int x = a + 1;`\n`if (x > 10) { x = x * 2; } else { x = x + 5; }`\n`int y = x + 3;`',
      givenData: [
        'Initial mutable variable x is assigned 3 separate times in the source code',
        'Control Flow Graph (CFG) has 4 basic blocks: entry, if_then, if_else, and merge',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Rename Entry Block Definition to %x0',
          explanation:
            'In the `entry` basic block, the first assignment creates `%x0`, and the branch condition tests `%x0 > 10`.',
          latex:
            '\\texttt{entry: } \\%x_0 = \\texttt{add i32 } \\%a,\\; 1; \\quad \\texttt{bgt } \\%x_0,\\, 10,\\, \\texttt{if\\_then},\\, \\texttt{if\\_else}',
        },
        {
          stepTitle: 'Step 2: Rename Each Branch Assignment to Distinct SSA Names (%x1 and %x2)',
          explanation:
            'The `if_then` block defines `%x1` from `%x0`, while the `if_else` block defines `%x2` from `%x0`.',
          latex:
            '\\texttt{if\\_then: } \\%x_1 = \\texttt{shl i32 } \\%x_0,\\; 1 \\qquad \\texttt{if\\_else: } \\%x_2 = \\texttt{add i32 } \\%x_0,\\; 5',
        },
        {
          stepTitle: 'Step 3: Join %x1 and %x2 at the Merge Block Using a Phi (φ) Node',
          explanation:
            'At the top of the `merge` basic block, insert `%x3 = phi(...)` to select `%x1` if control arrived from `if_then` or `%x2` if control arrived from `if_else`.',
          latex:
            '\\texttt{merge: } \\%x_3 = \\phi\\big([\\%x_1,\\, \\texttt{if\\_then}],\\; [\\%x_2,\\, \\texttt{if\\_else}]\\big); \\quad \\%y_0 = \\texttt{add i32 } \\%x_3,\\; 3',
        },
      ],
      finalAnswer:
        'entry: %x0 = a + 1; if_then: %x1 = %x0 << 1; if_else: %x2 = %x0 + 5; merge: %x3 = phi([%x1, if_then], [%x2, if_else]); %y0 = %x3 + 3.',
      takeaway:
        'Every single virtual register (%x0, %x1, %x2, %x3, %y0) is now assigned exactly ONCE in the entire program!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 End-to-End Mini Expression Compiler (Lexer → AST → Optimizer → RISC-V)',
      filename: 'mini_math_to_riscv_compiler.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 mini_math_to_riscv_compiler.cpp -o mini_cc',
      code: `#include <iostream>
#include <string>
#include <vector>
#include <memory>
#include <cctype>

struct ASTNode {
    std::string op; // "+", "*", "NUM", "VAR"
    int num_val = 0;
    std::string var_name;
    std::unique_ptr<ASTNode> left, right;
};

// Constant-Folding + Strength-Reduction AST Optimizer Pass
std::unique_ptr<ASTNode> optimize_ast(std::unique_ptr<ASTNode> node) {
    if (!node) return nullptr;
    node->left  = optimize_ast(std::move(node->left));
    node->right = optimize_ast(std::move(node->right));

    // 1. Constant Folding: NUM op NUM -> NUM
    if (node->left && node->right &&
        node->left->op == "NUM" && node->right->op == "NUM") {
        int a = node->left->num_val, b = node->right->num_val;
        int res = (node->op == "+") ? (a + b) : (a * b);
        return std::make_unique<ASTNode>(ASTNode{"NUM", res, "", nullptr, nullptr});
    }
    // 2. Strength Reduction: X * 8 -> X << 3
    if (node->op == "*" && node->right && node->right->op == "NUM" &&
        node->right->num_val == 8) {
        node->op = "<<";
        node->right->num_val = 3;
    }
    return node;
}

// Post-Order SSA IR & RISC-V Assembly Code Generator
int reg_counter = 0;
std::string emit_riscv(const ASTNode* node) {
    if (node->op == "VAR") return node->var_name;
    if (node->op == "NUM") return std::to_string(node->num_val);

    std::string lhs = emit_riscv(node->left.get());
    std::string rhs = emit_riscv(node->right.get());
    std::string dst = "t" + std::to_string(reg_counter++);

    if (node->op == "+")  std::cout << "  add   " << dst << ", " << lhs << ", " << rhs << "\\n";
    if (node->op == "*")  std::cout << "  mul   " << dst << ", " << lhs << ", " << rhs << "\\n";
    if (node->op == "<<") std::cout << "  slli  " << dst << ", " << lhs << ", " << rhs << "  # Strength Reduced!\\n";
    return dst;
}

int main() {
    // Construct AST for: (a0 * a1) + ((2 + 6) * a2)
    auto two = std::make_unique<ASTNode>(ASTNode{"NUM", 2, "", nullptr, nullptr});
    auto six = std::make_unique<ASTNode>(ASTNode{"NUM", 6, "", nullptr, nullptr});
    auto sum_2_6 = std::make_unique<ASTNode>(ASTNode{"+", 0, "", std::move(two), std::move(six)});

    auto a0 = std::make_unique<ASTNode>(ASTNode{"VAR", 0, "a0", nullptr, nullptr});
    auto a1 = std::make_unique<ASTNode>(ASTNode{"VAR", 0, "a1", nullptr, nullptr});
    auto a2 = std::make_unique<ASTNode>(ASTNode{"VAR", 0, "a2", nullptr, nullptr});

    auto mul_ax = std::make_unique<ASTNode>(ASTNode{"*", 0, "", std::move(a0), std::move(a1)});
    auto mul_8b = std::make_unique<ASTNode>(ASTNode{"*", 0, "", std::move(a2), std::move(sum_2_6)});
    auto root   = std::make_unique<ASTNode>(ASTNode{"+", 0, "", std::move(mul_ax), std::move(mul_8b)});

    std::cout << "=== EMITTED OPTIMIZED RISC-V ASSEMBLY FOR: a0*a1 + (2+6)*a2 ===\\n";
    auto opt_root = optimize_ast(std::move(root));
    std::string final_reg = emit_riscv(opt_root.get());
    std::cout << "  mv    a0, " << final_reg << "\\n  ret\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '15-33',
          title: 'Bottom-Up Recursive AST Optimization Pass',
          explanation:
            'By optimizing `node->left` and `node->right` first (post-order), `2 + 6` folds into `NUM(8)` *before* the parent `*` node is inspected—allowing the parent `*` node to immediately trigger Strength Reduction (`* 8 -> << 3`)!',
        },
        {
          lines: '37-50',
          title: 'Post-Order SSA Register Allocation & Instruction Emission',
          explanation:
            'Walking the optimized AST in post-order evaluates leaves first and emits a single RISC-V instruction (`mul`, `slli`, `add`) for each interior operator node.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'LLVM SSA IR Lowering to RISC-V, x86-64 & 32-Bit Hex Machine Code',
      filename: 'llvm_ssa_to_machine_code.s',
      compilerNotes: 'Side-by-Side: Unoptimized LLVM IR -> Optimized SSA IR -> RISC-V & x86-64 Machine Code',
      code: `# ============================================================================
# 1. UNOPTIMIZED LLVM-STYLE SSA IR (From AST of: t=(x+1)*4; u=(x+1)*4+y; dead=99*2)
# ============================================================================
# define i32 @compute(i32 %x, i32 %y) {
# entry:
#   %t1   = add i32 %x, 1
#   %t    = mul i32 %t1, 4
#   %t2   = add i32 %x, 1          ; Redundant duplicate of %t1!
#   %t3   = mul i32 %t2, 4         ; Redundant duplicate of %t!
#   %u    = add i32 %t3, %y
#   %dead = mul i32 99, 2          ; Dead store (0 uses)!
#   ret i32 %u
# }

# ============================================================================
# 2. OPTIMIZED SSA IR (After CSE + Strength Reduction + Dead Code Elimination)
# ============================================================================
# define i32 @compute(i32 %x, i32 %y) {
# entry:
#   %t1 = add i32 %x, 1
#   %t  = shl i32 %t1, 2           ; Strength Reduced * 4 -> << 2
#   %u  = add i32 %t, %y           ; CSE reused %t; DCE deleted %dead!
#   ret i32 %u
# }

# ============================================================================
# 3. FINAL BACKEND MACHINE CODE (RISC-V RV32I + 32-Bit Hex Encoding & x86-64)
# ============================================================================
compute_riscv:
    addi    t0, a0, 1              # [0x00150293] %t1 = x + 1
    slli    t0, t0, 2              # [0x00229293] %t  = %t1 << 2 (Chaitin reused t0!)
    add     a0, t0, a1             # [0x00B28533] %u  = %t + y
    ret                            # [0x00008067] jalr x0, ra, 0

compute_x86_64:
    lea     eax, [rdi + 1]         # %t1 = x + 1
    shl     eax, 2                 # %t  = %t1 << 2
    add     eax, esi               # %u  = %t + y
    ret`,
      annotations: [
        {
          lines: '18-24',
          title: '6 Instructions Collapsed to 3 via CSE + Strength Reduction + DCE',
          explanation:
            'Common Subexpression Elimination removes `%t2` and `%t3`, Dead Code Elimination removes `%dead`, and Strength Reduction turns `mul 4` into `shl 2`.',
        },
        {
          lines: '30-32',
          title: 'Live-Range Coalescing in Physical Register t0',
          explanation:
            'Because `%t1`’s live range ends at the very instruction where `%t` is defined (`slli`), Chaitin’s register allocator assigns both `%t1` and `%t` to the exact same physical register `t0`!',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python Recursive-Descent Compiler & Chaitin Graph-Coloring Allocator',
      filename: 'compiler_and_graph_coloring.py',
      compilerNotes: 'Run with: python3 compiler_and_graph_coloring.py',
      code: `from typing import Dict, List, Set, Tuple

def chaitin_register_coloring(
    intervals: Dict[str, Tuple[int, int]], k_phys_regs: int
) -> Dict[str, str]:
    """Builds the Register Interference Graph from [def, last_use] intervals and K-colors it."""
    vars_list = list(intervals.keys())
    adj: Dict[str, Set[str]] = {v: set() for v in vars_list}

    for i in range(len(vars_list)):
        for j in range(i + 1, len(vars_list)):
            u, v = vars_list[i], vars_list[j]
            u_def, u_end = intervals[u]
            v_def, v_end = intervals[v]
            # Two SSA registers interfere if their live intervals overlap
            if u_def < v_end and v_def < u_end:
                adj[u].add(v)
                adj[v].add(u)

    allocation: Dict[str, str] = {}
    for v in vars_list:
        neighbor_colors = {allocation[nbr] for nbr in adj[v] if nbr in allocation}
        assigned = "SPILL_TO_STACK"
        for reg_idx in range(k_phys_regs):
            reg_name = f"t{reg_idx}"
            if reg_name not in neighbor_colors:
                assigned = reg_name
                break
        allocation[v] = assigned
    return allocation

if __name__ == "__main__":
    live_intervals = {
        "%v1": (1, 4),
        "%v2": (2, 5),
        "%v3": (3, 4),
        "%v4": (4, 6),
        "%v5": (5, 6),
    }
    for K in (2, 3):
        alloc = chaitin_register_coloring(live_intervals, k_phys_regs=K)
        print(f"K = {K} Physical Registers -> Allocation: {alloc}")`,
      annotations: [
        {
          lines: '15-18',
          title: 'Exact Live-Range Overlap Criterion (u_def < v_end and v_def < u_end)',
          explanation:
            'If `%v1` is live on `[1, 4]` and `%v4` is defined at `4` (`[4, 6]`), `%v1`’s last read happens right as `%v4` is written—so they do NOT interfere and can share physical register `t0`!',
        },
        {
          lines: '39-41',
          title: 'Spill Verification at K=2 vs. Zero-Spill Coloring at K=3',
          explanation:
            'Running with `K=2` prints `SPILL_TO_STACK` for `%v3`, while `K=3` cleanly colors all 5 virtual registers into `t0, t1, t2`.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch32-q1',
      number: 1,
      title: 'The M + N Compiler Architecture Advantage',
      category: '3-Tier Compiler Architecture (Frontend → IR → Backend)',
      prompt:
        'Suppose an organization supports $M = 12$ high-level programming/shader languages and $N = 10$ hardware CPU/GPU architectures. How many total compiler modules ($M + N$) are needed using a shared **Intermediate Representation (IR)** like LLVM IR, compared to writing $M \\times N$ direct monolithic compilers? Enter as `ModularCount,MonolithicCount` (e.g., `22,120`).',
      placeholder: 'e.g., 22,120',
      expectedKeywords: ['22', '120'],
      acceptedAnswers: ['22,120', '22, 120', '22 and 120'],
      hint1: {
        title: 'Compare M + N Against M × N',
        nudge:
          'With a shared IR, you write $M = 12$ Frontends (Source $\\to$ IR) and $N = 10$ Backends (IR $\\to$ Machine Code).',
      },
      hint2: {
        title: 'Calculate Both Numbers',
        skeleton: 'Modular = 12 + 10; Monolithic = 12 * 10.',
        latex: 'M + N = 12 + 10 = 22, \\qquad M \\times N = 12 \\times 10 = 120',
      },
      fullSolution: {
        explanation:
          'A shared IR requires only $12$ frontends plus $10$ backends $= 22$ modules, compared to $12 \\times 10 = 120$ direct source-to-target compilers.',
        latex: '(M + N,\\, M \\times N) = (22,\\, 120)',
        finalValue: '22,120',
      },
    },
    {
      id: 'ch32-q2',
      number: 2,
      title: 'Operator Precedence in an Abstract Syntax Tree (AST)',
      category: 'Recursive-Descent Parsing & AST Structure',
      prompt:
        'In the Abstract Syntax Tree (AST) for the expression `a + b * c`, which operator (`+` or `*`) sits **closer to the root** (evaluated last), and which sits **deeper as a child** (evaluated first)? Enter as `RootOp,ChildOp` (e.g., `+,*`).',
      placeholder: 'e.g., +,*',
      expectedKeywords: ['+,*'],
      acceptedAnswers: ['+,*', '+, *', '+ and *'],
      hint1: {
        title: 'Bottom-Up Post-Order AST Evaluation',
        nudge:
          'In an AST, deeper child nodes are evaluated *first* and pass their results upward to their parent node!',
        labActionLabel: 'Inspect Stage 2 AST in Tab 1',
      },
      hint2: {
        title: 'Higher Precedence = Deeper in the Tree',
        skeleton: 'Because b * c must be computed before adding a, * is the child node and + is the root node.',
        latex: '\\text{AST} = \\texttt{Add}\\big(a,\\; \\texttt{Mul}(b, c)\\big)',
      },
      fullSolution: {
        explanation:
          'Because post-order traversal evaluates children before parents, the higher-precedence operator `*` sits **deeper as a child**, while the lower-precedence operator `+` sits at the **root**.',
        latex: '(\\text{Root},\\, \\text{Child}) = (+,\\, *)',
        finalValue: '+,*',
      },
    },
    {
      id: 'ch32-q3',
      number: 3,
      title: 'Static Single Assignment (SSA) Control-Flow Merge Operator',
      category: 'Static Single Assignment (SSA) IR',
      prompt:
        'In Static Single Assignment (SSA) form, if an `if/else` branch defines `%x1` in the `then`-block and `%x2` in the `else`-block, what special SSA function/node is placed at the top of the `merge` basic block to select between `%x1` and `%x2` based on which branch executed?',
      placeholder: 'e.g., phi (or phi node)',
      expectedKeywords: ['phi'],
      acceptedAnswers: ['phi', 'phi node', 'phi function', 'φ', 'phi-node'],
      hint1: {
        title: 'Named After a Greek Letter',
        nudge:
          'In LLVM IR it is written `%x3 = phi i32 [ %x1, %then ], [ %x2, %else ]`.',
      },
      hint2: {
        title: '3-Letter Greek Name',
        skeleton: 'Starts with "ph...".',
        latex: '\\%x_3 = \\phi(\\%x_1,\\, \\%x_2)',
      },
      fullSolution: {
        explanation:
          'A **$\\phi$ (Phi) node** (`phi` instruction in LLVM IR) sits at control-flow merge points to select the incoming SSA value corresponding to the predecessor basic block taken at runtime.',
        latex: '\\phi\\text{-node (Phi function)}',
        finalValue: 'phi node',
      },
    },
    {
      id: 'ch32-q4',
      number: 4,
      title: 'Identifying Compiler Optimization Passes (Strength Reduction & CSE)',
      category: 'Middle-End SSA Optimization Passes',
      prompt:
        'Name the two compiler optimization passes that perform: (1) rewriting integer multiplication `x * 16` into a 1-cycle bitwise shift `x << 4`, and (2) detecting that `%t1 = a + b` and `%t2 = a + b` compute the exact same value and reusing `%t1` instead of recomputing `%t2`.',
      placeholder: 'e.g., Strength Reduction, Common Subexpression Elimination (CSE)',
      expectedKeywords: ['strength reduction', 'cse'],
      acceptedAnswers: [
        'strength reduction, cse',
        'strength reduction, common subexpression elimination',
        'strength reduction and cse',
      ],
      hint1: {
        title: 'Check the 4 Optimizer Checkboxes in Tab 1',
        nudge:
          'Replacing an expensive operation (`*`) with a cheaper equivalent (`<<`) reduces operator "strength"; eliminating a duplicate subexpression is abbreviated CSE.',
        labActionLabel: 'Toggle Optimizer Passes in Tab 1',
      },
      hint2: {
        title: 'Exact Pass Names',
        skeleton: '(1) Strength Reduction, (2) Common Subexpression Elimination (CSE).',
        latex: '(1)\\text{ Strength Reduction}, \\qquad (2)\\text{ Common Subexpression Elimination (CSE)}',
      },
      fullSolution: {
        explanation:
          '(1) **Strength Reduction** replaces expensive operations like multiplication/division by powers of two with fast bitwise shifts; (2) **Common Subexpression Elimination (CSE)** eliminates redundant duplicate computations.',
        latex: '\\text{Strength Reduction, Common Subexpression Elimination (CSE)}',
        finalValue: 'Strength Reduction, CSE',
      },
    },
    {
      id: 'ch32-q5',
      number: 5,
      title: 'Chaitin Graph-Coloring Register Allocation & Minimum Physical Registers',
      category: 'Liveness Analysis & Interference Graph Coloring',
      prompt:
        'In a basic block, four virtual registers have the following live intervals `[Def .. LastUse]`: `%v1: [1..5]`, `%v2: [2..6]`, `%v3: [3..5]`, and `%v4: [4..6]`. At instruction 4, ALL FOUR variables are simultaneously live (`{ %v1, %v2, %v3, %v4 }` form a 4-clique $K_4$ in the Interference Graph). What is the minimum number of physical CPU registers $K$ required to allocate this block with **zero stack spills**?',
      placeholder: 'e.g., 4',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', 'k=4', '4 registers'],
      hint1: {
        title: 'Chromatic Number of a 4-Clique K₄',
        nudge:
          'Every pair of variables in `{ %v1, %v2, %v3, %v4 }` overlaps at instruction 4, so every node is connected to every other node by an interference edge!',
        labActionLabel: 'Test Graph Coloring in Tab 2',
      },
      hint2: {
        title: 'Graph Coloring Rule',
        skeleton: 'A clique of size 4 requires 4 distinct colors (physical registers).',
        latex: '\\chi(K_4) = 4 \\implies K_{\\min} = 4\\text{ physical registers}',
      },
      fullSolution: {
        explanation:
          'Because all 4 virtual registers are simultaneously live at instruction 4, they form a complete graph $K_4$ in the Interference Graph. No two can share a register, so at least **$K = 4$** physical registers are required to avoid spilling to the stack.',
        latex: 'K_{\\min} = \\chi(K_4) = 4',
        finalValue: '4',
      },
    },
    {
      id: 'ch32-q6',
      number: 6,
      title: 'Ahead-of-Time (AOT) vs. Just-in-Time (JIT) Compilation in Shaders & V8',
      category: 'AOT, Linking & JIT Compilation',
      prompt:
        'When `g++ -O3` compiles C++ source code into an executable binary before the user ever runs the program, it is called **AOT (Ahead-of-Time)** compilation. What is the 3-letter acronym for compiling code **at runtime** right before execution (as used by GPU shader drivers in DaVinci Resolve, PyTorch `torch.compile`, and the V8 JavaScript engine)?',
      placeholder: 'e.g., JIT',
      expectedKeywords: ['jit', 'just-in-time'],
      acceptedAnswers: ['jit', 'just-in-time', 'just in time'],
      hint1: {
        title: 'Compiled "Just in Time" at Runtime',
        nudge:
          'Contrasts with AOT (Ahead-of-Time).',
      },
      hint2: {
        title: '3-Letter Acronym',
        skeleton: 'J _ T (Just-In-Time).',
        latex: '\\text{JIT (Just-In-Time Compilation)}',
      },
      fullSolution: {
        explanation:
          '**JIT (Just-In-Time)** compilation translates intermediate bytecode or shader source (SPIR-V, DCTL, GLSL, JavaScript) into native CPU/GPU machine instructions dynamically at runtime.',
        latex: '\\text{JIT}',
        finalValue: 'JIT',
      },
    },
  ],
  miniProject: {
    title: 'End-to-End Mini Math-to-RISC-V Compiler with SSA Optimizer & Graph Colorer',
    tagline:
      'Build a working Lexer, Recursive-Descent AST Parser, Constant-Folding/Strength-Reduction SSA Optimizer, and RISC-V Code Generator.',
    overview:
      'Write a self-contained Python or C++20 compiler that accepts arithmetic expressions with variables and parentheses (e.g., `a * x + (2 + 6) * b`), prints the Token Stream, builds the precedence-correct AST, applies Constant Folding and Strength Reduction (`* 2^k -> slli`), emits SSA Three-Address IR, colors virtual registers via Chaitin’s Interference Graph algorithm, and outputs executable RISC-V assembly.',
    specifications: [
      'Implement a DFA Lexer and Recursive-Descent Parser supporting `+`, `-`, `*`, parentheses `( )`, integer literals, and variable identifiers with strict `*` over `+`/`-` precedence.',
      'Implement a bottom-up AST/IR optimization pass that folds constant subtrees (`2 + 6 -> 8`), simplifies algebraic identities (`+ 0`, `* 1`), and strength-reduces power-of-two multiplications (`* 2^k -> << k`).',
      'Compute live intervals `[def, last_use]` for all emitted SSA temporaries, build the Interference Graph, assign physical registers `t0..tK`, and verify that evaluating the emitted RISC-V instructions matches the source formula on test inputs.',
    ],
    cppStarterCode: `#include <iostream>
#include <string>
#include <memory>

struct Node {
    std::string kind; // "NUM", "VAR", "+", "*", "<<"
    int val = 0;
    std::string name;
    std::unique_ptr<Node> l, r;
};

std::unique_ptr<Node> fold_and_reduce(std::unique_ptr<Node> n) {
    if (!n) return nullptr;
    n->l = fold_and_reduce(std::move(n->l));
    n->r = fold_and_reduce(std::move(n->r));
    if (n->l && n->r && n->l->kind == "NUM" && n->r->kind == "NUM") {
        int res = (n->kind == "+") ? (n->l->val + n->r->val) : (n->l->val * n->r->val);
        return std::make_unique<Node>(Node{"NUM", res, "", nullptr, nullptr});
    }
    if (n->kind == "*" && n->r && n->r->kind == "NUM" && n->r->val == 4) {
        n->kind = "<<";
        n->r->val = 2;
    }
    return n;
}

int main() {
    auto n1 = std::make_unique<Node>(Node{"NUM", 1, "", nullptr, nullptr});
    auto n3 = std::make_unique<Node>(Node{"NUM", 3, "", nullptr, nullptr});
    auto sum = std::make_unique<Node>(Node{"+", 0, "", std::move(n1), std::move(n3)});
    auto x = std::make_unique<Node>(Node{"VAR", 0, "x", nullptr, nullptr});
    auto root = std::make_unique<Node>(Node{"*", 0, "", std::move(x), std::move(sum)});
    auto opt = fold_and_reduce(std::move(root));
    std::cout << "Optimized Root Op: " << opt->kind << " shift=" << opt->r->val << "\\n";
    return 0;
}`,
    pythonStarterCode: `from dataclasses import dataclass
from typing import Optional, List

@dataclass
class AST:
    op: str
    val: Optional[str] = None
    left: Optional['AST'] = None
    right: Optional['AST'] = None

def optimize(node: Optional[AST]) -> Optional[AST]:
    if node is None or node.op in ("NUM", "VAR"):
        return node
    left = optimize(node.left)
    right = optimize(node.right)
    if left and right and left.op == "NUM" and right.op == "NUM":
        a, b = int(left.val or 0), int(right.val or 0)
        res = a + b if node.op == "+" else a * b
        return AST("NUM", str(res))
    if node.op == "*" and right and right.op == "NUM":
        k = int(right.val or 0)
        if k > 0 and (k & (k - 1)) == 0:
            return AST("<<", None, left, AST("NUM", str(k.bit_length() - 1)))
    return AST(node.op, node.val, left, right)

def emit_ssa(node: AST, ir: List[str]) -> str:
    if node.op in ("NUM", "VAR"):
        return str(node.val)
    l = emit_ssa(node.left, ir)  # type: ignore
    r = emit_ssa(node.right, ir) # type: ignore
    dst = f"%t{len(ir) + 1}"
    ir.append(f"{dst} = {node.op} {l}, {r}")
    return dst

if __name__ == "__main__":
    # Expression: a * x + (2 + 6) * b
    tree = AST("+", None,
               AST("*", None, AST("VAR", "%a"), AST("VAR", "%x")),
               AST("*", None, AST("VAR", "%b"), AST("+", None, AST("NUM", "2"), AST("NUM", "6"))))
    opt_tree = optimize(tree)
    ssa_lines: List[str] = []
    emit_ssa(opt_tree, ssa_lines) # type: ignore
    for line in ssa_lines:
        print(" ", line)`,
    testCases: [
      {
        id: 'tc-32-1',
        input: 'Source: a * x + (2 + 6) * b',
        expectedOutput: 'Optimized SSA: %t1 = * %a, %x; %t2 = << %b, 3; %t3 = + %t1, %t2',
        rationale:
          'Constant Folding reduces (2 + 6) -> 8, and Strength Reduction turns (* %b, 8) into (<< %b, 3).',
      },
      {
        id: 'tc-32-2',
        input: 'Chaitin Coloring on intervals %v1[1..4], %v2[2..5], %v3[3..4], %v4[4..6] with K=3',
        expectedOutput: '%v1->t0, %v2->t1, %v3->t2, %v4->t0 (Zero Stack Spills)',
        rationale:
          'Max clique {%v1, %v2, %v3} has size 3 <= K, and %v4 reuses t0 after %v1 dies at instruction 4.',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-32-1',
        label: 'Unambiguous Precedence AST Construction',
        verificationDetail:
          'Confirm that `a + b * c` always places `*` as a child of `+`, whereas `(a + b) * c` places `+` as a child of `*`.',
      },
      {
        id: 'chk-32-2',
        label: 'Bottom-Up Constant Folding → Strength Reduction Cascade',
        verificationDetail:
          'Confirm that `x * (1 + 3)` first folds `1 + 3 -> 4` and then immediately strength-reduces `x * 4 -> x << 2`.',
      },
      {
        id: 'chk-32-3',
        label: 'Chaitin Interference Graph Coloring & Spill Detection',
        verificationDetail:
          'Verify that your register allocator reports 0 spills when K >= chromatic number χ(G) and flags a stack spill when K < χ(G).',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 32 Boss Gate (Track A Finale): Optimizing Compilers, SSA IR & Register Allocation Mastery',
    examinerPersona:
      'MIT 6.035 / LLVM Core Compiler Architect who tests end-to-end mastery of AST precedence, SSA transformations, optimization passes, and Chaitin graph-coloring register allocation.',
    syllabusTopics: [
      '3-Tier Compiler Architecture (M + N modularity), DFA Lexical Analysis, and Recursive-Descent Precedence ASTs',
      'Semantic Analysis, Static Single Assignment (SSA) Three-Address IR, Control Flow Graphs, and Phi (φ) nodes',
      'Target-Independent Optimizations: Constant Folding/Propagation, Strength Reduction, Common Subexpression Elimination (CSE), LICM, and Dead Code Elimination (DCE)',
      'Backend Code Generation: Instruction Selection, Liveness Analysis, Chaitin Graph-Coloring Register Allocation (Spills vs. K-coloring), Linking, and JIT',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Lower an unseen arithmetic/algebraic expression into a precedence-correct AST and Three-Address SSA IR, then apply Constant Folding, Strength Reduction, CSE, and DCE to produce the minimal optimized IR and RISC-V/x86 assembly.',
      q2CalculationFocus:
        'Given an unseen 5-to-6 instruction SSA basic block, compute the live intervals `[Def .. LastUse]`, construct the Register Interference Graph edges, find the chromatic number χ(G) (minimum registers for 0 spills), and show a valid register coloring or identify which variable must spill for a smaller K.',
      q3AppliedScenarioFocus:
        'Explain why the 3-tier Frontend -> SSA IR -> Backend architecture scales as M + N across languages and hardware (including GPU shader JITs in DaVinci Resolve/VFX), and trace how SSA Phi-nodes, LICM, and Linking bridge high-level C++ math down to raw CPU/GPU machine instructions.',
    },
    gradingRubric: [
      'Must construct an AST and SSA IR that strictly respect operator precedence and single-assignment rules, and apply Constant Folding, Strength Reduction (* 2^k -> << k), CSE, and DCE accurately.',
      'Must correctly identify overlapping live intervals, interference graph cliques, chromatic number χ(G), and register reuse/spilling.',
      'Must articulate the M + N modularity of shared SSA IR and connect compiler backend optimizations to CPU pipeline/cache hardware from Track A.',
    ],
  },
};
