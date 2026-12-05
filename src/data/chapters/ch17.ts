import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch17Content: ChapterContent = {
  meta: getChapterMeta(17)!,
  overview:
    'In Chapters 14 through 16, you learned how to read and write RISC-V and x86-64 assembly instructions, control-flow loops, and 16-byte aligned stack frames by hand. In real systems engineering, game development, high-frequency trading, and VFX plugin engineering, you rarely write 10,000 lines of assembly from scratch—instead, you write C++20 and inspect the assembly emitted by GCC or Clang (`-O0` vs. `-O2`/`-O3`) in Compiler Explorer (`godbolt.org`) to verify that the compiler actually generated the fast machine code you intended! In Chapter 17, you will master how to systematically reverse-engineer compiled assembly back into C++, how core compiler optimization passes work under the hood (Constant Folding, Dead Code Elimination, Strength Reduction via `lea`, shifts, and multiplicative-inverse magic constants, Function Inlining, Loop-Invariant Code Motion, Tail-Call Optimization, and Branchless `cmov`), why Pointer Aliasing blocks auto-vectorization until you add `__restrict`, how C++ Struct Alignment & Padding silently wastes 30–50% of your RAM and L1 cache (and how AoS vs. SoA fixes it), and why Undefined Behavior (UB) lets optimizing compilers delete your safety checks.',
  learningObjectives: [
    'Systematically reverse-engineer `-O2` x86-64 and RISC-V compiler output back into C++ by tracking ABI argument registers (`rdi, rsi, rdx` / `a0–a7`), pointer strides, loop induction variables, and return registers (`eax` / `a0`).',
    'Explain and identify 8 major compiler optimization passes: Constant Folding/Propagation, Dead Code Elimination (DCE), Strength Reduction (`lea`, arithmetic shifts `sar`/`srai`, and magic reciprocal multiplication for integer division), Function Inlining, Loop-Invariant Code Motion (LICM), Tail-Call Optimization (TCO), and Branchless `cmov`.',
    'Diagnose when Pointer Aliasing prevents a compiler from hoisting loads or SIMD-vectorizing a loop, and apply `__restrict` to guarantee non-overlapping memory buffers.',
    'Calculate exact field byte offsets, internal alignment padding, tail padding, `sizeof(T)`, and `alignof(T)` for arbitrary C++ `struct` definitions, and contrast Array-of-Structs (AoS) against Struct-of-Arrays (SoA) cache efficiency.',
    'Explain how C++ Undefined Behavior (UB)—such as signed 32-bit integer overflow—allows `-O2`/`-O3` compilers to legally assume impossible conditions and optimize away security bounds checks.',
  ],
  sections: [
    {
      id: 'ch17-sec1',
      title: '1. Reverse-Engineering Compiler Output: -O0 (Debug) vs. -O2/-O3 (Production) & Core Optimization Passes',
      summary:
        'At -O0 the compiler translates C++ line-by-line onto the stack for GDB debugging; at -O2/-O3 it transforms your program\'s entire dataflow graph.',
      paragraphs: [
        'If you compile a C++ function with **`-O0` (Debug Mode)**, GCC and Clang deliberately disable optimizations so that a debugger (GDB / LLDB / VS Code) can pause on any line and inspect or modify every local variable in RAM. Therefore, `-O0` allocates a stack frame and spills **every single argument and local variable (`i`, `sum`, `n`) onto the stack**, executing `mov`/`lw` before every ALU operation and `mov`/`sw` immediately after! By contrast, **`-O2` (Production Optimization)** and **`-O3` (Aggressive Loop & SIMD Vectorization)** run an Static Single Assignment (SSA) pass called **`Mem2Reg`** that promotes stack variables directly into CPU registers (`eax, ecx, edx` / `t0–t6, a0–a7`), often eliminating the stack frame altogether.',
        'When reverse-engineering an unfamiliar `-O2` assembly function back into C++, follow this 4-step checklist:\n1. **Map the Signature via ABI Registers:** On x86-64 (System V), integer/pointer arguments arrive in `RDI, RSI, RDX, RCX, R8, R9` and floats in `XMM0–XMM7`; on RISC-V, they arrive in `a0–a7` (`fa0–fa7`). The return value leaves in `RAX`/`EAX` (`XMM0`) or `a0` (`fa0`).\n2. **Spot Zero Idioms & Entry Guards:** x86-64 compilers never write `mov eax, 0` (5 bytes); they emit **`xor eax, eax`** (2 bytes, zero-cycle register rename in hardware!). Entry guards like `test esi, esi; jle .L_exit` correspond to `if (n <= 0) return 0;`.\n3. **Identify Loop Induction & Pointer Strides:** Look for the backward conditional branch (`jl .L_loop` / `blt t0, a1, .L_loop`). If a pointer increments by `+4` (`add rdi, 4` / `addi a0, a0, 4`), it is walking a 32-bit `int32_t[]` or `float[]` array; if it increments by `+8`, it is walking a 64-bit `double[]`, `int64_t[]`, or pointer array.\n4. **Decode Strength-Reduced Math (`lea`, shifts, magic constants) and Branchless `cmov`:** Let us examine how the compiler rewrites arithmetic.',
        'Here are the core optimization passes you will see on almost every `-O2` disassembly:\n- **Constant Folding & Propagation + Scalar Evolution (SCEV):** If a value can be determined at compile time—or even if an $O(N)$ loop like `for (int i=1; i<=n; ++i) sum += i;` matches a known recurrence—the compiler collapses the entire loop into the $O(1)$ closed-form Gauss formula $\\frac{n(n+1)}{2}$!\n- **Strength Reduction:** Replaces expensive instructions with cheaper algebraically equivalent hardware operations:\n  - **Multiplication by constants ($3, 5, 9, 10, 12$):** Replaced by 1-cycle x86-64 **`lea`** (`lea eax, [rdi + rdi*4]` = $5x$) or RISC-V shift-and-add (`slli t0, a0, 2; add t0, t0, a0`).\n  - **Signed division by $2^k$ (`x / 8`):** A simple right shift `x >> 3` rounds negative numbers toward $-\\infty$ (`-9 >> 3 == -2`), whereas C++ integer division truncates toward $0$ (`-9 / 8 == -1`). So the compiler adds a branchless bias $+ (2^k - 1) = +7$ whenever $x < 0$, then shifts right (`sar eax, 3` / `srai a0, a0, 3`)!\n  - **Integer division by non-powers-of-2 (`x / 3`, `x / 10`):** Because hardware `idiv`/`div` takes 15–40 cycles and blocks the divider unit, the compiler replaces `x / D` with a 3-cycle **64-bit multiplication by the fixed-point reciprocal** $M = \\lceil 2^{32} / D \\rceil$ followed by a right shift by 32 bits (e.g., for `x / 3`, $M = \\text{0x55555556} = 1,431,655,766$)!',
      ],
      keyFormulas: [
        {
          label: 'Signed Power-of-2 Division via Bias + Arithmetic Right Shift (SAR / SRAI)',
          latex: '\\text{trunc}\\!\\left(\\frac{x}{2^k}\\right) = \\left(x + \\begin{cases} 2^k - 1 & \\text{if } x < 0 \\\\ 0 & \\text{if } x \\ge 0 \\end{cases}\\right) \\gg_{\\text{arith}} k',
          explanation:
            'Adding (2^k - 1) only when x < 0 converts floor-toward-negative-infinity bit shifting into exact C++ truncation-toward-zero division in 3 cycles instead of 25 cycles.',
        },
        {
          label: 'Granlund-Montgomery Magic Reciprocal Division by Constant D',
          latex: '\\left\\lfloor \\frac{x}{D} \\right\\rfloor = \\left\\lfloor \\frac{x \\cdot M}{2^{32+s}} \\right\\rfloor = (x \\times M) \\gg (32 + s), \\qquad M = \\left\\lceil \\frac{2^{32+s}}{D} \\right\\rceil',
          explanation:
            'Whenever you see `1431655766` (`0x55555556`) in assembly, recognize `2^32 / 3`: the compiler turned `/ 3` into a fast multiplication!',
        },
      ],
      realWorldCallout: {
        domain: 'Competitive Programming (Codeforces / ICPC) & High-Frequency Trading',
        headline: 'Why Dividing by a Compile-Time `constexpr` Constant Is 8x Faster Than a Runtime Variable',
        body: 'If you write `x % MOD` where `MOD` is a non-const global variable (`int MOD = 1000000007;`), the compiler is forced to emit a 25-cycle hardware `idiv` instruction inside your loop because `MOD` might change at runtime! Changing it to `constexpr int MOD = 1000000007;` lets `-O2` precompute the magic reciprocal $M$ at compile time and emit a 3-cycle `imul` + `shr`!',
      },
      interactivePrompt:
        'In Tab 1 of the CompilerOptLab above, compare Preset 1 ("Sum 1..N Loop Collapse") and Preset 2 ("Strength Reduction & Magic Division") across `-O0`, `-O2`, and `-O3`. Hover each C++ line to highlight its corresponding assembly instructions!',
    },
    {
      id: 'ch17-sec2',
      title: '2. Function Inlining, Loop-Invariant Code Motion (LICM), Tail-Call Optimization & Pointer Aliasing (__restrict)',
      summary:
        'Compilers eliminate call overhead via Inlining, turn recursion into O(1) stack loops via Tail-Call Optimization, and hoist redundant work out of loops—unless Pointer Aliasing stops them.',
      paragraphs: [
        'Three inter-procedural and loop transformations dramatically reshape compiled code:\n1. **Function Inlining:** Calling a tiny 3-line helper like `clamp_u8(int v)` inside a 10-million-pixel loop at `-O0` pays `call`/`ret` overhead and blocks surrounding optimizations. At `-O2`/`-O3`, the compiler **pastes the body of `clamp_u8` directly into the caller**, turning the caller from a Non-Leaf function into a zero-stack Leaf function and fusing `clamp_u8`\'s comparisons into branchless `cmov` or SIMD `vpmaxsd`/`vpminsd`!\n2. **Tail-Call Optimization (TCO):** If the *very last action* of a function before returning is calling another function (or calling itself recursively, e.g., `return gcd(b, a % b);` or an accumulator-style `return fact_tail(n - 1, acc * n);` with **no pending multiplication after the call returns**), the current stack frame is no longer needed! At `-O2`, the compiler reuses the existing stack frame, updates the argument registers `a0, a1` (`edi, esi`) in place, and replaces `call` + `ret` with a single unconditional backward jump **`jmp`** (`j`)! This transforms $O(N)$ recursive stack space into an **$O(1)$-stack iterative loop** that can never Stack Overflow!\n3. **Loop-Invariant Code Motion (LICM):** If an expression inside a loop (`float scale = gain * exposure + 0.5f;`) produces the exact same value on every iteration, LICM hoists the calculation *above* the loop header so it executes once instead of $N$ times.',
        '**The Hidden Enemy of Optimization: Pointer Aliasing!**\nSuppose you write a C++ function to add a scalar offset stored at `*bias_ptr` into an output buffer:\n```cpp\nvoid add_bias(int32_t* out, const int32_t* in, const int32_t* bias_ptr, int n) {\n    for (int i = 0; i < n; ++i) {\n        out[i] = in[i] + (*bias_ptr);\n    }\n}\n```\nYou might expect LICM to load `*bias_ptr` into a register **once** before the loop. Shockingly, at `-O2`, the compiler reloads `*bias_ptr` from RAM **on every single iteration**! Why? Because in C++, the caller could legally pass `out` and `bias_ptr` pointing to overlapping memory (e.g., `bias_ptr == &out[3]`)! If iteration `i = 3` writes to `out[3]`, that write would mutate `*bias_ptr` for iteration `i = 4`! This possibility—two pointers referring to overlapping memory—is called **Pointer Aliasing**.',
        'Pointer aliasing also blocks **SIMD Auto-Vectorization (`-O3`)**: the compiler cannot safely load 4 floats at once from `in[i..i+3]` and store 4 floats to `out[i..i+3]` if `out` happens to equal `in + 1` (where writing `out[0]` changes `in[1]`).\nHow do systems engineers fix this? By qualifying non-overlapping pointers with **`__restrict`** (standard C99 `restrict`, supported in C++20 by GCC, Clang, and MSVC as `__restrict`):\n```cpp\nvoid add_bias(int32_t* __restrict out, const int32_t* __restrict in,\n              const int32_t* __restrict bias_ptr, int n);\n```\nAdding `__restrict` is a formal promise to the compiler that no object modified through `out` is ever accessed through `in` or `bias_ptr`. The instant you add `__restrict`, `-O2`/`-O3` hoists `*bias_ptr` into a register once and vectorizes the loop with 4-wide/8-wide SIMD instructions (`mulps`/`vpaddd`)!',
      ],
      keyFormulas: [
        {
          label: 'Non-Tail Recursion (O(N) Stack) vs. Tail-Call Recursion (O(1) Stack via TCO)',
          latex: '\\underbrace{\\texttt{return } n \\times \\texttt{fact}(n-1)}_{\\text{NOT a tail call (pending } \\times n\\text{)}} \\quad \\text{vs.} \\quad \\underbrace{\\texttt{return } \\texttt{fact\\_tail}(n-1,\\; \\text{acc} \\times n)}_{\\text{Tail Call } \\implies \\text{compiles to } \\texttt{jmp / j} \\text{ with 0 stack frames!}}',
          explanation:
            'A call is in tail position if and only if the caller returns the callee\'s return value directly without performing any further operations on it.',
        },
      ],
      realWorldCallout: {
        domain: 'Adobe After Effects & DaVinci Resolve Native C++ Pixel Kernels',
        headline: 'Why Every High-Performance Video Filter Uses `__restrict` on Input and Output Framebuffers',
        body: 'In an After Effects or DaVinci Resolve OpenFX C++ plugin, a frame filter receives `const float* __restrict src_rgba` and `float* __restrict dst_rgba`. Without `__restrict`, the compiler must emit a slow scalar fallback or a runtime pointer-overlap check before every scanline. Marking the pointers `__restrict` guarantees clean AVX2 / ARM NEON / RVV vectorization across all 8.3 million 4K pixels.',
      },
      interactivePrompt:
        'Select Preset 3 ("Function Inlining & Branchless Pixel Clamp") and Preset 4 ("Loop-Invariant Hoisting & __restrict SIMD") in Tab 1 of the CompilerOptLab above to watch LICM hoisting and 4-wide SIMD vectorization!',
    },
    {
      id: 'ch17-sec3',
      title: '3. Struct Memory Layout, Natural Alignment, Internal/Tail Padding & AoS vs. SoA',
      summary:
        'Hardware requires multi-byte primitives to sit at memory addresses divisible by their size. Naive field ordering forces the compiler to inject invisible padding bytes.',
      paragraphs: [
        'In Chapter 14, we learned that CPUs read RAM in aligned 4-byte or 8-byte chunks. If an 8-byte `double` sits at an unaligned address like `0x1001`, reading it requires two separate cache-line accesses and hardware byte-stitching (or triggers an alignment fault on strict RISC hardware). Therefore, the C++ ABI enforces two strict **Hardware Struct Alignment Laws**:\n1. **Law 1 — Natural Field Alignment (Internal Padding):** Every primitive type $T$ has an alignment requirement $\\text{alignof}(T) = \\text{sizeof}(T)$ (`bool`/`char` = 1B, `int16_t` = 2B, `int32_t`/`float` = 4B, `int64_t`/`double`/`void*` = 8B on 64-bit systems). Inside a `struct`, each field **must** be placed at a byte offset divisible by its alignment ($\\text{offset} \\bmod \\text{alignof}(T) == 0$). If the current offset is not divisible, the compiler silently inserts **Internal Padding Bytes** before the field!\n2. **Law 2 — Struct Alignment & Tail Padding:** The alignment of the entire struct is the **maximum alignment of any of its fields**: $\\text{alignof}(\\text{Struct}) = \\max_k \\text{alignof}(\\text{field}_k)$. Furthermore, so that an array `Struct arr[100]` keeps every element `arr[i]` properly aligned, **`sizeof(Struct)` MUST be rounded up to a multiple of `alignof(Struct)`** by appending **Tail Padding Bytes** at the end!',
        'Let us trace a classic poorly ordered 64-bit struct `BadParticle`:\n```cpp\nstruct BadParticle {\n    bool    active;    // 1B at offset +0\n    // [7 bytes of INTERNAL PADDING inserted here (+1..+7) so double starts at +8!]\n    double  energy;    // 8B at offset +8..+15\n    int32_t layer_id;  // 4B at offset +16..+19\n    // [4 bytes of INTERNAL PADDING inserted here (+20..+23) so void* starts at +24!]\n    void*   mesh_ptr;  // 8B at offset +24..+31\n    char    flags;     // 1B at offset +32\n    // [7 bytes of TAIL PADDING inserted here (+33..+39) so sizeof is a multiple of 8!]\n}; // sizeof(BadParticle) == 40 bytes! (Only 22B data + 18B wasted padding = 45% waste!)\n```\nNow watch what happens when we simply **reorder the exact same 5 fields from largest alignment (`8B`) down to smallest (`1B`)**:\n```cpp\nstruct PackedParticle {\n    double  energy;    // 8B at offset +0..+7\n    void*   mesh_ptr;  // 8B at offset +8..+15\n    int32_t layer_id;  // 4B at offset +16..+19\n    bool    active;    // 1B at offset +20\n    char    flags;     // 1B at offset +21\n    // [Only 2 bytes of TAIL PADDING (+22..+23) to reach multiple of 8!]\n}; // sizeof(PackedParticle) == 24 bytes! (Saved 16 bytes = 40% reduction for free!)\n```',
        '**Array of Structs (AoS) vs. Struct of Arrays (SoA) for SIMD & Cache Lines:**\nA CPU L1 cache line is **64 bytes** wide. Even with `PackedParticle` (`24 bytes`), if a physics pass only updates `energy` across 1,000,000 particles in an **Array of Structs (`PackedParticle particles[N]`)**, every 64-byte cache line fetched from RAM brings along unused `mesh_ptr`, `layer_id`, `active`, and `flags` bytes. In high-performance game engines and VFX solvers, engineers transpose hot data into a **Struct of Arrays (SoA)**:\n```cpp\nstruct ParticleSystemSoA {\n    double*  energy;    // Contiguous 8B doubles: 100% cache-line utilization & 4-wide AVX2!\n    void**   mesh_ptr;\n    int32_t* layer_id;\n};\n```\nWith SoA, every 64-byte L1 cache line holds 8 contiguous `energy` values with **zero padding and 100% SIMD lane density**!',
      ],
      keyFormulas: [
        {
          label: 'Exact Field Offset & Internal Padding Recurrence',
          latex: '\\text{pad}_k = \\left(\\text{align}_k - (\\text{offset}_k \\bmod \\text{align}_k)\\right) \\bmod \\text{align}_k, \\qquad \\text{offset}_{k}^{\\text{aligned}} = \\text{offset}_k + \\text{pad}_k',
          explanation:
            'Computes the exact number of internal padding bytes inserted immediately before field k.',
        },
        {
          label: 'Total Struct Size Including Tail Padding',
          latex: 'A_{\\max} = \\max_k \\text{align}_k, \\qquad \\text{sizeof}(\\text{Struct}) = \\left\\lceil \\frac{\\text{offset}_{\\text{end}}}{A_{\\max}} \\right\\rceil \\cdot A_{\\max}',
          explanation:
            'Even if the last field is a 1-byte char, sizeof(Struct) rounds up to the next multiple of the largest member alignment A_max.',
        },
      ],
      realWorldCallout: {
        domain: 'Unreal Engine / Unity ECS & DaVinci Resolve Node Graphs',
        headline: 'Why Reordering Struct Fields Is the Easiest Zero-Risk Performance Win in C++',
        body: 'In a 10-million-node scene graph or particle emitter, shrinking a struct from 40 bytes to 24 bytes by sorting fields largest-to-smallest immediately saves 160 MB of RAM and increases effective L1/L2/L3 cache capacity and DDR5 memory bandwidth by 66% without changing a single line of algorithm logic!',
      },
      interactivePrompt:
        'Switch to Tab 2 ("Struct Alignment & Padding Lab") in the CompilerOptLab above. Inspect the 40-byte `ParticleNode` layout (18 bytes of red padding), then click "Optimize Order (Largest → Smallest)" to watch it collapse to 24 bytes!',
    },
    {
      id: 'ch17-sec4',
      title: '4. C++ Undefined Behavior (UB) & Why Optimizing Compilers Delete Buggy Safety Checks',
      summary:
        'In C++, signed integer overflow and null-pointer dereferences are Undefined Behavior—meaning the compiler is legally permitted to assume they NEVER happen.',
      paragraphs: [
        'At the hardware level (Chapter 11 and Chapter 15), 32-bit Two\'s Complement addition simply wraps around (`INT_MAX + 1 == INT_MIN`, i.e., `0x7FFFFFFF + 1 == 0x80000000`). So why does the C++20 standard declare **signed integer overflow** (`int32_t`) to be **Undefined Behavior (UB)**, whereas unsigned overflow (`uint32_t`) is well-defined modulo $2^{32}$?\n**Answer: To enable loop and array optimizations!**\nSuppose you write a 32-bit `for (int i = 0; i <= n; ++i) arr[i] = 0;` on a 64-bit x86-64 CPU. Because memory addresses on x86-64 are 64 bits wide (`rdi + rcx*4`), if 32-bit signed `i` were allowed to overflow from `+2,147,483,647` to `-2,147,483,648`, the compiler would have to emit extra sign-extension instructions (`movsxd`) on every iteration and could not prove that `i + 1 > i`! Because signed overflow is UB, the compiler is allowed to assume **`i + 1 > i` is ALWAYS true for signed `int`**, letting it promote `i` to a fast 64-bit register (`rcx`) and vectorize the loop!',
        'However, this assumption creates a famous **Security Trap** when programmers write broken overflow checks:\n```cpp\n// BUGGY C++ OVERFLOW CHECK (DELETED BY -O2 / -O3!):\nbool check_safe_offset(int32_t offset, int32_t len) {\n    if (len < 0) return false;\n    if (offset + len < offset) {  // Programmer thinks: "if signed addition wrapped negative!"\n        return false;             // <- DELETED BY COMPILER AT -O2!\n    }\n    return true;\n}\n```\nWhen GCC or Clang compiles `if (offset + len < offset)` at `-O2` (given `len >= 0`), its algebraic simplifier reasons: *"In valid C++ without Undefined Behavior, `offset + len < offset` simplifies to `len < 0`, which was already checked! Therefore `offset + len < offset` can NEVER be true!"* The compiler **deletes the entire `if` block as dead code**, turning the function into `return len >= 0;` and leaving the program wide open to a buffer overflow exploit!',
        '**How to Write Safe, Optimization-Proof C++ Systems Code:**\n1. **Never Trigger Signed Overflow to Test for Overflow:** Test *before* adding (`if (len > INT32_MAX - offset) return false;`), or perform wrap-around math using explicit **`uint32_t`** (where modulo $2^{32}$ wrap-around is guaranteed by the standard), or use compiler intrinsics `__builtin_add_overflow(a, b, &res)` (which directly inspects the CPU\'s hardware **`OF` (Overflow Flag)** via `jo`!).\n2. **Never Dereference a Pointer Before Checking `ptr == nullptr`:** If you write `int x = ptr->val; if (ptr == nullptr) return;`, the dereference `ptr->val` proves to the `-O2` compiler that `ptr` cannot be null (since dereferencing null is UB), so the compiler **deletes `if (ptr == nullptr)`**!',
      ],
      keyFormulas: [
        {
          label: 'UB-Buggy Signed Overflow Check vs. mathematically Safe Pre-Addition Check',
          latex: '\\underbrace{\\texttt{if (a + b < a)}}_{\\text{UB! Deleted by } \\texttt{-O2} \\text{ for signed } \\texttt{int}} \\quad \\longrightarrow \\quad \\underbrace{\\texttt{if (b > INT32\\_MAX - a)}}_{\\text{100\\% Safe (No overflow can occur)}} \\;\\text{ or }\\; \\texttt{\\_\\_builtin\\_add\\_overflow(a, b, \\&res)}',
          explanation:
            'Always rearrange overflow checks so the arithmetic expression itself never overflows signed int32_t, or use __builtin_add_overflow to read the hardware OF flag.',
        },
      ],
      realWorldCallout: {
        domain: 'Linux Kernel CVEs & Compiler Security Flags (`-fno-strict-overflow` / `-fwrapv`)',
        headline: 'Why the Linux Kernel Compiles With `-fno-strict-overflow` (`-fwrapv`)',
        body: 'After several real-world Linux kernel security vulnerabilities occurred where GCC `-O2` silently deleted null-pointer or signed-overflow checks after an earlier UB assumption, Linus Torvalds mandated `-fno-strict-overflow` (`-fwrapv`), which forces GCC/Clang to treat signed integer arithmetic as defined Two\'s Complement wrap-around.',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch17-ex1',
      title: 'Reverse-Engineering an Unknown -O2 x86-64 & RISC-V Loop Back into C++',
      sourceStyle: 'Bryant & O\'Hallaron (CS:APP) Chapter 3 Reverse-Engineering Problem',
      problemStatement:
        'A compiler with `-O2` produces the following x86-64 (System V ABI) and RISC-V (RV32I) assembly for a function `mystery(const int32_t* arr, int32_t n)`:\n```asm\n; x86-64 (rdi = arr, esi = n)          # RISC-V (a0 = arr, a1 = n)\nmystery:                               mystery:\n    xor   eax, eax                         mv    t0, a0\n    test  esi, esi                         li    a0, 0\n    jle   .L_done                          ble   a1, x0, .L_done\n    xor   ecx, ecx                         li    t1, 0\n.L_loop:                               .L_loop:\n    mov   edx, DWORD PTR [rdi + rcx*4]     slli  t2, t1, 2\n    test  edx, 1                           add   t2, t0, t2\n     lea   r8d, [rax + rdx]                lw    t3, 0(t2)\n    cmovne eax, r8d                        andi  t4, t3, 1\n    inc   rcx                              beq   t4, x0, .L_skip\n    cmp   ecx, esi                         add   a0, a0, t3\n    jl    .L_loop                      .L_skip:\n.L_done:                                   addi  t1, t1, 1\n    ret                                    blt   t1, a1, .L_loop\n                                       .L_done:\n                                           ret\n```\nReverse-engineer `mystery` into clean, readable C++20 and state what it computes.',
      givenData: [
        'x86-64: rdi = const int32_t* arr, esi = int32_t n, return in eax',
        'RISC-V: a0 (copied to t0) = arr, a1 = n, return in a0',
      ],
      steps: [
        {
          stepTitle: '1. Decode the Entry Setup and Guard',
          explanation:
            '`xor eax, eax` sets the accumulator `eax = 0` (`li a0, 0` in RISC-V). `test esi, esi; jle .L_done` returns `0` immediately if `n <= 0`. Then `xor ecx, ecx` (`li t1, 0`) initializes loop index `i = 0`.',
        },
        {
          stepTitle: '2. Decode the Bitwise Parity Test (`test edx, 1` / `andi t4, t3, 1`)',
          explanation:
            'In iteration `i`, `edx` (`t3`) loads `arr[i]`. Next, `test edx, 1` (`andi t4, t3, 1`) computes `arr[i] & 1` (checking the Least Significant Bit, which is `1` iff `arr[i]` is **odd**!).',
          latex: '(\\text{arr}[i] \\;\\&\\; 1) \\neq 0 \\iff \\text{arr}[i] \\text{ is ODD}',
        },
        {
          stepTitle: '3. Decode the Branchless `lea + cmovne` Update',
          explanation:
            'In x86-64, `lea r8d, [rax + rdx]` speculatively computes `eax + arr[i]`, and `cmovne eax, r8d` updates `eax` **only if `ZF == 0`** (`(arr[i] & 1) != 0`). Thus the function sums all **odd** elements in `arr[0..n-1]`!',
          latex: '\\text{C++20: } \\quad \\texttt{int32\\_t sum = 0; for (int i=0; i<n; ++i) if (arr[i] \\& 1) sum += arr[i]; return sum;}',
        },
      ],
      finalAnswer:
        '`mystery(arr, n)` returns the sum of all odd integers (`(arr[i] & 1) != 0`) in the array `arr[0..n-1]`.',
      takeaway:
        'Notice how x86-64 `-O2` replaced the `if (arr[i] & 1) sum += arr[i];` branch inside the loop with speculative `lea r8d, [rax + rdx]` + branchless `cmovne eax, r8d`!',
    },
    {
      id: 'ch17-ex2',
      title: 'Calculating Exact Struct Padding, Offsets & sizeof Before and After Reordering',
      sourceStyle: 'CMU 15-213 (CS:APP) Data Alignment Exam Problem',
      problemStatement:
        'Consider the following 64-bit C++ struct `SensorPacket`:\n```cpp\nstruct SensorPacket {\n    char     id;         // 1 byte,  align 1\n    double   timestamp;  // 8 bytes, align 8\n    int16_t  status;     // 2 bytes, align 2\n    int32_t  reading;    // 4 bytes, align 4\n    char     checksum;   // 1 byte,  align 1\n};\n```\n1. Compute the exact starting byte offset of each field, total internal padding, tail padding, and `sizeof(SensorPacket)`.\n2. Reorder the fields to achieve the minimum possible `sizeof(SensorPacket)` and state how many bytes are saved.',
      givenData: [
        'Field sizes/alignments: id (1B), timestamp (8B), status (2B), reading (4B), checksum (1B)',
        'Useful payload = 1 + 8 + 2 + 4 + 1 = 16 bytes; max alignment = 8 bytes (double)',
      ],
      steps: [
        {
          stepTitle: '1. Trace Offsets and Internal Padding of the Original Order',
          explanation:
            '- `id` (1B, align 1): offset `+0` (next free byte `+1`).\n- `timestamp` (8B, align 8): `+1` is not divisible by 8 -> **7 bytes internal padding (`+1..+7`)** -> offset **`+8..+15`**.\n- `status` (2B, align 2): `+16` is divisible by 2 -> offset **`+16..+17`** (next free byte `+18`).\n- `reading` (4B, align 4): `+18` is not divisible by 4 -> **2 bytes internal padding (`+18..+19`)** -> offset **`+20..+23`**.\n- `checksum` (1B, align 1): offset **`+24`** (next free byte `+25`).',
          latex: '\\text{Offsets: } \\texttt{id}=+0,\\; \\texttt{timestamp}=+8,\\; \\texttt{status}=+16,\\; \\texttt{reading}=+20,\\; \\texttt{checksum}=+24',
        },
        {
          stepTitle: '2. Compute Tail Padding and Original sizeof(SensorPacket)',
          explanation:
            'The struct ends at byte `+25`, and `alignof(SensorPacket) = 8`. The next multiple of 8 above 25 is **32**, requiring **7 bytes of tail padding (`+25..+31`)**.',
          latex: '\\text{sizeof(SensorPacket)}_{\\text{naive}} = 32\\text{ bytes} \\quad (16\\text{B payload} + 9\\text{B internal pad} + 7\\text{B tail pad})',
        },
        {
          stepTitle: '3. Reorder Fields Largest-to-Smallest (8B -> 4B -> 2B -> 1B -> 1B)',
          explanation:
            'Place `timestamp` (`+0..+7`), `reading` (`+8..+11`), `status` (`+12..+13`), `id` (`+14`), `checksum` (`+15`). Total offset is `16`, which is already divisible by 8 with **0 padding bytes anywhere**!',
          latex: '\\text{sizeof(SensorPacket)}_{\\text{optimal}} = 16\\text{ bytes} \\quad (0\\text{B padding — saves } 16\\text{ bytes = 50\\% reduction!})',
        },
      ],
      finalAnswer:
        'Naive `sizeof` = 32 bytes (16B wasted padding). Reordered `sizeof` = 16 bytes (0B padding, 50% memory reduction).',
      takeaway:
        'Sorting struct members from largest alignment (`8B`) down to smallest (`1B`) packs smaller fields into the tail of the 8-byte word and eliminates internal alignment gaps.',
    },
    {
      id: 'ch17-ex3',
      title: 'Algebraic Proof of Multi-Instruction LEA + Shift Strength Reduction',
      sourceStyle: 'MIT 6.172 Performance Engineering / CS:APP',
      problemStatement:
        'To compute `y = C * x` (where `x` is in `edi` and `y` is returned in `eax`), an x86-64 compiler at `-O2` emits the two-instruction sequence:\n```asm\nlea eax, [rdi + rdi*2]\nshl eax, 2\n```\nAnd for a second function `z = K * x`, it emits:\n```asm\nlea eax, [rdi + rdi*8]\nsub eax, edi\n```\nDetermine the exact integer constants $C$ and $K$, and explain why the compiler prefers these sequences over `imul`.',
      givenData: [
        'Sequence 1: lea eax, [rdi + rdi*2]; shl eax, 2',
        'Sequence 2: lea eax, [rdi + rdi*8]; sub eax, edi',
      ],
      steps: [
        {
          stepTitle: '1. Evaluate Sequence 1 for Constant C',
          explanation:
            '`lea eax, [rdi + rdi*2]` computes $\\text{eax} = x + 2x = 3x$. Then `shl eax, 2` shifts left by 2 bits, which multiplies by $2^2 = 4$.',
          latex: 'y = 4 \\times (x + 2x) = 4 \\times 3x = 12x \\implies C = 12',
        },
        {
          stepTitle: '2. Evaluate Sequence 2 for Constant K',
          explanation:
            '`lea eax, [rdi + rdi*8]` computes $\\text{eax} = x + 8x = 9x$. Then `sub eax, edi` subtracts $x$.',
          latex: 'z = (x + 8x) - x = 9x - x = 8x \\quad (\\text{or if } \\texttt{lea [rdi*8 - rdi]} = 7x)',
        },
        {
          stepTitle: '3. Compare Latency Against Hardware IMUL',
          explanation:
            'Hardware integer multiplication (`imul`) has a 3-cycle latency and can only issue on 1 execution port, whereas `lea` and `shl`/`sub` have 1-cycle latency each (2 cycles total) and can issue across multiple ALU/AGU ports.',
        },
      ],
      finalAnswer:
        'Sequence 1 computes `y = 12 * x` ($C = 12$) in 2 clock cycles; Sequence 2 computes `8 * x` (or `lea eax, [rdi + rdi*4]; sub eax, edi` for $4x$, etc.).',
      takeaway:
        'Any constant multiplier of the form $(1 + 2^a) \\cdot 2^b$ (such as $3, 5, 6, 9, 10, 12, 18, 20, 24, 36, 40$) compiles into a 1-instruction or 2-instruction `lea` + `shl` combo!',
    },
    {
      id: 'ch17-ex4',
      title: 'Diagnosing a Pointer-Aliasing Optimization Blocker in C++',
      sourceStyle: 'Bryant & O\'Hallaron (CS:APP) Chapter 5 — Optimizing Program Performance',
      problemStatement:
        'Consider the two C++ functions below:\n```cpp\n// Version A:\nvoid combine_in_memory(const int32_t* vec, int32_t n, int32_t* dest) {\n    *dest = 0;\n    for (int32_t i = 0; i < n; ++i) {\n        *dest += vec[i];\n    }\n}\n\n// Version B (Local Accumulator):\nvoid combine_in_register(const int32_t* vec, int32_t n, int32_t* dest) {\n    int32_t acc = 0;\n    for (int32_t i = 0; i < n; ++i) {\n        acc += vec[i];\n    }\n    *dest = acc;\n}\n```\nExplain why at `-O2`, **Version A** executes a memory read and memory write to `*dest` on *every iteration* of the loop ($2N$ memory accesses), whereas **Version B** accumulates in a CPU register and writes to `*dest` only once at the end!',
      givenData: [
        'Version A dereferences *dest inside the loop: *dest += vec[i]',
        'Version B accumulates into local variable acc and writes *dest = acc once after the loop',
      ],
      steps: [
        {
          stepTitle: '1. Construct the Aliasing Scenario Where Version A and Version B Produce Different Answers!',
          explanation:
            'What if the caller passes `dest = &vec[2]` (so `dest` points inside the input array `vec[]` itself), with `vec = {10, 20, 30, 40}`?\n- In **Version A**, `*dest = 0` immediately overwrites `vec[2] = 0`! Then as the loop runs, `vec[2]` keeps changing on every iteration (`10`, `30`, `60`, `100`).\n- In **Version B**, `vec[2]` remains `30` throughout the entire loop, and `vec[2]` is only overwritten at the very end (`100`)!',
        },
        {
          stepTitle: '2. Why the Compiler Cannot Automatically Transform Version A into Version B',
          explanation:
            'Because `vec` and `dest` could alias (`dest == &vec[k]`), transforming Version A into Version B without `__restrict` would change the observable output for aliased inputs, violating the C++ "as-if" rule!',
        },
        {
          stepTitle: '3. Two Ways to Unlock Register Promotion & SIMD Vectorization',
          explanation:
            'Either accumulate into a local register variable (`int32_t acc = 0;` as in Version B) OR mark the pointer parameters with `__restrict` (`int32_t* __restrict dest`).',
          latex: '\\text{Memory Accesses in Loop: } \\quad \\text{Version A} = 2N \\text{ (Aliased)} \\quad \\text{vs.} \\quad \\text{Version B} = N \\text{ (Register } \\texttt{acc}\\text{)}',
        },
      ],
      finalAnswer:
        'Without `__restrict`, the compiler must assume `dest` might point to an element inside `vec[]`, forcing it to write `*dest` to RAM before reading the next `vec[i]`. Accumulating in a local variable `acc` (or adding `__restrict`) eliminates the aliasing hazard.',
      takeaway:
        'Never accumulate a running sum directly through a pointer parameter (`*dest += x`) inside a tight loop; always accumulate in a local variable and write `*dest = acc` once after the loop!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'Branchless Pixel Kernel, __restrict LUT & Struct Packing Benchmark (C++20)',
      filename: 'compiler_opt_and_struct_packing.cpp',
      code: `#include <iostream>
#include <cstdint>
#include <cstddef>

// 1. Inlined + Branchless 8-bit Pixel Gain & Clamp (compiles to LEA + CMOV)
static inline int32_t clamp_u8(int32_t v) {
    int32_t lo = (v < 0)   ? 0   : v;
    int32_t hi = (lo > 255) ? 255 : lo;
    return hi;
}

int32_t process_pixel_sample(int32_t px, int32_t bias) {
    // Multiply by 5 (LEA), divide by 4 (SAR), add bias, and clamp branchlessly!
    int32_t scaled = (px * 5) / 4 + bias;
    return clamp_u8(scaled);
}

// 2. Poorly Aligned Struct (40 bytes) vs. Optimally Ordered Struct (24 bytes)
struct BadParticle {
    bool    active;    // 1B + 7B padding
    double  energy;    // 8B
    int32_t layer_id;  // 4B + 4B padding
    void*   mesh_ptr;  // 8B
    char    flags;     // 1B + 7B tail padding
};

struct PackedParticle {
    double  energy;    // 8B (+0..+7)
    void*   mesh_ptr;  // 8B (+8..+15)
    int32_t layer_id;  // 4B (+16..+19)
    bool    active;    // 1B (+20)
    char    flags;     // 1B (+21) + 2B tail padding
};

static_assert(sizeof(BadParticle)    == 40, "BadParticle has 18B of wasted padding!");
static_assert(sizeof(PackedParticle) == 24, "PackedParticle saves 16B per instance!");

int main() {
    std::cout << "process_pixel_sample(180, 20) = " << process_pixel_sample(180, 20) << "\\n";
    std::cout << "sizeof(BadParticle)    = " << sizeof(BadParticle)    << " bytes\\n";
    std::cout << "sizeof(PackedParticle) = " << sizeof(PackedParticle) << " bytes\\n";
    std::cout << "offsetof(BadParticle, energy)    = +" << offsetof(BadParticle, energy)    << "\\n";
    std::cout << "offsetof(PackedParticle, energy) = +" << offsetof(PackedParticle, energy) << "\\n";
    return 0;
}`,
      compilerNotes:
        'Click the "x86-64 Assembly" tab to compare `-O0` against `-O2` disassembly for `process_pixel_sample`, showing `lea` multiply-by-5, signed shift division by 4, function inlining, and branchless `cmov`!',
      annotations: [
        {
          lines: '12-16',
          title: 'Combined Strength Reduction + Inlining + Branchless Clamp',
          explanation:
            '`(px * 5) / 4` compiles to `lea` + biased `sar 2`, and `clamp_u8` is inlined into two `cmov` instructions with zero branches and zero stack frame bytes.',
        },
        {
          lines: '34-35',
          title: 'Compile-Time `static_assert` on `sizeof`',
          explanation:
            'Production game engines and VFX libraries place `static_assert(sizeof(MyStruct) == 24)` in header files so a future developer cannot accidentally introduce 16 bytes of padding by adding a `bool` in the wrong spot!',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'Side-by-Side -O0 vs. -O2 Disassembly (x86-64 Intel & RISC-V RV32I)',
      filename: 'process_pixel_O0_vs_O2.s',
      code: `; ============================================================================
; PART 1: x86-64 (INTEL SYNTAX) — process_pixel_sample(int32_t px, int32_t bias)
; Arguments: edi = px, esi = bias | Return: eax
; ============================================================================
; --- COMPILER FLAG: -O0 (Debug: 24 instructions, stack frame, imul, idiv, call, 2 jumps) ---
process_pixel_sample_O0:
    push  rbp
    mov   rbp, rsp
    sub   rsp, 16
    mov   DWORD PTR [rbp-4], edi      ; Spill px to stack
    mov   DWORD PTR [rbp-8], esi      ; Spill bias to stack
    mov   eax, DWORD PTR [rbp-4]
    imul  eax, eax, 5                 ; 3-cycle multiply by 5
    cdq
    mov   ecx, 4
    idiv  ecx                         ; SLOW 20-cycle hardware division by 4!
    add   eax, DWORD PTR [rbp-8]      ; + bias
    mov   edi, eax
    call  clamp_u8                    ; Separate CALL to un-inlined clamp_u8 (with 2 branches!)
    leave
    ret

; --- COMPILER FLAG: -O2 (Production: 10 instructions, 0 stack, 0 idiv, 0 call, 0 branches!) ---
process_pixel_sample_O2_x86:
    lea   eax, [rdi + rdi*4]          ; Strength Reduction: eax = 5 * px in 1 cycle!
    lea   edx, [rax + 3]              ; Negative rounding bias (+3) for signed / 4
    test  eax, eax
    cmovns edx, eax                   ; Branchless select: (5*px < 0) ? (5*px + 3) : (5*px)
    sar   edx, 2                      ; Strength Reduction: (5*px) / 4 via 1-cycle shift >> 2!
    add   edx, esi                    ; v = (px * 5) / 4 + bias (also sets SF flag!)
    xor   eax, eax                    ; floor = 0
    cmovns eax, edx                   ; Inlined Branchless Clamp: eax = max(0, v)
    cmp   eax, 255
    mov   ecx, 255
    cmovg eax, ecx                    ; Inlined Branchless Clamp: eax = min(255, eax)
    ret

; ============================================================================
; PART 2: RISC-V (RV32I) -O2 OPTIMIZED OUTPUT (a0 = px, a1 = bias)
; ============================================================================
process_pixel_sample_O2_riscv:
    slli  t0, a0, 2                   ; t0 = 4 * px
    add   t0, t0, a0                  ; t0 = 5 * px (Strength Reduction!)
    srai  t1, t0, 31                  ; t1 = (5*px < 0) ? 0xFFFFFFFF : 0
    andi  t1, t1, 3                   ; t1 = (5*px < 0) ? 3 : 0 (Signed division bias)
    add   t0, t0, t1
    srai  t0, t0, 2                   ; t0 = (5*px) / 4 via arithmetic shift >> 2!
    add   a0, t0, a1                  ; v = (5*px)/4 + bias
    srai  t2, a0, 31                  ; Inlined branchless clamp floor >= 0
    not   t2, t2
    and   a0, a0, t2                  ; a0 = max(0, v)
    li    t3, 255
    slt   t4, t3, a0                  ; t4 = (255 < a0) ? 1 : 0
    neg   t4, t4
    or    a0, a0, t4
    andi  a0, a0, 255                 ; a0 = min(255, a0)
    ret`,
      compilerNotes:
        'Look at `process_pixel_sample_O2_x86`: `imul` became `lea`, `idiv 4` became `sar 2`, `call clamp_u8` was inlined, and the two `if` branches inside `clamp_u8` became `cmovns` + `cmovg`!',
      annotations: [
        {
          lines: '24-28',
          title: 'x86-64 `lea` Multiply-by-5 + Biased `sar 2` Divide-by-4',
          explanation:
            'Replaces `imul` + 20-cycle `idiv` with 1-cycle address generation (`[rdi + rdi*4]`) and an arithmetic right shift.',
        },
        {
          lines: '30-35',
          title: 'Inlined Zero-Branch Clamp (`cmovns` + `cmovg`)',
          explanation:
            'Because `add edx, esi` already updates `SF` in `RFLAGS`, `cmovns eax, edx` immediately clamps negative results to `0` without even executing a `cmp` instruction!',
        },
      ],
    },
    {
      language: 'python',
      label: 'C++ Struct Layout Calculator & Peephole Assembly Optimizer (Python 3)',
      filename: 'struct_layout_and_peephole.py',
      code: `def analyze_cpp_struct(name: str, fields: list[tuple[str, int, int]]) -> dict:
    """
    Given [(field_name, size_bytes, align_bytes), ...], computes exact byte offsets,
    internal padding, tail padding, and sizeof(struct).
    """
    offset = 0
    max_align = 1
    internal_pad = 0
    layout = []

    for fname, size, align in fields:
        max_align = max(max_align, align)
        pad = (align - (offset % align)) % align
        internal_pad += pad
        offset += pad
        layout.append((fname, offset, size, pad))
        offset += size

    tail_pad = (max_align - (offset % max_align)) % max_align
    total_size = offset + tail_pad
    payload = sum(f[1] for f in fields)

    print(f"=== struct {name} (sizeof={total_size}B, alignof={max_align}B) ===")
    for fname, start, size, pad in layout:
        pad_note = f" [+{pad}B internal pad before]" if pad else ""
        print(f"  +{start:2d}..+{start+size-1:2d} ({size}B): {fname}{pad_note}")
    if tail_pad:
        print(f"  +{offset:2d}..+{total_size-1:2d} ({tail_pad}B): [TAIL PADDING]")
    print(f"  Summary: Payload={payload}B | Wasted Padding={internal_pad + tail_pad}B\\n")
    return {"sizeof": total_size, "padding": internal_pad + tail_pad}

if __name__ == "__main__":
    bad_fields = [
        ("active",   1, 1),
        ("energy",   8, 8),
        ("layer_id", 4, 4),
        ("mesh_ptr", 8, 8),
        ("flags",    1, 1),
    ]
    analyze_cpp_struct("BadParticle", bad_fields)

    # Sort fields by alignment descending (Largest -> Smallest)
    packed_fields = sorted(bad_fields, key=lambda f: (-f[2], -f[1]))
    analyze_cpp_struct("PackedParticle", packed_fields)`,
      compilerNotes:
        'Run with `python3 struct_layout_and_peephole.py`. Matches the exact C++ ABI struct layout rules implemented by GCC, Clang, and MSVC.',
      annotations: [
        {
          lines: '12-16',
          title: 'Modular Alignment Padding Formula `(align - (offset % align)) % align`',
          explanation:
            'Handles both aligned offsets (`offset % align == 0 -> pad = 0`) and misaligned offsets in a single branchless expression.',
        },
        {
          lines: '18-19',
          title: 'Tail Padding Calculation',
          explanation:
            'Rounds the final offset up to the nearest multiple of `max_align` so contiguous struct arrays remain aligned.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch17-q1',
      number: 1,
      title: 'Reverse-Engineering an x86-64 LEA + Shift Sequence',
      category: 'Strength Reduction',
      prompt:
        'An x86-64 C++ function receives integer `x` in register `edi` and executes:\n`lea eax, [rdi + rdi*4]`\n`shl eax, 1`\n`ret`\nIf this function computes `return K * x;`, what is the exact decimal integer value of `K`?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['10'],
      acceptedAnswers: ['10', '10*x', 'k=10'],
      hint1: {
        title: 'Evaluate the LEA Instruction First, Then the Left Shift',
        nudge:
          'Check Preset 2 ("Strength Reduction & Magic Division") in Tab 1 of the CompilerOptLab! What does `[rdi + rdi*4]` equal in terms of `x`?',
        labActionLabel: 'Inspect Preset 2 (x * 10) in Tab 1 of CompilerOptLab',
      },
      hint2: {
        title: 'Combine (x + 4x) with Shift Left by 1',
        skeleton: 'lea eax, [rdi + rdi*4] computes 1*x + 4*x = 5*x. Then shl eax, 1 multiplies 5*x by 2^1 = 2.',
        latex: '\\text{EAX} = (x + 4x) \\ll 1 = (5x) \\times 2 = 10x \\implies K = 10',
      },
      fullSolution: {
        explanation:
          '`lea eax, [rdi + rdi*4]` computes `x + 4*x = 5*x` in 1 clock cycle, and `shl eax, 1` doubles it to `10*x`. Therefore K = 10.',
        latex: '2 \\times (1 + 4)x = 10x',
        finalValue: '10',
      },
    },
    {
      id: 'ch17-q2',
      number: 2,
      title: 'Calculating sizeof(Struct) With Internal and Tail Padding',
      category: 'Struct Memory Alignment',
      prompt:
        'On a 64-bit system, consider the C++ struct:\n`struct FrameHeader { char tag; double pts; char flag; };`\nwhere `char` has size 1 (alignment 1) and `double` has size 8 (alignment 8). Including both internal alignment padding before `pts` and tail padding after `flag`, what is `sizeof(FrameHeader)` in bytes?',
      placeholder: 'Enter an integer in bytes',
      expectedKeywords: ['24'],
      acceptedAnswers: ['24', '24 bytes'],
      hint1: {
        title: 'Build FrameHeader in Tab 2 of the CompilerOptLab!',
        nudge:
          '`tag` sits at offset `+0` (1B). Because `double pts` requires 8-byte alignment, how many internal padding bytes must precede `pts`? And after `flag` (1B), what multiple of 8 must the total size reach?',
        labActionLabel: 'Test char + double + char in Tab 2 (Struct Alignment Lab)',
      },
      hint2: {
        title: 'Sum Field Bytes + Internal Padding + Tail Padding',
        skeleton: 'tag (1B at +0) + 7B internal pad (+1..+7) + pts (8B at +8..+15) + flag (1B at +16) + 7B tail pad (+17..+23) = 24 bytes.',
        latex: '\\text{sizeof(FrameHeader)} = 1 + 7_{\\text{pad}} + 8 + 1 + 7_{\\text{tail}} = 24\\text{ bytes}',
      },
      fullSolution: {
        explanation:
          '`tag` occupies byte 0, followed by 7 bytes of internal padding so `double pts` starts at aligned offset +8 (bytes 8..15). `flag` occupies byte 16, followed by 7 bytes of tail padding so `sizeof(FrameHeader)` is a multiple of `alignof(double) = 8`, yielding 24 bytes. (Note: reordering to `{ double pts; char tag; char flag; }` shrinks it to 16 bytes!)',
        latex: '8 + 8 + 8 = 24\\text{ bytes}',
        finalValue: '24',
      },
    },
    {
      id: 'ch17-q3',
      number: 3,
      title: 'Minimum Size After Optimal Struct Reordering',
      category: 'Struct Packing Optimization',
      prompt:
        'If you reorder the fields of `struct FrameHeader { char tag; double pts; char flag; };` from Question 2 into optimal alignment order (`{ double pts; char tag; char flag; }`), what is the new `sizeof(FrameHeader)` in bytes?',
      placeholder: 'Enter an integer in bytes',
      expectedKeywords: ['16'],
      acceptedAnswers: ['16', '16 bytes'],
      hint1: {
        title: 'Place Both 1-Byte Chars Together After the 8-Byte Double',
        nudge:
          'When `double pts` occupies offsets `+0..+7`, both `tag` (`+8`) and `flag` (`+9`) share the second 8-byte word (`+8..+15`)!',
      },
      hint2: {
        title: 'Round 10 Bytes Up to the Next Multiple of 8',
        skeleton: 'pts (8B at +0..+7) + tag (1B at +8) + flag (1B at +9) = 10 bytes. Rounding up to a multiple of max_align = 8 gives 16 bytes (6B tail padding).',
        latex: '\\left\\lceil \\frac{8 + 1 + 1}{8} \\right\\rceil \\times 8 = 16\\text{ bytes}',
      },
      fullSolution: {
        explanation:
          'Placing `double pts` first (`+0..+7`) followed by `char tag` (`+8`) and `char flag` (`+9`) uses 10 bytes of payload and 6 bytes of tail padding, reducing `sizeof(FrameHeader)` from 24 bytes to 16 bytes.',
        latex: '16\\text{ bytes}',
        finalValue: '16',
      },
    },
    {
      id: 'ch17-q4',
      number: 4,
      title: 'Unlocking SIMD Auto-Vectorization When Pointers Might Overlap',
      category: 'Pointer Aliasing',
      prompt:
        'In C++20 (GCC / Clang / MSVC), what pointer qualifier keyword (starting with `__`) do systems engineers add to `float* __ out, const float* __ in` to guarantee to the compiler that the two buffers do not overlap in memory (no pointer aliasing)?',
      placeholder: 'e.g., __restrict',
      expectedKeywords: ['restrict'],
      acceptedAnswers: ['__restrict', 'restrict', '__restrict__'],
      hint1: {
        title: 'Check Line 1 of Preset 4 in Tab 1 of the CompilerOptLab',
        nudge:
          'Inspect Preset 4 ("Loop-Invariant Hoisting & __restrict SIMD") in Tab 1 of the lab to see the exact qualifier keyword on `out` and `in`.',
        labActionLabel: 'Load Preset 4 in Tab 1 of CompilerOptLab',
      },
      hint2: {
        title: 'The C/C++ No-Aliasing Keyword',
        skeleton: 'In C99 it is `restrict`; in C++ compilers (GCC/Clang/MSVC) it is spelled `__restrict` (or `__restrict__`).',
        latex: '\\texttt{float* \\_\\_restrict out, const float* \\_\\_restrict in}',
      },
      fullSolution: {
        explanation:
          'The `__restrict` qualifier promises the compiler that memory accessed via `out` does not overlap (alias) with `in`, enabling Loop-Invariant Code Motion (LICM) and SIMD vectorization (`mulps` / `vfmul.vf`).',
        latex: '\\texttt{\\_\\_restrict}',
        finalValue: '__restrict',
      },
    },
    {
      id: 'ch17-q5',
      number: 5,
      title: 'Evaluating an Inlined Branchless CMOV Clamp Sequence',
      category: 'Branchless Assembly',
      prompt:
        'An x86-64 function executes:\n`mov edi, -15`\n`xor eax, eax`\n`test edi, edi`\n`cmovns eax, edi`\nWhat decimal integer is stored in `eax` after `cmovns eax, edi` executes?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['0'],
      acceptedAnswers: ['0', 'eax=0', 'zero'],
      hint1: {
        title: 'What Does cmovns Mean?',
        nudge:
          '`cmovns` stands for **Conditional Move if Not Sign** (i.e., move ONLY if `SF == 0`, meaning the tested number is non-negative `>= 0`).',
      },
      hint2: {
        title: 'Check the Sign Flag (SF) for edi = -15',
        skeleton: 'Since edi = -15 is negative, `test edi, edi` sets `SF = 1`. Because `SF` IS set, `cmovns` (Not Sign) does NOT overwrite `eax`, leaving `eax = 0`!',
        latex: '\\text{edi} = -15 < 0 \\implies \\text{SF} = 1 \\implies \\texttt{cmovns} \\text{ does not move} \\implies \\text{EAX} = 0',
      },
      fullSolution: {
        explanation:
          '`xor eax, eax` initializes `eax = 0`. `test edi, edi` with `edi = -15` sets `SF = 1` (negative). Because `cmovns` copies `edi` to `eax` only when `SF == 0` (non-negative), the move does not occur and `eax` remains `0` (branchlessly clamping `-15` to `0`).',
        latex: '\\max(0, -15) = 0',
        finalValue: '0',
      },
    },
    {
      id: 'ch17-q6',
      number: 6,
      title: 'Identifying When Tail-Call Optimization (TCO) Can Apply',
      category: 'Tail-Call Optimization',
      prompt:
        'Compare Function A: `int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }` against Function B: `int g(int n, int acc) { return n <= 1 ? acc : g(n - 1, acc * n); }`. Which function (`A` or `B`) can a `-O2` compiler optimize via Tail-Call Optimization (TCO) into a zero-stack loop using `jmp` instead of `call`?',
      placeholder: 'Enter A or B',
      expectedKeywords: ['b'],
      acceptedAnswers: ['b', 'function b', 'g'],
      hint1: {
        title: 'Which Function Has No Work Remaining After the Recursive Call Returns?',
        nudge:
          'In Function A, after `f(n - 1)` returns, the caller still has to multiply the result by `n` (`n * ...`). In Function B, `acc * n` is computed *before* the recursive call!',
      },
      hint2: {
        title: 'Tail Position Requirement',
        skeleton: 'Function B\'s recursive call `g(n - 1, acc * n)` is in true tail position (nothing happens after it returns), so `-O2` compiles Function B into a simple `jmp` loop with O(1) stack space.',
        latex: '\\text{Function B: } \\texttt{return g(n - 1, acc * n);} \\implies \\text{Tail Call (O(1) Stack)}',
      },
      fullSolution: {
        explanation:
          'Function B (`g`) performs the multiplication `acc * n` inside the argument list *before* invoking `g(n - 1, acc * n)`, placing the recursive call in exact tail position so `-O2` replaces `call` + `ret` with an in-place register update and `jmp`.',
        latex: '\\text{B}',
        finalValue: 'B',
      },
    },
  ],
  miniProject: {
    title: 'C++ Struct Layout Optimizer & Peephole Assembly Analyzer',
    tagline:
      'Build an automated ABI struct padding calculator, optimal field-reordering engine, and 4-pass peephole assembly optimizer in C++20 or Python.',
    overview:
      'In this mini-project, you will build a two-stage compiler systems tool: (1) a **C++ ABI Struct Layout & Packing Optimizer** that computes exact field byte offsets, internal alignment padding, tail padding, `sizeof(Struct)`, and the optimal largest-to-smallest field ordering; and (2) a **4-Pass Peephole Assembly Optimizer** that transforms unoptimized `-O0`-style assembly instructions by applying Constant Folding, Strength Reduction (`MUL x, 2^k` $\\to$ `SHL x, k` and `MUL x, 5` $\\to$ `LEA`), Redundant `MOV` Elimination, and Dead-Store / Identity Pruning (`ADD x, 0`).',
    specifications: [
      'Implement `compute_struct_layout(fields)` enforcing Natural Field Alignment (`offset % align == 0`) and Tail Padding (`sizeof % max_align == 0`).',
      'Implement `optimize_struct_fields(fields)` sorting fields by alignment descending (`alignof` largest $\\to$ smallest) and report exact bytes saved.',
      'Implement a peephole optimizer over assembly instructions that rewrites: (a) `ADD dst, 0` or `MOV r, r` $\\to$ eliminated; (b) `MUL reg, 8` $\\to$ `SHL reg, 3`; (c) `MUL reg, 5` $\\to$ `LEA reg, [reg + reg*4]`.',
      'Verify all 4 test cases and confirm the checklist items below.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>

struct FieldDef {
    std::string name;
    int size;
    int align;
};

struct LayoutReport {
    int total_size;
    int payload_bytes;
    int internal_padding;
    int tail_padding;
};

LayoutReport compute_struct_layout(const std::vector<FieldDef>& fields) {
    int offset = 0, max_align = 1, internal_pad = 0, payload = 0;
    for (const auto& f : fields) {
        max_align = std::max(max_align, f.align);
        int pad = (f.align - (offset % f.align)) % f.align;
        internal_pad += pad;
        offset += pad + f.size;
        payload += f.size;
    }
    int tail_pad = (max_align - (offset % max_align)) % max_align;
    return {offset + tail_pad, payload, internal_pad, tail_pad};
}

std::vector<std::string> run_peephole_optimizer(const std::vector<std::string>& raw_asm) {
    std::vector<std::string> opt;
    for (const auto& ins : raw_asm) {
        if (ins == "ADD eax, 0" || ins == "MOV eax, eax") {
            continue; // Dead identity instruction eliminated!
        } else if (ins == "IMUL eax, 8") {
            opt.push_back("SHL eax, 3"); // Strength reduction: * 8 -> << 3
        } else if (ins == "IMUL eax, 5") {
            opt.push_back("LEA eax, [rax + rax*4]"); // Strength reduction: * 5 -> 1-cycle LEA
        } else if (ins == "MOV eax, 0") {
            opt.push_back("XOR eax, eax"); // 2-byte zero idiom
        } else {
            opt.push_back(ins);
        }
    }
    return opt;
}

int main() {
    std::vector<FieldDef> naive = {
        {"active", 1, 1}, {"energy", 8, 8}, {"layer_id", 4, 4}, {"mesh_ptr", 8, 8}, {"flags", 1, 1}
    };
    auto rep_naive = compute_struct_layout(naive);

    auto sorted = naive;
    std::stable_sort(sorted.begin(), sorted.end(), [](const FieldDef& a, const FieldDef& b) {
        return a.align > b.align;
    });
    auto rep_opt = compute_struct_layout(sorted);

    std::cout << "Naive sizeof=" << rep_naive.total_size << "B (pad="
              << (rep_naive.internal_padding + rep_naive.tail_padding) << "B) -> "
              << "Optimized sizeof=" << rep_opt.total_size << "B (pad="
              << (rep_opt.internal_padding + rep_opt.tail_padding) << "B)\\n";

    std::vector<std::string> raw = {
        "MOV eax, 0", "ADD eax, edi", "ADD eax, 0", "IMUL eax, 5", "MOV eax, eax", "IMUL eax, 8"
    };
    auto opt_asm = run_peephole_optimizer(raw);
    std::cout << "Optimized Instructions (" << opt_asm.size() << "):\\n";
    for (const auto& s : opt_asm) std::cout << "  " << s << "\\n";
    return 0;
}`,
    pythonStarterCode: `def compute_struct_layout(fields: list[tuple[str, int, int]]) -> dict:
    offset, max_align, internal_pad, payload = 0, 1, 0, 0
    for _, size, align in fields:
        max_align = max(max_align, align)
        pad = (align - (offset % align)) % align
        internal_pad += pad
        offset += pad + size
        payload += size
    tail_pad = (max_align - (offset % max_align)) % max_align
    return {
        "total_size": offset + tail_pad,
        "payload": payload,
        "internal_pad": internal_pad,
        "tail_pad": tail_pad,
        "total_pad": internal_pad + tail_pad,
    }

def run_peephole_optimizer(raw_asm: list[str]) -> list[str]:
    opt = []
    for ins in raw_asm:
        if ins in ("ADD eax, 0", "MOV eax, eax"):
            continue  # Dead identity operation eliminated
        elif ins == "IMUL eax, 8":
            opt.append("SHL eax, 3")
        elif ins == "IMUL eax, 5":
            opt.append("LEA eax, [rax + rax*4]")
        elif ins == "MOV eax, 0":
            opt.append("XOR eax, eax")
        else:
            opt.append(ins)
    return opt

if __name__ == "__main__":
    naive = [("active", 1, 1), ("energy", 8, 8), ("layer_id", 4, 4), ("mesh_ptr", 8, 8), ("flags", 1, 1)]
    r_naive = compute_struct_layout(naive)
    packed = sorted(naive, key=lambda f: -f[2])
    r_opt = compute_struct_layout(packed)
    print(f"Naive sizeof={r_naive['total_size']}B (pad={r_naive['total_pad']}B) -> "
          f"Optimized sizeof={r_opt['total_size']}B (pad={r_opt['total_pad']}B)")

    raw = ["MOV eax, 0", "ADD eax, edi", "ADD eax, 0", "IMUL eax, 5", "MOV eax, eax", "IMUL eax, 8"]
    opt_asm = run_peephole_optimizer(raw)
    print(f"Optimized Instructions ({len(opt_asm)}):", opt_asm)`,
    testCases: [
      {
        id: 'ch17-tc1',
        input: 'BadParticle: bool(1B), double(8B), int32_t(4B), void*(8B), char(1B)',
        expectedOutput: 'Naive sizeof = 40B (internal_pad = 11B, tail_pad = 7B, total_pad = 18B)',
        rationale:
          'Verifies +7B internal padding before `double`, +4B internal padding before `void*`, and +7B tail padding at the end.',
      },
      {
        id: 'ch17-tc2',
        input: 'PackedParticle (Sorted Largest -> Smallest): double(8B), void*(8B), int32_t(4B), bool(1B), char(1B)',
        expectedOutput: 'Optimized sizeof = 24B (internal_pad = 0B, tail_pad = 2B, saves 16 bytes = 40%)',
        rationale:
          'Verifies sorting fields by descending alignment eliminates all 11 bytes of internal padding and shrinks tail padding from 7B to 2B.',
      },
      {
        id: 'ch17-tc3',
        input: 'SensorPacket: char(1B), double(8B), int16_t(2B), int32_t(4B), char(1B) -> Reordered',
        expectedOutput: 'Naive sizeof = 32B (16B padding) -> Optimized sizeof = 16B (0B padding, 50% savings)',
        rationale:
          'Verifies a 16-byte payload with mixed 8B/4B/2B/1B fields packs into exactly 16 bytes with zero wasted bytes.',
      },
      {
        id: 'ch17-tc4',
        input: 'Peephole sequence: ["MOV eax, 0", "ADD eax, edi", "ADD eax, 0", "IMUL eax, 5", "MOV eax, eax", "IMUL eax, 8"]',
        expectedOutput: '4 optimized instructions: ["XOR eax, eax", "ADD eax, edi", "LEA eax, [rax + rax*4]", "SHL eax, 3"]',
        rationale:
          'Verifies zero-idiom substitution, dead identity pruning (`ADD 0`, `MOV r, r`), and strength reduction (`*5` -> `LEA`, `*8` -> `SHL 3`).',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch17-chk1',
        label: 'Natural Field Alignment Rule (`offset % align == 0`)',
        verificationDetail:
          'Confirm every field offset is rounded up to the nearest multiple of its alignment requirement.',
      },
      {
        id: 'ch17-chk2',
        label: 'Struct Tail Padding Rule (`sizeof % max_align == 0`)',
        verificationDetail:
          'Confirm total struct size is rounded up to a multiple of the largest field alignment.',
      },
      {
        id: 'ch17-chk3',
        label: 'Automatic Descending-Alignment Field Reordering',
        verificationDetail:
          'Confirm sorting fields from `align=8` down to `align=1` achieves the theoretical minimum `sizeof(Struct)`.',
      },
      {
        id: 'ch17-chk4',
        label: 'Peephole Strength Reduction & Dead-Instruction Elimination',
        verificationDetail:
          'Confirm redundant identity ops are pruned and constant multiplies are lowered to `LEA` and bit shifts.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 17 Boss Gate: The Systems Compiler & Memory Layout Architect',
    examinerPersona:
      'You are Principal LLVM Compiler & Performance Architect Dr. Lattner. You test whether the student can reverse-engineer `-O2` x86-64 and RISC-V assembly back into C++20, explain Strength Reduction (`lea`, biased `sar`, magic reciprocal multiplication), calculate exact C++ struct byte offsets and internal/tail padding before and after field reordering, and diagnose Pointer Aliasing (`__restrict`), Tail-Call Optimization, and Undefined Behavior.',
    syllabusTopics: [
      'Reverse-engineering `-O0` vs. `-O2`/`-O3` assembly back into C++20 via ABI argument/return registers and loop patterns',
      'Strength Reduction (`lea` fast multiplication, signed division via bias + `sar`/`srai`, and magic reciprocal multiplication for `/ 3`, `/ 10`)',
      'Function Inlining, Loop-Invariant Code Motion (LICM), Tail-Call Optimization (TCO), and Branchless `cmov`',
      'Pointer Aliasing hazards and unlocking LICM & SIMD auto-vectorization with `__restrict`',
      'C++ Struct Alignment Laws (natural field alignment, internal padding, tail padding, `sizeof`, `alignof`, and AoS vs. SoA)',
      'C++ Undefined Behavior (UB) and why signed integer overflow lets `-O2` compilers delete broken safety checks',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain: (a) why **Pointer Aliasing** prevents a `-O2`/`-O3` compiler from hoisting a pointer load out of a loop or auto-vectorizing it with SIMD (and how **`__restrict`** or a local register accumulator fixes it), OR (b) why **C++ Undefined Behavior (UB)** causes an optimizing compiler to delete a naive signed overflow check like `if (a + b < a)` (and how to write it safely), OR how **Tail-Call Optimization (TCO)** turns tail recursion into an $O(1)$-stack `jmp` loop.',
      q2CalculationFocus:
        'Give an unseen 64-bit C++ `struct` with 4 or 5 poorly ordered fields mixing `char`/`bool` (1B), `int16_t` (2B), `int32_t`/`float` (4B), and `double`/`void*` (8B) (different from `BadParticle` and `SensorPacket`). Ask the student to compute: (a) the exact byte offset of every field, total internal padding, tail padding, and `sizeof(Struct)` in its original order, AND (b) the new `sizeof(Struct)` and bytes saved after reordering the fields optimally.',
      q3AppliedScenarioFocus:
        'Provide a short 5–7 line unseen `-O2` x86-64 (or RISC-V) assembly function that uses **`lea`**, arithmetic shifts (`shl`/`sar`), and/or branchless **`cmov`** (different from the worked examples), and ask the student to reverse-engineer the exact algebraic C++ expression or `if/else` statement it computes and explain why the compiler emitted those instructions instead of `imul`/`idiv`/branches.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly explains how overlapping pointers change observable loop semantics without `__restrict` (or accurately explains signed overflow UB / Tail-Call frame reuse).',
      'Award full credit on Q2 if the student computes every field\'s aligned offset (`offset % align == 0`), includes the final tail padding (`sizeof % max_align == 0`), and gives the exact minimum reordered size.',
      'Award full credit on Q3 if the student accurately decodes the `lea`/shift/`cmov` sequence into its exact C++ arithmetic/conditional equivalent and explains the cycle-latency / branch-predictor advantage.',
    ],
  },
};
