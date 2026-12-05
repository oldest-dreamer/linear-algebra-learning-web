import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch15Content: ChapterContent = {
  meta: getChapterMeta(15)!,
  overview:
    'In Chapter 14, our assembly programs executed in a straight sequential line (`PC = PC + 4`). Real software makes decisions, repeats loops millions of times per frame, and dispatches multi-way `switch` tables. In Chapter 15, you will master how CPUs alter the Program Counter (`PC` / `RIP`): comparing RISC-V\'s flagless single-instruction compare-and-branch (`beq, bne, blt, bge, bltu, bgeu`) against x86-64\'s two-step `cmp`/`test` + `RFLAGS` (`ZF, SF, CF, OF`) + conditional jump (`jcc`) architecture. You will dissect the notorious Signed vs. Unsigned Branch Trap (why `-1 = 0xFFFFFFFF` is smaller than `5` in signed `blt`/`jl` yet larger than `5` in unsigned `bltu`/`jb`), compile C++ `if/else`, `while`, `for`, short-circuit `&&`/`||`, and $O(1)$ `switch` jump tables using Condition Inversion, calculate exact PC-relative branch offsets (`Target = PC + Offset`) for ASLR position-independent code, and eliminate branch mispredictions in After Effects / DaVinci Resolve pixel loops using branchless `cmov` and SIMD masks.',
  learningObjectives: [
    'Contrast unconditional direct jumps (`j`/`jal` and `jmp`) and indirect register jumps (`jr rs1` / `jmp rax`) against conditional branches that inspect runtime values.',
    'Compare RISC-V\'s flagless direct compare-and-branch instructions (`beq`, `bne`, `blt`, `bge`, `bltu`, `bgeu`) against x86-64\'s two-step `cmp`/`test` + `RFLAGS` (`ZF`, `SF`, `CF`, `OF`) + `jcc` mechanism.',
    'Explain the Signed vs. Unsigned Branch Trap (`0xFFFFFFFF = -1` signed vs. `4,294,967,295` unsigned) and prove why signed `jl` tests `SF != OF` whereas unsigned `jb` tests `CF == 1`.',
    'Compile C++ `if/else`, `while`, `for` loops, short-circuit `&&`/`||`, and $O(1)$ `switch` indirect jump tables into RISC-V and x86-64 assembly using Condition Inversion.',
    'Calculate exact signed PC-relative branch byte offsets (`Offset = Target - PC`) for forward branches and backward loop jumps, and explain why PC-relative encoding enables Position-Independent Code (PIC) and ASLR.',
    'Replace unpredictable data-dependent branches in inner pixel/shader loops with branchless conditional moves (`cmovcc`) and `slt` bitmasks to avoid CPU pipeline flushes and GPU warp divergence.',
  ],
  sections: [
    {
      id: 'ch15-sec1',
      title: '1. Modifying the Program Counter: Unconditional Jumps, RISC-V Flagless Branches & x86-64 RFLAGS',
      summary:
        'Control flow is the hardware mechanism for overriding PC + 4 with a target address, either unconditionally or conditioned on a register comparison or status flag.',
      paragraphs: [
        'By default, the processor fetches and executes instructions sequentially (`PC_next = PC + 4` in RISC-V). **Control flow** instructions override `PC_next` with a new target address. **Unconditional Jumps** always update the Program Counter (`PC` in RISC-V, `RIP` in x86-64):\n- **Direct Jump (`j label` in RISC-V / `jmp label` in x86-64):** In RISC-V, `j label` is an assembler pseudo-instruction for `jal x0, label` (*Jump and Link*, discarding the return address into hardwired zero `x0`).\n- **Indirect Jump (`jr rs1` in RISC-V / `jmp rax` in x86-64):** Loads `PC` directly from a register (`PC <- R[rs1]`, encoded as `jalr x0, 0(rs1)` in RISC-V). Indirect jumps enable $O(1)$ `switch` jump tables and function pointers.',
        'When a jump depends on a runtime condition (`if (a < b)`), modern processor ISAs split into two distinct architectural philosophies:\n1. **RISC-V Flagless Compare-and-Branch (1 Instruction, 0 Status Flags):** RISC-V intentionally omits a global condition-code flags register (`EFLAGS`/`CPSR`) because a single shared flags register creates false data dependencies across superscalar out-of-order execution pipelines. Instead, a single 32-bit B-type instruction reads two registers (`rs1` and `rs2`), compares them inside the ALU, and branches immediately: **`beq`** ($==$), **`bne`** ($\\neq$), **`blt`** ($<_{\\text{signed}}$), **`bge`** ($\\ge_{\\text{signed}}$), **`bltu`** ($<_{\\text{unsigned}}$), and **`bgeu`** ($\\ge_{\\text{unsigned}}$). Convenience pseudo-instructions like `bgt a, b, lbl` and `ble a, b, lbl` simply swap operands into `blt b, a, lbl` and `bge b, a, lbl`!\n2. **x86-64 Two-Step `cmp`/`test` + `RFLAGS` + `jcc`:** x86-64 separates comparison from branching across two instructions mediated by the 64-bit **`RFLAGS`** status register.',
        'In x86-64 (Intel syntax), **`cmp A, B`** performs the internal subtraction $A - B$, **discards the numeric result**, and updates four critical 1-bit status flags in `RFLAGS` (which we built in hardware in Chapter 11):\n- **`ZF` (Zero Flag):** Set to `1` iff $A - B == 0$ (meaning $A == B$).\n- **`SF` (Sign Flag):** Set to `1` iff the Most Significant Bit (bit 31 or 63) of $A - B$ is `1` (meaning the two\'s complement difference is negative).\n- **`CF` (Carry / Unsigned Borrow Flag):** Set to `1` iff unsigned subtraction $A - B$ required an **unsigned borrow** (meaning $A <_{\\text{unsigned}} B$).\n- **`OF` (Signed Overflow Flag):** Set to `1` iff signed two\'s complement subtraction $A - B$ overflowed (the sign of $A$ and $B$ differed, and the sign of $A - B$ flipped).\nSimilarly, **`test A, B`** computes bitwise $A \\;\\&\\; B$, discards the result, clears `CF = 0, OF = 0`, and updates `ZF` and `SF`. Compilers emit `test eax, eax` as the most compact instruction to check whether `eax == 0` (`je`) or `eax < 0` (`js`).',
      ],
      keyFormulas: [
        {
          label: 'x86-64 CMP Internal Subtraction & RFLAGS Update',
          latex: '\\texttt{cmp } A, B \\implies D = A - B \\text{ (discarded)}; \\quad \\text{ZF} = (D == 0),\\; \\text{SF} = D_{\\text{MSB}},\\; \\text{CF} = (A <_{\\text{u}} B),\\; \\text{OF} = (A_{\\text{msb}} \\neq B_{\\text{msb}}) \\land (D_{\\text{msb}} \\neq A_{\\text{msb}})',
          explanation:
            'In Intel syntax, `cmp dst, src` always subtracts the second operand (`src`) from the first operand (`dst`).',
        },
        {
          label: 'RISC-V Flagless B-Type Conditional Branch',
          latex: '\\text{PC}_{\\text{next}} = \\begin{cases} \\text{PC} + \\text{SignExt}(\\text{imm}_{13}) & \\text{if } \\text{Cond}(R[\\text{rs1}], R[\\text{rs2}]) \\\\ \\text{PC} + 4 & \\text{otherwise} \\end{cases}',
          explanation:
            'RISC-V compares two general-purpose registers and updates PC in a single instruction without reading or writing any status register.',
        },
      ],
      realWorldCallout: {
        domain: 'Out-of-Order Superscalar CPU Design (Apple M4 / AMD Zen 5 / RISC-V)',
        headline: 'Why RISC-V Abolished the Status Flags Register',
        body: 'In x86-64, nearly every arithmetic instruction (`add`, `sub`, `inc`, `and`) overwrites `ZF, SF, CF, OF` in `RFLAGS`. To execute 6 arithmetic instructions in parallel out of order, an x86-64 chip must build complex hardware "Flag Renaming Tables". By folding the comparison directly into `beq`/`blt`, RISC-V avoids flag register contention completely!',
      },
      interactivePrompt:
        'In Tab 1 of the ControlFlowBranchLab above, select Preset 1 ("if/else Signed vs. Unsigned Trap") and toggle between RISC-V (`blt`/`bltu`) and x86-64 (`cmp` + `RFLAGS` + `jl`/`jb`).',
    },
    {
      id: 'ch15-sec2',
      title: '2. The Signed vs. Unsigned Branch Trap (Why -1 Is Larger Than +5 in Unsigned Assembly)',
      summary:
        'The 32-bit pattern 0xFFFFFFFF is simultaneously -1 (signed) and 4,294,967,295 (unsigned). Only the branch opcode tells the CPU which interpretation to use.',
      paragraphs: [
        'One of the deadliest bugs in C, C++, and assembly programming is mixing **signed** and **unsigned** integer comparisons. Inside a 32-bit register, the hex value `0xFFFFFFFF` is simultaneously **$-1$** in signed Two\'s Complement (`int32_t`) and **$4,294,967,295$** ($2^{32}-1$) as an unsigned integer (`uint32_t`). The register itself stores no "type tag"—only the **branch instruction** determines whether `0xFFFFFFFF` is treated as smaller than `5` or larger than `5`!',
        'To distinguish signed from unsigned jumps, **RISC-V** appends a **`u`** suffix for unsigned (`blt` / `bge` for signed vs. `bltu` / `bgeu` for unsigned), while **x86-64** uses two completely different English words:\n- **Signed Two\'s Complement uses "Less" (`L`) and "Greater" (`G`):**\n  - `jl` (*Jump if Less*, $A <_{\\text{signed}} B$): Jumps iff **`SF != OF`** ($\\text{SF} \\oplus \\text{OF} == 1$).\n  - `jge` (*Jump if Greater or Equal*, $A \\ge_{\\text{signed}} B$): Jumps iff **`SF == OF`**.\n  - `jg` (*Jump if Greater*, $A >_{\\text{signed}} B$): Jumps iff **`ZF == 0 && SF == OF`**.\n  - `jle` (*Jump if Less or Equal*, $A \\le_{\\text{signed}} B$): Jumps iff **`ZF == 1 || SF != OF`**.\n- **Unsigned Integer uses "Below" (`B`) and "Above" (`A`):**\n  - `jb` (*Jump if Below*, $A <_{\\text{unsigned}} B$): Jumps iff **`CF == 1`** (unsigned borrow occurred).\n  - `jae` (*Jump if Above or Equal*, $A \\ge_{\\text{unsigned}} B$): Jumps iff **`CF == 0`**.\n  - `ja` (*Jump if Above*, $A >_{\\text{unsigned}} B$): Jumps iff **`CF == 0 && ZF == 0`**.\n  - `jbe` (*Jump if Below or Equal*, $A \\le_{\\text{unsigned}} B$): Jumps iff **`CF == 1 || ZF == 1`**.',
        'Why does signed `jl` check **`SF != OF`** rather than just `SF == 1`? Suppose `A = -2,000,000,000` (`0x88CA6C00`) and `B = +1,000,000,000` (`0x3B9ACA00`). Clearly $A < B$, yet $A - B = -3,000,000,000$ overflows the 32-bit signed range and wraps around to a *positive* two\'s complement bit pattern (`SF = 0`), while setting signed overflow `OF = 1`! Because `OF = 1` proves the sign bit flipped during overflow, checking `SF != OF` (`0 != 1` = True) always recovers the true mathematical signed order!\nNow trace `A = -1 (0xFFFFFFFF)` vs. `B = 5 (0x00000005)` under `cmp eax, ebx`: $A - B = \\text{0xFFFFFFFA}$ ($-6$), yielding **`ZF = 0, SF = 1, CF = 0, OF = 0`**. Signed `jl` sees `SF != OF` (`1 != 0` -> **TAKEN**, since $-1 < 5$), whereas unsigned `jb` sees `CF == 1` (`0 == 1` -> **NOT TAKEN**, since $4.29\\text{ billion} \\not< 5$)!',
      ],
      keyFormulas: [
        {
          label: 'Exact x86-64 Signed vs. Unsigned Branch Conditions in RFLAGS',
          latex: '\\begin{aligned} \\text{Signed } (A <_{\\text{s}} B) &\\iff \\texttt{jl / blt}: && (\\text{SF} \\neq \\text{OF}) \\\\ \\text{Signed } (A \\ge_{\\text{s}} B) &\\iff \\texttt{jge / bge}: && (\\text{SF} == \\text{OF}) \\\\ \\text{Unsigned } (A <_{\\text{u}} B) &\\iff \\texttt{jb / bltu}: && (\\text{CF} == 1) \\\\ \\text{Unsigned } (A \\ge_{\\text{u}} B) &\\iff \\texttt{jae / bgeu}: && (\\text{CF} == 0) \\end{aligned}',
          explanation:
            'Memorize this table: Signed comparisons inspect SF and OF; Unsigned comparisons inspect CF.',
        },
      ],
      realWorldCallout: {
        domain: 'CVE Security Vulnerabilities & Linux Kernel Bounds Checking',
        headline: 'How Implicit Signed-to-Unsigned Promotion Causes Buffer Overflow Exploits',
        body: 'In C/C++, if a function checks `if (user_len < sizeof(buf))` where `user_len` is a signed `int` (`-1`), the `sizeof` operator has type `size_t` (unsigned). The C++ compiler silently promotes the comparison to unsigned and emits `jb` / `bltu`! When an attacker passes `user_len = -1` (`0xFFFFFFFF`), the unsigned comparison sees `4,294,967,295`, or if checked as `if (offset + len < max)` wraps around, bypassing the security check.',
      },
      interactivePrompt:
        'In Tab 1 of the ControlFlowBranchLab, select Preset 1 ("1. if/else Signed vs. Unsigned Trap"), toggle between "Signed Mode (`blt`/`jl`)" and "Unsigned Trap (`bltu`/`jb`)", and watch `RFLAGS` (`SF=1, CF=0, OF=0`) send execution down opposite paths!',
    },
    {
      id: 'ch15-sec3',
      title: '3. Compiling High-Level Control Structures: Condition Inversion, Loops, Short-Circuit &&/|| & O(1) Switch Jump Tables',
      summary:
        'Compilers translate structured C++ if/else blocks, loops, and switch tables into flat 1D machine instructions using inverted branch guards and indirect pointer arrays.',
      paragraphs: [
        'When a compiler lowers `if (a < b) { then_body; } else { else_body; }` into linear assembly, the `then_body` sits immediately below the branch instruction. Therefore, we want execution to **fall through** into `then_body` when `a < b` is true, and **branch over `then_body` to `.L_else`** when `a < b` is **false**! This core compiler technique is called **Condition Inversion**:\n- High-level `<` inverts to assembly `bge` / `jge` ($\\ge$).\n- High-level `<=` inverts to assembly `bgt` (`blt rs2, rs1`) / `jg` ($>$).\n- High-level `==` inverts to assembly `bne` / `jne` ($\\neq$).\nAt the end of `then_body`, the compiler **must** emit an unconditional jump (`j .L_end` / `jmp .L_end`) so execution does not fall through into `.L_else`!',
        'How are **`while` and `for` loops** compiled? Every `for (init; cond; step) { body; }` lowers to `init` followed by a loop. Compilers use two layouts:\n1. **Top-Tested Loop (2 branches per iteration):** At `.L_loop_top:`, test the inverted condition `!cond` to branch to `.L_exit:`; execute `body` and `step`; then execute an unconditional backward jump `j .L_loop_top`.\n2. **Guarded Bottom-Tested Loop (`-O2` Loop Rotation — 1 branch per iteration):** Check the guard once before the loop (if needed), then place a **single conditional backward branch** (`blt t0, a1, .L_loop` / `jl .L_loop`) at the bottom of the loop body! Reducing 2 branches to 1 inside a 10-million-iteration pixel loop saves 10 million instruction fetches.\nSimilarly, **short-circuit Boolean operators (`&&` and `||`)** are compiled as sequential conditional branches—never bitwise `and`/`or`—so that in `if (p != nullptr && p->x > 0)`, `beq a0, x0, .L_false` immediately skips dereferencing `p->x` when `p` is null.',
        'What about a C++ **`switch (mode)`** statement with dense cases `0, 1, 2, 3`? An `if / else if` chain takes $O(k)$ comparisons. Instead, the compiler builds a read-only array of code addresses called a **Jump Table** (`JTABLE[4] = { .L_case0, .L_case1, .L_case2, .L_case3 }`) and dispatches in **$O(1)$ constant time**:\n1. **Single-Branch Unsigned Range Check:** Check `bgeu a0, t0, .L_default` (where `t0 = 4`) or x86-64 `cmp edi, 3; ja .L_default`. Because negative numbers like `-1` have MSB = 1 (`0xFFFFFFFF > 3` unsigned), **one unsigned branch rejects both `mode < 0` and `mode > 3`**!\n2. **Scaled Lookup & Indirect Jump:** Scale `mode` by pointer size (`slli t2, a0, 2` for 4-byte RV32 pointers or `* 8` on 64-bit x86-64), load the target code address from `JTABLE[mode]`, and jump indirectly via **`jr t4`** (`jalr x0, 0(t4)`) in RISC-V or **`jmp QWORD PTR [.L_JTABLE + rdi*8]`** in x86-64!',
      ],
      keyFormulas: [
        {
          label: 'Unsigned Range-Guard Trick for Switch Jump Tables & Array Bounds',
          latex: '(0 \\le x < N) \\iff (\\text{uint32\\_t})x <_{\\text{unsigned}} N \\quad (\\text{tested by a single } \\texttt{bgeu} \\text{ or } \\texttt{jae/ja})',
          explanation:
            'Because negative signed numbers map to [2^31, 2^32 - 1] when interpreted as unsigned, a single unsigned comparison tests both the lower bound 0 and upper bound N simultaneously.',
        },
        {
          label: 'O(1) Jump Table Indirect Dispatch',
          latex: '\\text{PC} \\leftarrow \\text{MEM}[\\text{Base}_{\\text{JTABLE}} + \\text{index} \\times \\text{sizeof(code\\_ptr)}]',
          explanation:
            'Replaces a chain of k conditional branches with a single memory load and indirect register jump (`jr` / `jmp`).',
        },
      ],
      realWorldCallout: {
        domain: 'Bytecode Virtual Machines (Python CPython, LuaJIT, WebAssembly) & CPU Emulators',
        headline: 'Why Every High-Speed Emulator Uses Jump Tables for Opcode Dispatch',
        body: 'In a WebAssembly or Python bytecode interpreter, the main loop decodes an 8-bit opcode (`0..255`) and dispatches to its handler. Using a 256-entry indirect Jump Table (`jmp [DISPATCH_TABLE + rax*8]`) executes any of the 256 handlers in O(1) time without testing 255 `if/else` branches!',
      },
      interactivePrompt:
        'In Tab 1 of the ControlFlowBranchLab, select Preset 2 ("for-Loop Array Sum") to watch backward loop branching, then select Preset 3 ("switch Jump Table O(1)") to trace the indirect jump `jr` / `jmp [JTABLE + rdi*8]`.',
    },
    {
      id: 'ch15-sec4',
      title: '4. PC-Relative Branch Offsets, ASLR Position-Independence & Branchless SIMD/GPU Pixel Pipelines',
      summary:
        'Branches encode signed byte distances relative to the current PC rather than fixed RAM addresses, enabling OS address randomization (ASLR). In hot media loops, conditional moves (cmov) eliminate branch misprediction penalties.',
      paragraphs: [
        'In a 32-bit RISC-V B-type instruction (`beq`, `blt`, etc.), `opcode` (7b), `funct3` (3b), `rs1` (5b), and `rs2` (5b) consume 20 bits, leaving only **12 bits** for the target address! You cannot fit a full 32-bit or 64-bit RAM address into 12 bits. Instead, hardware uses **PC-Relative Addressing**: because instructions are at least 2-byte aligned (`offset` bit 0 is always `0`), those 12 bits encode a signed 13-bit even byte offset $\\text{imm}_{13} \\in [-4096, +4094]$ added directly to the branch instruction\'s `PC`:\n$$\\text{Target Address} = \\text{PC}_{\\text{branch}} + \\text{Offset}_{\\text{bytes}}, \\qquad \\text{Offset}_{\\text{bytes}} = \\text{Target Address} - \\text{PC}_{\\text{branch}}$$\n- **Forward Branch (`if/else` skip):** $\\text{Target} > \\text{PC} \\implies \\text{Offset} > 0$ (positive).\n- **Backward Branch (Loop repeat):** $\\text{Target} < \\text{PC} \\implies \\text{Offset} < 0$ (negative two\'s complement).\n*(Note: In x86-64, relative jumps add their signed 8-bit or 32-bit offset to the address of the **next** instruction following the jump: $\\text{Target} = \\text{RIP}_{\\text{next}} + \\text{Offset}$.)*',
        'PC-relative addressing provides a massive operating-system security benefit: **Position-Independent Code (PIC)** and **ASLR (Address Space Layout Randomization)**. When Windows, Linux, or macOS loads your executable or a shared library (`.dll` / `.so`) into RAM, it randomizes the base load address by adding a random shift $+\\Delta$ to every instruction to thwart memory exploits. Because $(\\text{Target} + \\Delta) - (\\text{PC} + \\Delta) = \\text{Target} - \\text{PC}$, **every PC-relative branch offset remains 100% identical** regardless of where the program is loaded in RAM!',
        'Finally, when is branching **harmful**? Modern CPUs fetch 15–20 instructions ahead using a hardware **Branch Predictor**. Backward loop branches are $>99\\%$ predictable, but data-dependent branches on noisy inputs (like clamping or thresholding millions of pixels per frame in **Adobe After Effects** or **DaVinci Resolve**) suffer $\\approx 50\\%$ **Branch Mispredictions**, flushing the CPU pipeline and wasting $\\sim 15$ cycles per mispredicted pixel! Even worse, on a GPU pixel shader or SIMD AVX2 vector unit, diverging `if/else` branches across a 32-thread **Warp** force the GPU to serialize both paths (**Warp Divergence**).\nTo achieve maximum throughput, engine developers write **Branchless Code**:\n- **x86-64 Conditional Move (`cmovg`, `cmovl`):** `cmp eax, 255; mov ecx, 255; cmovg eax, ecx` clamps `eax` to `255` using a data multiplexer inside the register file with **zero jumps and zero pipeline flushes**.\n- **RISC-V `slt` + Bitwise Masking:** `slt t0, a0, a1` produces `1` or `0`; negating `t0` (`sub t0, x0, t0`) creates an all-ones mask `0xFFFFFFFF` or `0x00000000` to blend values at full ALU speed!',
      ],
      keyFormulas: [
        {
          label: 'RISC-V PC-Relative Byte & Instruction Offset Formula (ASLR Invariant)',
          latex: '\\text{Offset}_{\\text{bytes}} = (\\text{Addr}_{\\text{target}} + \\Delta) - (\\text{Addr}_{\\text{branch}} + \\Delta) = \\text{Addr}_{\\text{target}} - \\text{Addr}_{\\text{branch}}, \\qquad \\text{Offset}_{\\text{instr}} = \\frac{\\text{Offset}_{\\text{bytes}}}{4}',
          explanation:
            'Because the ASLR relocation shift +Delta cancels out in subtraction, PC-relative branch encodings never need patching when relocated in memory.',
        },
        {
          label: 'Branchless Conditional Select via All-Ones Bitmask M in {0x00000000, 0xFFFFFFFF}',
          latex: 'c = (a < b), \\quad M = -c = \\texttt{sub}(0, c), \\quad \\text{Result} = (A \\;\\&\\; M) \\;|\\; (B \\;\\&\\; \\sim M)',
          explanation:
            'Eliminates control-flow branches inside inner pixel loops and SIMD/GPU shaders.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects & DaVinci Resolve Color Grading Kernels (Branchless SIMD / GPU Shaders)',
        headline: 'Why Clamping a 4K Frame (8.3 Million Pixels) With cmov Is 6x Faster Than if/else',
        body: 'A 4K RGBA frame has $3840 \\times 2160 \\times 4 = 33.1 \\text{ million}$ color channels. Clamping an HDR exposure gain with a branching `if (val > 255) val = 255;` causes millions of branch predictor flushes per second. Compiling it to branchless `cmovg` (or SIMD `vpminsd`/` vminps`) processes 8 to 16 channels per clock cycle with zero stalls!',
      },
      interactivePrompt:
        'Switch to Tab 2 ("PC-Relative Offset & ASLR Calculator") in the ControlFlowBranchLab above. Drag the Branch PC, Target PC, and ASLR Relocation Shift sliders to verify that the encoded 13-bit hex offset stays constant under ASLR!',
    },
  ],
  workedExamples: [
    {
      id: 'ch15-ex1',
      title: 'Compiling C++ if/else Using Condition Inversion vs. Branchless cmov',
      sourceStyle: 'Patterson & Hennessy / Bryant & O\'Hallaron (CS:APP)',
      problemStatement:
        'Translate the C++ statement `if (a < b) { c = a; } else { c = b; }` (for signed 32-bit `int32_t` variables) into:\n1. Standard branching **RISC-V** (`a=s0, b=s1, c=s2`) and **x86-64** (`a=eax, b=ebx, c=ecx`) using Condition Inversion.\n2. A 3-instruction **branchless x86-64** sequence using `cmovl`.',
      givenData: [
        'RISC-V registers: a = s0, b = s1, c = s2 (signed 32-bit ints)',
        'x86-64 registers: a = eax, b = ebx, c = ecx',
      ],
      steps: [
        {
          stepTitle: '1. Invert the High-Level Condition (a < b) to Jump Over the Then-Block',
          explanation:
            'To fall through into the Then-block (`c = a`) when `a < b` is true and jump to `.L_else` when `a < b` is false, we test the logical negation `!(a < b)`, which is `a >= b` (`bge` in RISC-V, `jge` in x86-64).',
          latex: '\\neg(a < b) \\iff (a \\ge b) \\implies \\text{RISC-V: } \\texttt{bge s0, s1, .L\\_else} \\quad | \\quad \\text{x86-64: } \\texttt{cmp eax, ebx; jge .L\\_else}',
        },
        {
          stepTitle: '2. Emit the Then-Block, Unconditional Jump to End, and Else-Block',
          explanation:
            'In the Then-block, set `c = a` and unconditionally jump (`j .L_end` / `jmp .L_end`) over `.L_else:`. In `.L_else:`, set `c = b`.',
          latex: '\\begin{aligned} &\\textbf{RISC-V:} && \\textbf{x86-64:} \\\\ &\\texttt{bge s0, s1, .L\\_else} && \\texttt{cmp eax, ebx} \\\\ &\\texttt{mv  s2, s0} && \\texttt{jge .L\\_else} \\\\ &\\texttt{j   .L\\_end} && \\texttt{mov ecx, eax} \\\\ &\\texttt{.L\\_else:} && \\texttt{jmp .L\\_end} \\\\ &\\texttt{mv  s2, s1} && \\texttt{.L\\_else: mov ecx, ebx} \\\\ &\\texttt{.L\\_end:} && \\texttt{.L\\_end:} \\end{aligned}',
        },
        {
          stepTitle: '3. Write the Branchless x86-64 Equivalent Using cmovl',
          explanation:
            'Preload the default else-value `ecx = ebx` (`c = b`), compare `eax` and `ebx`, and conditionally overwrite `ecx = eax` if `eax < ebx` (`cmovl ecx, eax`). Zero jumps!',
          latex: '\\texttt{mov ecx, ebx} \\;\\to\\; \\texttt{cmp eax, ebx} \\;\\to\\; \\texttt{cmovl ecx, eax}',
        },
      ],
      finalAnswer:
        'Branching uses inverted `bge`/`jge` + `j`/`jmp .L_end`; branchless x86-64 uses `mov ecx, ebx; cmp eax, ebx; cmovl ecx, eax`.',
      takeaway:
        'Always remember the two pieces of branching `if/else`: (1) invert the condition to jump to `.L_else`, and (2) put an unconditional `j .L_end` at the end of the `then` block!',
    },
    {
      id: 'ch15-ex2',
      title: 'Compiling a C++ for-Loop Array Sum into a 1-Branch Inner Loop',
      sourceStyle: 'UC Berkeley CS61C / CS:APP Chapter 3',
      problemStatement:
        'Compile `int32_t sum = 0; for (int32_t i = 0; i < n; i++) { sum += arr[i]; }` into an optimized guarded loop in both **RISC-V** (`arr=a0, n=a1, sum=s0, i=t0`) and **x86-64** (`arr=rdi, n=esi, sum=eax, i=ecx`) where the inner loop body executes only **one** conditional backward branch per iteration.',
      givenData: [
        'Element size: sizeof(int32_t) = 4 bytes',
        'RISC-V: a0 = &arr[0], a1 = n, s0 = sum, t0 = i',
        'x86-64: rdi = &arr[0], esi = n, eax = sum, rcx = i',
      ],
      steps: [
        {
          stepTitle: '1. Initialize Variables and Emit Entry Guard for n <= 0',
          explanation:
            'Set `sum = 0` and `i = 0`. If `n <= 0`, skip the loop immediately using `ble a1, x0, .L_done` (RISC-V) or `test esi, esi; jle .L_done` (x86-64).',
          latex: 's_0 \\leftarrow 0,\\; t_0 \\leftarrow 0; \\quad \\text{if } (n \\le 0) \\text{ goto } \\texttt{.L\\_done}',
        },
        {
          stepTitle: '2. Write the 1-Branch RISC-V Inner Loop Body',
          explanation:
            'Scale index `t0` by 4 (`slli t1, t0, 2`), add base address `a0` (`add t2, a0, t1`), load `lw t3, 0(t2)`, accumulate `add s0, s0, t3`, increment `addi t0, t0, 1`, and branch backward `blt t0, a1, .L_loop`.',
          latex: '\\begin{aligned} \\texttt{.L\\_loop:} & \\\\ &\\texttt{slli t1, t0, 2} &&\\text{; byte offset } = 4i \\\\ &\\texttt{add  t2, a0, t1} &&\\text{; } \\&\\text{arr}[i] \\\\ &\\texttt{lw   t3, 0(t2)} &&\\text{; load arr}[i] \\\\ &\\texttt{add  s0, s0, t3} &&\\text{; sum } += \\text{arr}[i] \\\\ &\\texttt{addi t0, t0, 1} &&\\text{; } i\\text{++} \\\\ &\\texttt{blt  t0, a1, .L\\_loop} &&\\text{; backward branch if } i < n \\end{aligned}',
        },
        {
          stepTitle: '3. Write the Equivalent x86-64 Inner Loop Using SIB Scaled Addressing',
          explanation:
            'In x86-64, `[rdi + rcx*4]` scales `rcx` by 4 and adds directly into `eax` in one instruction!',
          latex: '\\begin{aligned} \\texttt{.L\\_loop:} & \\\\ &\\texttt{add eax, DWORD PTR [rdi + rcx*4]} \\\\ &\\texttt{inc rcx} \\\\ &\\texttt{cmp ecx, esi} \\\\ &\\texttt{jl  .L\\_loop} \\end{aligned}',
        },
      ],
      finalAnswer:
        'Guarding `n <= 0` outside the loop allows the inner loop to end with a single backward branch (`blt t0, a1, .L_loop` / `jl .L_loop`).',
      takeaway:
        'Loop rotation (putting the conditional test at the bottom of the loop with a negative PC-relative offset) cuts the number of branch instructions executed per iteration in half.',
    },
    {
      id: 'ch15-ex3',
      title: 'Tracing Exact x86-64 RFLAGS (ZF, SF, CF, OF) for Signed vs. Unsigned Jumps',
      sourceStyle: 'CMU 15-213 (CS:APP) Midterm Exam Problem',
      problemStatement:
        'In a 32-bit x86-64 comparison, `EAX = 0xFFFFFFFF` (`-1` signed, `4,294,967,295` unsigned) and `EBX = 0x00000001` (`+1`). The processor executes `cmp eax, ebx`.\n1. Determine the exact binary values (`0` or `1`) of `ZF`, `SF`, `CF`, and `OF` in `RFLAGS`.\n2. State whether each of `je`, `jl`, `jge`, `jb`, and `jae` is **TAKEN** or **NOT TAKEN**.',
      givenData: [
        'EAX = 0xFFFFFFFF (-1 signed / 4,294,967,295 unsigned)',
        'EBX = 0x00000001 (+1 signed / 1 unsigned)',
        'cmp eax, ebx computes D = EAX - EBX',
      ],
      steps: [
        {
          stepTitle: '1. Compute the 32-Bit Subtraction Difference D = EAX - EBX',
          explanation:
            'Subtract `0x00000001` from `0xFFFFFFFF` in 32-bit modular arithmetic.',
          latex: 'D = \\text{0xFFFFFFFF} - \\text{0x00000001} = \\text{0xFFFFFFFE} \\; (-2_{\\text{signed}},\\; 4,294,967,294_{\\text{unsigned}})',
        },
        {
          stepTitle: '2. Evaluate Each of the Four RFLAGS Status Bits',
          explanation:
            '- `ZF = 0` because `0xFFFFFFFE != 0`.\n- `SF = 1` because bit 31 (MSB) of `0xFFFFFFFE` is `1`.\n- `CF = 0` because unsigned `4,294,967,295 - 1` does NOT borrow.\n- `OF = 0` because signed `(-1) - (+1) = -2`, which fits in `[-2^31, 2^31 - 1]` without signed overflow.',
          latex: '\\text{ZF} = 0, \\qquad \\text{SF} = 1, \\qquad \\text{CF} = 0, \\qquad \\text{OF} = 0',
        },
        {
          stepTitle: '3. Evaluate the Five Conditional Jump Instructions',
          explanation:
            'Plug `ZF=0, SF=1, CF=0, OF=0` into each branch formula:',
          latex: '\\begin{aligned} \\texttt{je } (\\text{ZF}==1): &\\quad 0 == 1 \\implies \\textbf{NOT TAKEN} \\\\ \\texttt{jl } (\\text{SF}\\neq\\text{OF}): &\\quad 1 \\neq 0 \\implies \\textbf{TAKEN } (-1 < +1) \\\\ \\texttt{jge } (\\text{SF}==\\text{OF}): &\\quad 1 == 0 \\implies \\textbf{NOT TAKEN} \\\\ \\texttt{jb } (\\text{CF}==1): &\\quad 0 == 1 \\implies \\textbf{NOT TAKEN } (4.29\\text{B} \\not< 1) \\\\ \\texttt{jae } (\\text{CF}==0): &\\quad 0 == 0 \\implies \\textbf{TAKEN } (4.29\\text{B} \\ge 1) \\end{aligned}',
        },
      ],
      finalAnswer:
        'Flags: ZF=0, SF=1, CF=0, OF=0. Taken: `jl` and `jae`. Not Taken: `je`, `jge`, and `jb`.',
      takeaway:
        'From the exact same `cmp` instruction and `RFLAGS` state, signed `jl` jumps while unsigned `jb` does not jump!',
    },
    {
      id: 'ch15-ex4',
      title: 'Computing Exact Forward & Backward PC-Relative Branch Offsets in Bytes',
      sourceStyle: 'UC Berkeley CS61C / RISC-V ISA Specification',
      problemStatement:
        'In a RISC-V executable, a loop header `.L_loop` sits at address `0x00401008`.\n1. Inside the loop, a forward exit branch `beq t0, x0, .L_exit` sits at `0x00401010` targeting `.L_exit` at `0x00401024`. Compute its signed byte offset and instruction offset.\n2. At the bottom of the loop, a backward branch `blt t0, a1, .L_loop` sits at `0x00401020`. Compute its signed byte offset, instruction offset, and 13-bit signed Two\'s Complement hexadecimal offset.',
      givenData: [
        '.L_loop address = 0x00401008',
        'Forward branch PC = 0x00401010 -> Target .L_exit = 0x00401024',
        'Backward branch PC = 0x00401020 -> Target .L_loop = 0x00401008',
      ],
      steps: [
        {
          stepTitle: '1. Forward Branch Offset (0x00401010 -> 0x00401024)',
          explanation:
            'In RISC-V, PC-relative offsets are measured from the address of the branch instruction itself (`Target - PC_branch`).',
          latex: '\\text{Offset}_{\\text{fwd}} = \\text{0x00401024} - \\text{0x00401010} = +\\text{0x14} = +20\\text{ bytes} \\; (+5\\text{ instructions})',
        },
        {
          stepTitle: '2. Backward Branch Offset (0x00401020 -> 0x00401008)',
          explanation:
            'Subtract the backward branch address `0x00401020` from the earlier loop target `0x00401008`.',
          latex: '\\text{Offset}_{\\text{bwd}} = \\text{0x00401008} - \\text{0x00401020} = -\\text{0x18} = -24\\text{ bytes} \\; (-6\\text{ instructions})',
        },
        {
          stepTitle: '3. Encode -24 in 13-Bit Signed Two\'s Complement',
          explanation:
            'In 13-bit Two\'s Complement ($2^{13} = 8192$), $-24$ is encoded as $8192 - 24 = 8168 = \\text{0x1FE8}$ (or `0xFFFFFFE8` in 32-bit sign-extended hex).',
          latex: '-24_{10} \\equiv 2^{13} - 24 = 8168_{10} = \\text{0x1FE8}_{\\text{13-bit}}',
        },
      ],
      finalAnswer:
        'Forward offset: +20 bytes (+0x0014, +5 instructions). Backward offset: -24 bytes (-0x18, 0x1FE8 in 13-bit two\'s complement, -6 instructions).',
      takeaway:
        'Positive PC-relative offsets jump forward down the page; negative two\'s complement offsets (starting with hex F...) jump backward to form loops.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'Array Maximum Loop, Branchless Pixel Clamp & Switch Blend Dispatcher (C++20)',
      filename: 'control_flow_and_branchless.cpp',
      code: `#include <iostream>
#include <vector>
#include <cstdint>
#include <algorithm>

// 1. Array Maximum Loop (compiles to a 1-branch backward loop + cmovg on x86-64!)
int32_t find_max_element(const int32_t* arr, int32_t n) {
    if (n <= 0) return 0;
    int32_t max_val = arr[0];
    for (int32_t i = 1; i < n; ++i) {
        if (arr[i] > max_val) {
            max_val = arr[i];
        }
    }
    return max_val;
}

// 2. Branchless 8-Bit RGBA Channel Clamp [0, 255] for After Effects / DaVinci Resolve
uint8_t clamp_channel_branchless(int32_t raw_px) {
    // Under -O2, ternary operators compile to x86-64 cmovl / cmovg with ZERO jumps!
    int32_t lo = (raw_px < 0) ? 0 : raw_px;
    int32_t hi = (lo > 255)   ? 255 : lo;
    return static_cast<uint8_t>(hi);
}

// 3. O(1) Switch Jump-Table Layer Blend Mode Dispatcher
int32_t dispatch_blend_mode(uint32_t mode, int32_t base_px, int32_t top_px) {
    switch (mode) {
        case 0: return top_px;                                  // Normal
        case 1: return std::min(255, base_px + top_px);         // Linear Dodge (Add)
        case 2: return (base_px * top_px) >> 8;                 // Multiply
        case 3: return 255 - (((255 - base_px) * (255 - top_px)) >> 8); // Screen
        default: return base_px;                                // Fallback
    }
}

int main() {
    std::vector<int32_t> data = {-15, 42, 310, -8, 195};
    std::cout << "Max element = " << find_max_element(data.data(), 5) << "\\n";
    for (int32_t px : data) {
        std::cout << "Raw pixel " << px << " -> Clamped: "
                  << static_cast<int>(clamp_channel_branchless(px)) << "\\n";
    }
    std::cout << "Blend Mode 2 (Multiply 200 * 128 >> 8) = "
              << dispatch_blend_mode(2, 200, 128) << "\\n";
    return 0;
}`,
      compilerNotes:
        'Click the "x86-64 Assembly" tab to see the exact side-by-side RISC-V (RV32I) and x86-64 (Intel syntax) disassembly for `find_max_element`, branchless `cmovg`, and the O(1) `switch` Jump Table!',
      annotations: [
        {
          lines: '7-16',
          title: 'Guarded For-Loop + Conditional Max Update',
          explanation:
            'In RISC-V, `if (arr[i] > max_val)` compiles to an inverted branch `ble t4, t0, .L_skip`; in x86-64, Clang/GCC replaces the inner branch with a branchless `cmovg eax, edx`!',
        },
        {
          lines: '26-34',
          title: 'Dense Switch Lowering to O(1) Jump Table',
          explanation:
            'Because cases 0, 1, 2, 3 are dense, the compiler emits a single unsigned bounds check (`bgeu` / `ja`) followed by an indirect jump through a 4-entry pointer table.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'Side-by-Side RISC-V & x86-64 Assembly: Array Max Loop, cmovg & O(1) Switch Jump Table',
      filename: 'control_flow_dual_isa.s',
      code: `; ============================================================================
; PART 1: ARRAY MAXIMUM LOOP (int32_t find_max_element(const int32_t* arr, int32_t n))
; ============================================================================
; --- RISC-V (RV32I): a0 = arr, a1 = n, returns max in a0 ---
find_max_rv32:
    ble   a1, x0, .L_empty_rv   ; Guard: if (n <= 0) return 0
    lw    t0, 0(a0)             ; max_val (t0) = arr[0]
    li    t1, 1                 ; i (t1) = 1
    bge   t1, a1, .L_done_rv    ; Guard: if (1 >= n) exit loop
.L_loop_rv:
    slli  t2, t1, 2             ; byte_offset = i * 4
    add   t3, a0, t2            ; &arr[i]
    lw    t4, 0(t3)             ; val (t4) = arr[i]
    ble   t4, t0, .L_skip_rv    ; Condition Inversion: if (val <= max_val) skip
    mv    t0, t4                ; max_val = val
.L_skip_rv:
    addi  t1, t1, 1             ; i++
    blt   t1, a1, .L_loop_rv    ; Backward PC-relative branch (negative offset!)
.L_done_rv:
    mv    a0, t0
    ret
.L_empty_rv:
    li    a0, 0
    ret

; --- x86-64 (Intel Syntax, System V ABI): rdi = arr, esi = n, returns in eax ---
find_max_x86_64:
    test  esi, esi                      ; Bitwise AND esi & esi -> sets ZF and SF
    jle   .L_empty_x86                  ; if (n <= 0) return 0
    mov   eax, DWORD PTR [rdi]          ; max_val (eax) = arr[0]
    mov   ecx, 1                        ; i (ecx) = 1
    cmp   ecx, esi                      ; compare i vs n
    jge   .L_done_x86                   ; if (1 >= n) exit
.L_loop_x86:
    mov   edx, DWORD PTR [rdi + rcx*4]  ; edx = arr[i] (SIB scaled addressing)
    cmp   edx, eax                      ; compute edx - eax -> updates ZF, SF, CF, OF
    cmovg eax, edx                      ; BRANCHLESS! if (edx > eax) eax = edx
    inc   rcx                           ; i++
    cmp   ecx, esi
    jl    .L_loop_x86                   ; Backward jump if SF != OF (i < n)
.L_done_x86:
    ret
.L_empty_x86:
    xor   eax, eax                      ; Fastest 2-byte idiom to set eax = 0
    ret

; ============================================================================
; PART 2: O(1) SWITCH JUMP TABLE DISPATCH (cases 0..3)
; ============================================================================
; --- RISC-V Indirect Jump Table ---
switch_rv32:
    li    t0, 4
    bgeu  a0, t0, .L_default_rv   ; Unsigned check rejects BOTH mode < 0 and mode >= 4!
    la    t1, .L_JTABLE_RV
    slli  t2, a0, 2               ; offset = mode * 4 bytes
    add   t3, t1, t2              ; &JTABLE[mode]
    lw    t4, 0(t3)               ; load target code address
    jr    t4                      ; O(1) indirect jump (jalr x0, 0(t4))

; --- x86-64 Indirect Jump Table ---
switch_x86_64:
    cmp   edi, 3                  ; Unsigned comparison against max case 3
    ja    .L_default_x86          ; Jump if Above (CF==0 && ZF==0) -> catches <0 and >3!
    jmp   QWORD PTR [.L_JTABLE_X86 + rdi*8]  ; 1-instruction O(1) indirect dispatch!`,
      compilerNotes:
        'Compare line 14 (RISC-V inverted `ble t4, t0, .L_skip_rv`) with line 36 (x86-64 branchless `cmovg eax, edx`), and compare lines 52-57 against lines 61-63 for O(1) jump table dispatch.',
      annotations: [
        {
          lines: '34-36',
          title: 'x86-64 Branchless `cmovg` Inside a Hot Loop',
          explanation:
            'Instead of jumping over `mov eax, edx` (which causes branch mispredictions when array peaks occur randomly), `cmovg eax, edx` conditionally copies `edx` into `eax` inside the execution unit without touching `RIP`.',
        },
        {
          lines: '52, 62',
          title: 'Unsigned Range Guard (`bgeu` / `ja`)',
          explanation:
            'A negative signed input like `-1` is `0xFFFFFFFF` in binary, so an unsigned check `>= 4` (`bgeu`) or `> 3` (`ja`) automatically routes negative inputs to `.L_default`!',
        },
      ],
    },
    {
      language: 'python',
      label: 'x86-64 RFLAGS (ZF, SF, CF, OF) & PC-Relative Offset Simulator (Python 3)',
      filename: 'rflags_and_pcrel_simulator.py',
      code: `def evaluate_x86_cmp32(a_raw: int, b_raw: int) -> dict:
    """
    Simulates 32-bit x86-64 'cmp eax, ebx' (computes a - b) and evaluates
    exact RFLAGS (ZF, SF, CF, OF) plus signed vs. unsigned branch outcomes.
    """
    a_u = a_raw & 0xFFFFFFFF
    b_u = b_raw & 0xFFFFFFFF
    a_s = a_u - 0x100000000 if (a_u & 0x80000000) else a_u
    b_s = b_u - 0x100000000 if (b_u & 0x80000000) else b_u

    diff_u = (a_u - b_u) & 0xFFFFFFFF
    zf = 1 if diff_u == 0 else 0
    sf = 1 if (diff_u & 0x80000000) != 0 else 0
    cf = 1 if a_u < b_u else 0  # Unsigned borrow occurred

    # Signed overflow occurs iff signs of A and B differ AND sign of result != sign of A
    sign_a = (a_u >> 31) & 1
    sign_b = (b_u >> 31) & 1
    of = 1 if (sign_a != sign_b and sf != sign_a) else 0

    return {
        "A": f"0x{a_u:08X} (signed={a_s}, unsigned={a_u})",
        "B": f"0x{b_u:08X} (signed={b_s}, unsigned={b_u})",
        "RFLAGS": {"ZF": zf, "SF": sf, "CF": cf, "OF": of},
        "branches": {
            "je  (ZF == 1)": zf == 1,
            "jl  (SF != OF) [SIGNED < ]": sf != of,
            "jge (SF == OF) [SIGNED >=]": sf == of,
            "jb  (CF == 1)  [UNSIGNED < ]": cf == 1,
            "jae (CF == 0)  [UNSIGNED >=]": cf == 0,
        },
    }

def compute_riscv_branch_offset(branch_pc: int, target_pc: int, aslr_shift: int = 0):
    rel_branch = branch_pc + aslr_shift
    rel_target = target_pc + aslr_shift
    byte_offset = rel_target - rel_branch
    imm13_hex = byte_offset & 0x1FFF
    print(f"Branch PC=0x{rel_branch:08X} -> Target=0x{rel_target:08X} | "
          f"Byte Offset={byte_offset:+d} ({byte_offset // 4:+d} instr) | 13-bit Hex=0x{imm13_hex:04X}")

if __name__ == "__main__":
    report = evaluate_x86_cmp32(0xFFFFFFFF, 5)
    print("CMP EAX (0xFFFFFFFF), EBX (5):")
    print("  RFLAGS =", report["RFLAGS"])
    for br, taken in report["branches"].items():
        print(f"  {br:30s} -> {'TAKEN' if taken else 'NOT TAKEN'}")

    print("\\nASLR Invariance Check for Backward Loop Branch:")
    compute_riscv_branch_offset(0x00401020, 0x00401008, aslr_shift=0x00000000)
    compute_riscv_branch_offset(0x00401020, 0x00401008, aslr_shift=0x3A800000)`,
      compilerNotes:
        'Run with `python3 rflags_and_pcrel_simulator.py`. Confirms both the exact `RFLAGS` state for `0xFFFFFFFF` vs `5` and the invariance of PC-relative offsets under ASLR.',
      annotations: [
        {
          lines: '16-19',
          title: 'Exact Signed Overflow (`OF`) Detection in Subtraction',
          explanation:
            'In subtraction `A - B`, signed overflow is possible only when `A` and `B` have opposite sign bits (`sign_a != sign_b`) and the difference\'s sign bit (`sf`) differs from `sign_a`.',
        },
        {
          lines: '34-40',
          title: 'PC-Relative Offset Calculation Under ASLR Relocation',
          explanation:
            'Adding `aslr_shift` to both `branch_pc` and `target_pc` cancels out when computing `rel_target - rel_branch`.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch15-q1',
      number: 1,
      title: 'Condition Inversion for C++ if/else Compilation',
      category: 'Control Flow Lowering',
      prompt:
        'A C++ program contains `if (a < b) { c = a; } else { c = b; }` where signed 32-bit integers `a` and `b` reside in RISC-V registers `s0` and `s1`. Using standard condition-inversion compilation so that the `then` block (`c = a`) falls through immediately after the branch, which 3-letter RISC-V branch mnemonic is used in `___ s0, s1, .L_else`?',
      placeholder: 'e.g., bge',
      expectedKeywords: ['bge'],
      acceptedAnswers: ['bge', 'bge s0, s1, .l_else'],
      hint1: {
        title: 'Invert the Condition to Skip the Then-Block',
        nudge:
          'We want to jump over `c = a` to `.L_else` when `a < b` is FALSE. What is the logical negation of `a < b` for signed integers?',
        labActionLabel: 'Check Preset 1 in Tab 1 of the ControlFlowBranchLab',
      },
      hint2: {
        title: 'Negate (a < b) in Signed Arithmetic',
        skeleton: 'The logical negation of (a < b) is (a >= b), which is Branch if Greater or Equal (`bge`).',
        latex: '\\neg(a <_{\\text{signed}} b) \\iff (a \\ge_{\\text{signed}} b) \\implies \\texttt{bge s0, s1, .L\\_else}',
      },
      fullSolution: {
        explanation:
          'To fall through into the Then-block when `a < b` holds and jump to `.L_else` when `a < b` is false, the compiler emits the inverted signed comparison `a >= b`, which is `bge s0, s1, .L_else` in RISC-V (and `jge .L_else` in x86-64).',
        latex: '\\texttt{bge s0, s1, .L\\_else}',
        finalValue: 'bge',
      },
    },
    {
      id: 'ch15-q2',
      number: 2,
      title: 'The Signed vs. Unsigned Branch Trap with 0xFFFFFFFF',
      category: 'Signed vs. Unsigned Semantics',
      prompt:
        'In 32-bit RISC-V, register `t0 = 0xFFFFFFFF` and register `t1 = 0x00000005`. If the CPU executes signed `blt t0, t1, .L_target` followed in a separate test by unsigned `bltu t0, t1, .L_target`, which of the two branches is TAKEN? (Enter `blt`, `bltu`, `both`, or `neither`)',
      placeholder: 'Enter blt, bltu, both, or neither',
      expectedKeywords: ['blt'],
      acceptedAnswers: ['blt', 'only blt', 'signed blt'],
      hint1: {
        title: 'Interpret 0xFFFFFFFF as Signed vs. Unsigned',
        nudge:
          'In 32-bit signed Two\'s Complement, `0xFFFFFFFF` is `-1`. As an unsigned 32-bit integer, `0xFFFFFFFF` is `4,294,967,295`. Test Preset 1 in Signed vs. Unsigned mode in the lab!',
        labActionLabel: 'Toggle Signed vs. Unsigned Trap in Preset 1 of Tab 1',
      },
      hint2: {
        title: 'Compare -1 < 5 vs. 4,294,967,295 < 5',
        skeleton: 'Signed `blt` tests -1 < 5 (True -> TAKEN). Unsigned `bltu` tests 4,294,967,295 < 5 (False -> NOT TAKEN).',
        latex: '\\texttt{blt}: -1 < 5 \\;(\\text{True}), \\qquad \\texttt{bltu}: 4,294,967,295 < 5 \\;(\\text{False})',
      },
      fullSolution: {
        explanation:
          'In signed Two\'s Complement, 0xFFFFFFFF is -1, which is strictly less than 5, so `blt` IS TAKEN. In unsigned arithmetic, 0xFFFFFFFF is 4,294,967,295, which is greater than 5, so `bltu` is NOT TAKEN.',
        latex: '-1 <_{\\text{signed}} 5 \\implies \\texttt{blt} \\text{ is TAKEN}',
        finalValue: 'blt',
      },
    },
    {
      id: 'ch15-q3',
      number: 3,
      title: 'Evaluating x86-64 RFLAGS for Signed jl vs. Unsigned jb',
      category: 'x86-64 RFLAGS Status Bits',
      prompt:
        'After executing `cmp eax, ebx` in x86-64, the status flags in `RFLAGS` are `ZF = 0`, `SF = 1`, `CF = 0`, `OF = 0`. Between signed `jl` (Jump if Less) and unsigned `jb` (Jump if Below), which instruction will jump? (Enter `jl`, `jb`, `both`, or `neither`)',
      placeholder: 'Enter jl, jb, both, or neither',
      expectedKeywords: ['jl'],
      acceptedAnswers: ['jl', 'only jl', 'signed jl'],
      hint1: {
        title: 'Check the RFLAGS Boolean Formulas for jl and jb',
        nudge:
          'Recall that signed `jl` jumps when `SF != OF`, while unsigned `jb` jumps when `CF == 1`.',
      },
      hint2: {
        title: 'Substitute SF = 1, OF = 0, CF = 0',
        skeleton: 'For `jl`: SF != OF -> 1 != 0 (True -> TAKEN). For `jb`: CF == 1 -> 0 == 1 (False -> NOT TAKEN).',
        latex: '\\texttt{jl}: (\\text{SF} \\neq \\text{OF}) \\iff (1 \\neq 0) = \\text{True}, \\qquad \\texttt{jb}: (\\text{CF} == 1) \\iff (0 == 1) = \\text{False}',
      },
      fullSolution: {
        explanation:
          'Signed `jl` checks `SF != OF` (`1 != 0`, which is true, so `jl` jumps), whereas unsigned `jb` checks `CF == 1` (`0 == 1`, which is false, so `jb` does not jump).',
        latex: '\\texttt{jl} \\text{ is TAKEN } (\\text{SF} \\neq \\text{OF})',
        finalValue: 'jl',
      },
    },
    {
      id: 'ch15-q4',
      number: 4,
      title: 'Calculating a Backward PC-Relative Loop Branch Offset in Bytes',
      category: 'PC-Relative Addressing',
      prompt:
        'In a RISC-V program, the loop header `.L_loop` is located at address `0x00401008`, and the backward branch instruction `blt t0, a1, .L_loop` at the end of the loop is located at address `0x00401020`. What is the exact signed decimal byte offset (`Target - PC_branch`) encoded in the `blt` instruction?',
      placeholder: 'e.g., -24',
      expectedKeywords: ['-24'],
      acceptedAnswers: ['-24', '-24 bytes', '-0x18'],
      hint1: {
        title: 'Subtract Branch PC from Target Address',
        nudge:
          'Set Branch PC = `0x00401020` and Target = `0x00401008` in Tab 2 ("PC-Relative Offset & ASLR Calculator") of the ControlFlowBranchLab!',
        labActionLabel: 'Set Branch PC = 0x00401020 and Target = 0x00401008 in Tab 2',
      },
      hint2: {
        title: 'Compute 0x00401008 - 0x00401020 in Decimal',
        skeleton: '0x08 - 0x20 = 8 - 32 = -24 bytes (-6 instructions of 4 bytes each).',
        latex: '\\text{Offset} = \\text{0x00401008} - \\text{0x00401020} = -\\text{0x18} = -24\\text{ bytes}',
      },
      fullSolution: {
        explanation:
          'In RISC-V, PC-relative branch offsets equal `Target - PC_branch = 0x00401008 - 0x00401020 = -0x18 = -24` bytes (which steps backward by 6 four-byte instructions).',
        latex: '8 - 32 = -24\\text{ bytes}',
        finalValue: '-24',
      },
    },
    {
      id: 'ch15-q5',
      number: 5,
      title: 'Diagnosing an Off-By-One Loop Bug in Assembly',
      category: 'Loop Termination Analysis',
      prompt:
        'A student writes a RISC-V countdown loop starting with `t0 = 3`: `.L_loop: addi t0, t0, -1; bge t0, x0, .L_loop`. Because they used `bge` (`>= 0`) instead of `bgt` (`> 0`), how many total times does the `addi` instruction execute before the branch is finally not taken?',
      placeholder: 'Enter an integer count',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', '4 times'],
      hint1: {
        title: 'Trace t0 on Each Iteration Including t0 == 0',
        nudge:
          'What happens on the iteration where `addi t0, t0, -1` changes `t0` from `1` to `0`? Does `bge t0, x0, .L_loop` (`0 >= 0`) branch back one more time?',
      },
      hint2: {
        title: 'Step Through Iterations 1, 2, 3, and 4',
        skeleton: 'Iter 1: t0=2 (2>=0 taken); Iter 2: t0=1 (1>=0 taken); Iter 3: t0=0 (0>=0 STILL taken!); Iter 4: t0=-1 (-1>=0 false, exits).',
        latex: 't_0: 3 \\xrightarrow{1} 2 \\xrightarrow{2} 1 \\xrightarrow{3} 0 \\xrightarrow{4} -1 \\;(\\text{exits after 4 executions})',
      },
      fullSolution: {
        explanation:
          'Because `bge` branches when `t0 >= 0`, the iteration that decrements `t0` to `0` satisfies `0 >= 0` and branches back a 4th time, decrementing `t0` to `-1` before exiting. Thus the body executes 4 times instead of 3.',
        latex: '4\\text{ iterations}',
        finalValue: '4',
      },
    },
    {
      id: 'ch15-q6',
      number: 6,
      title: 'O(1) Switch Jump Table Time Complexity vs. If/Else Chains',
      category: 'Jump Tables & Indirect Branches',
      prompt:
        'A C++ `switch (opcode)` statement dispatches across `64` dense integer cases (`case 0:` through `case 63:`) using a compiler-generated Jump Table and an indirect jump (`jr t4` / `jmp [JTABLE + rdi*8]`). Ignoring cache effects, how many conditional branch instructions (`bgeu` / `ja`) must execute to dispatch `opcode = 59`?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', 'one', '1 branch'],
      hint1: {
        title: 'How Does a Jump Table Guard and Dispatch?',
        nudge:
          'Inspect Preset 3 ("switch Jump Table O(1)") in Tab 1 of the ControlFlowBranchLab. How many conditional branches precede the scaled table lookup and indirect jump?',
        labActionLabel: 'Load Preset 3 (switch Jump Table) in Tab 1',
      },
      hint2: {
        title: 'One Unsigned Bounds Check + One Unconditional Indirect Jump',
        skeleton: 'Only 1 conditional branch (`bgeu a0, 64, .L_default` or `ja .L_default`) executes to check bounds, followed by an unconditional indirect jump.',
        latex: '\\text{Conditional Branches} = 1 \\quad (O(1) \\text{ dispatch regardless of } k = 64)',
      },
      fullSolution: {
        explanation:
          'An O(1) switch jump table executes only 1 conditional branch (`bgeu` / `ja`) to verify that `(uint32_t)opcode < 64`, followed by a direct indexed load from the jump table and an unconditional indirect jump (`jr` / `jmp`).',
        latex: '1',
        finalValue: '1',
      },
    },
  ],
  miniProject: {
    title: 'Control-Flow Extended RISC-V Simulator with Loop & Branch Profiler',
    tagline:
      'Extend your RISC-V core simulator to execute PC-relative signed/unsigned branches (BEQ, BNE, BLT, BGE, BLTU, BGEU), unconditional JAL/JALR jumps, and branch telemetry profiling.',
    overview:
      'In this mini-project, you will upgrade your Chapter 14 RISC-V simulator with a real byte-addressed Program Counter (`pc`), PC-relative conditional branches (`BEQ`, `BNE`, `BLT`, `BGE`, `BLTU`, `BGEU`), and `JAL`/`JALR` jumps. Your simulator will accurately distinguish signed Two\'s Complement comparisons (`BLT`/`BGE`) from unsigned comparisons (`BLTU`/`BGEU`), prevent infinite loops with a cycle watchdog, and output exact branch-taken vs. not-taken telemetry.',
    specifications: [
      'Maintain a byte-addressed `pc` (`pc = 0, 4, 8, ...` where instruction index is `pc / 4`) and enforce `x[0] == 0` on every cycle.',
      'Implement exact 32-bit signed (`int32_t`) comparisons for `BLT` and `BGE` alongside 32-bit unsigned (`uint32_t`) comparisons for `BLTU` and `BGEU`.',
      'When a branch condition holds, increment `branches_taken` and update `pc = pc + byte_offset`; when false, increment `branches_not_taken` and advance `pc = pc + 4`.',
      'Enforce a watchdog limit (`max_cycles = 500`) to catch accidental infinite loops and report final register `a0`, `cycles`, `taken`, and `not_taken`.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <cstdint>

struct BranchProfile {
    int32_t a0;
    int cycles;
    int taken;
    int not_taken;
};

BranchProfile run_branch_sim(const std::vector<std::string>& prog, int32_t init_a0, int32_t init_a1) {
    uint32_t reg[32] = {0};
    reg[10] = static_cast<uint32_t>(init_a0); // a0 (x10)
    reg[11] = static_cast<uint32_t>(init_a1); // a1 (x11)

    int pc = 0, cycles = 0, taken = 0, not_taken = 0;

    while (pc >= 0 && (pc / 4) < static_cast<int>(prog.size()) && cycles < 500) {
        std::stringstream ss(prog[pc / 4]);
        std::string op;
        ss >> op;
        cycles++;

        if (op == "ADDI") {
            int rd, rs1, imm; ss >> rd >> rs1 >> imm;
            if (rd != 0) reg[rd] = reg[rs1] + static_cast<uint32_t>(imm);
            pc += 4;
        } else if (op == "ADD") {
            int rd, rs1, rs2; ss >> rd >> rs1 >> rs2;
            if (rd != 0) reg[rd] = reg[rs1] + reg[rs2];
            pc += 4;
        } else if (op == "BEQ" || op == "BNE" || op == "BLT" || op == "BGE" || op == "BLTU" || op == "BGEU") {
            int rs1, rs2, offset; ss >> rs1 >> rs2 >> offset;
            uint32_t u1 = reg[rs1], u2 = reg[rs2];
            int32_t  s1 = static_cast<int32_t>(u1), s2 = static_cast<int32_t>(u2);
            bool cond = false;
            if (op == "BEQ")  cond = (u1 == u2);
            if (op == "BNE")  cond = (u1 != u2);
            if (op == "BLT")  cond = (s1 <  s2);
            if (op == "BGE")  cond = (s1 >= s2);
            if (op == "BLTU") cond = (u1 <  u2);
            if (op == "BGEU") cond = (u1 >= u2);

            if (cond) { taken++;     pc += offset; }
            else      { not_taken++; pc += 4;      }
        }
        reg[0] = 0;
    }
    return {static_cast<int32_t>(reg[10]), cycles, taken, not_taken};
}

int main() {
    // Program: If a0 <signed 0, exit immediately; else sum i = 1..(a1-1) into a0
    std::vector<std::string> prog = {
        "BLT 10 0 24",    // 0x00: if (a0 <signed 0) jump +24B to exit (0x18)
        "ADDI 5 0 1",     // 0x04: t0 (x5) = 1
        "BGE 5 11 16",    // 0x08: if (1 >= a1) jump +16B to exit (0x18)
        "ADD 10 10 5",    // 0x0C: .L_loop: a0 += i
        "ADDI 5 5 1",     // 0x10: i++
        "BLT 5 11 -8"     // 0x14: if (i < a1) jump -8B back to 0x0C (.L_loop)
    };
    auto r1 = run_branch_sim(prog, 0, 5);
    std::cout << "Run(a0=0, a1=5):  a0=" << r1.a0 << " cycles=" << r1.cycles
              << " taken=" << r1.taken << " not_taken=" << r1.not_taken << "\\n";
    auto r2 = run_branch_sim(prog, -1, 5);
    std::cout << "Run(a0=-1, a1=5): a0=" << r2.a0 << " cycles=" << r2.cycles
              << " taken=" << r2.taken << " not_taken=" << r2.not_taken << "\\n";
    return 0;
}`,
    pythonStarterCode: `def run_branch_sim(prog: list[str], init_a0: int, init_a1: int) -> dict:
    reg = [0] * 32
    reg[10] = init_a0 & 0xFFFFFFFF  # a0 (x10)
    reg[11] = init_a1 & 0xFFFFFFFF  # a1 (x11)

    def to_s32(u: int) -> int:
        u &= 0xFFFFFFFF
        return u - 0x100000000 if (u & 0x80000000) else u

    pc, cycles, taken, not_taken = 0, 0, 0, 0

    while 0 <= (pc // 4) < len(prog) and cycles < 500:
        parts = prog[pc // 4].split()
        op = parts[0]
        cycles += 1

        if op == "ADDI":
            rd, rs1, imm = int(parts[1]), int(parts[2]), int(parts[3])
            if rd != 0:
                reg[rd] = (reg[rs1] + imm) & 0xFFFFFFFF
            pc += 4
        elif op == "ADD":
            rd, rs1, rs2 = int(parts[1]), int(parts[2]), int(parts[3])
            if rd != 0:
                reg[rd] = (reg[rs1] + reg[rs2]) & 0xFFFFFFFF
            pc += 4
        elif op in ("BEQ", "BNE", "BLT", "BGE", "BLTU", "BGEU"):
            rs1, rs2, offset = int(parts[1]), int(parts[2]), int(parts[3])
            u1, u2 = reg[rs1], reg[rs2]
            s1, s2 = to_s32(u1), to_s32(u2)
            cond = (
                (u1 == u2) if op == "BEQ"  else
                (u1 != u2) if op == "BNE"  else
                (s1 <  s2) if op == "BLT"  else
                (s1 >= s2) if op == "BGE"  else
                (u1 <  u2) if op == "BLTU" else
                (u1 >= u2)
            )
            if cond:
                taken += 1
                pc += offset
            else:
                not_taken += 1
                pc += 4
        reg[0] = 0

    return {"a0": to_s32(reg[10]), "cycles": cycles, "taken": taken, "not_taken": not_taken}

if __name__ == "__main__":
    prog = [
        "BLT 10 0 24",   # 0x00: if (a0 <signed 0) jump +24B to exit (0x18)
        "ADDI 5 0 1",    # 0x04: t0 (x5) = 1
        "BGE 5 11 16",   # 0x08: if (1 >= a1) jump +16B to exit (0x18)
        "ADD 10 10 5",   # 0x0C: .L_loop: a0 += i
        "ADDI 5 5 1",    # 0x10: i++
        "BLT 5 11 -8"    # 0x14: if (i < a1) jump -8B back to 0x0C (.L_loop)
    ]
    print("Run(a0=0, a1=5): ", run_branch_sim(prog, 0, 5))
    print("Run(a0=-1, a1=5):", run_branch_sim(prog, -1, 5))`,
    testCases: [
      {
        id: 'ch15-tc1',
        input: 'init_a0 = 0, init_a1 = 5 (sum i = 1..4 into a0)',
        expectedOutput: 'a0 = 10, cycles = 15, taken = 3, not_taken = 3',
        rationale:
          'Verifies entry guards pass (2 not-taken) and backward loop branch `BLT 5 11 -8` is taken 3 times (`i=1->2, 2->3, 3->4`) and not-taken once (`i=4->5`).',
      },
      {
        id: 'ch15-tc2',
        input: 'init_a0 = -1 (0xFFFFFFFF), init_a1 = 5',
        expectedOutput: 'a0 = -1, cycles = 1, taken = 1, not_taken = 0',
        rationale:
          'Verifies signed `BLT 10 0 24` recognizes `0xFFFFFFFF` as `-1 < 0` and jumps `+24` bytes straight to program exit in 1 cycle.',
      },
      {
        id: 'ch15-tc3',
        input: 'Replace first instruction with unsigned `BLTU 10 0 24` and pass init_a0 = -1 (0xFFFFFFFF), init_a1 = 5',
        expectedOutput: 'BLTU is NOT taken (`4,294,967,295 < 0` is false); loop executes and outputs a0 = 9',
        rationale:
          'Demonstrates the signed vs. unsigned branch trap when `BLTU` is used instead of `BLT` on a negative two\'s complement integer.',
      },
      {
        id: 'ch15-tc4',
        input: 'init_a0 = 10, init_a1 = 1 (loop bound 1 >= a1 triggers entry guard)',
        expectedOutput: 'a0 = 10, cycles = 3, taken = 1, not_taken = 1',
        rationale:
          'Verifies the forward PC-relative guard branch `BGE 5 11 16` skips the loop body when `1 >= a1`.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch15-chk1',
        label: 'Signed (`BLT`/`BGE`) vs. Unsigned (`BLTU`/`BGEU`) Separation',
        verificationDetail:
          'Confirm `BLT`/`BGE` interpret 32-bit registers as signed Two\'s Complement while `BLTU`/`BGEU` compare unsigned 32-bit values.',
      },
      {
        id: 'ch15-chk2',
        label: 'Exact Byte-Granular PC-Relative Branch Arithmetic',
        verificationDetail:
          'Confirm taken branches update `pc = pc + byte_offset` (supporting negative backward loop offsets like `-8`) and untaken branches update `pc = pc + 4`.',
      },
      {
        id: 'ch15-chk3',
        label: 'Branch Taken vs. Not-Taken Telemetry Counters',
        verificationDetail:
          'Confirm `taken` and `not_taken` counters accurately tally every conditional branch evaluation.',
      },
      {
        id: 'ch15-chk4',
        label: 'Infinite-Loop Watchdog Protection (`cycles < 500`)',
        verificationDetail:
          'Confirm a buggy backward branch offset (`0` or wrong polarity) terminates safely at 500 cycles without freezing the process.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 15 Boss Gate: The Control-Flow, Flags & Branch Architect',
    examinerPersona:
      'You are Principal CPU & Compiler Architect Dr. Hennessy. You test whether the student truly understands RISC-V flagless compare-and-branch vs. x86-64 RFLAGS (`ZF, SF, CF, OF`), why `-1` (`0xFFFFFFFF`) triggers signed `blt`/`jl` (`SF != OF`) yet fails unsigned `bltu`/`jb` (`CF == 1`), how compilers lower `if/else`, loops, and $O(1)$ `switch` jump tables via condition inversion, and how to compute exact PC-relative branch byte offsets (`Target - PC`).',
    syllabusTopics: [
      'Unconditional direct jumps (`j`/`jal`, `jmp`) and indirect register jumps (`jr rs1` / `jmp rax`)',
      'RISC-V flagless compare-and-branch (`beq, bne, blt, bge, bltu, bgeu`) vs. x86-64 `cmp`/`test` + `RFLAGS` (`ZF, SF, CF, OF`) + `jcc`',
      'The Signed vs. Unsigned Branch Trap (`0xFFFFFFFF = -1` signed vs. `4.29B` unsigned; `jl` checks `SF != OF` vs. `jb` checks `CF == 1`)',
      'Condition-inversion compilation of `if/else`, `while`/`for` loops, short-circuit `&&`/`||`, and $O(1)$ `switch` indirect jump tables',
      'PC-relative branch offset calculation (`Offset = Target - PC`), Position-Independent Code (PIC), and ASLR invariance',
      'Branch prediction penalties, GPU warp divergence, and branchless conditional moves (`cmovcc` / `slt` bitmasks)',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain the architectural difference between **RISC-V\'s single-instruction compare-and-branch** and **x86-64\'s `cmp` + `RFLAGS` + `jcc`**, AND explain why signed `jl` checks **`SF != OF`** whereas unsigned `jb` checks **`CF == 1`**.',
      q2CalculationFocus:
        'Give an unseen 32-bit x86-64 `cmp eax, ebx` scenario where `EAX` is a negative Two\'s Complement hex value (different from `0xFFFFFFFF`, e.g., `0xFFFFFFF6` = `-10`) and `EBX` is a small positive integer (e.g., `0x00000004` = `+4`), PLUS an unseen RISC-V backward loop branch with explicit hex addresses (`PC_branch` and `Target`). Ask the student to compute: (a) the exact 4 `RFLAGS` bits (`ZF, SF, CF, OF`) and whether `jl` and `jb` are taken, and (b) the exact signed PC-relative byte offset (`Target - PC_branch`).',
      q3AppliedScenarioFocus:
        'Give an unseen C++ `if/else` or `while` loop snippet (or a dense 4-case `switch` statement) and ask the student to write the condition-inverted RISC-V or x86-64 assembly (or explain how the single unsigned `bgeu`/`ja` range guard and indirect jump table work, or how `cmov` eliminates branch mispredictions in an After Effects / DaVinci Resolve pixel clamp loop).',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly contrasts RISC-V register-pair comparison against x86-64 `RFLAGS` and explains how `SF != OF` handles signed two\'s complement overflow while `CF == 1` detects unsigned borrow.',
      'Award full credit on Q2 if the student correctly determines `ZF=0, SF=1, CF=0, OF=0` (`jl` taken, `jb` not taken) and computes the exact negative byte offset (`Target - PC_branch`).',
      'Award full credit on Q3 if the student correctly inverts the high-level branch condition (including the unconditional jump over `.L_else` or backward loop branch) or accurately details O(1) jump-table / branchless `cmov` execution.',
    ],
  },
};
