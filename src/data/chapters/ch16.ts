import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch16Content: ChapterContent = {
  meta: getChapterMeta(16)!,
  overview:
    'How can a function `foo()` call `bar()`, or even call *itself* recursively thousands of times, without losing track of where to return or overwriting its caller\'s local variables when a CPU only has 32 (or 16) physical registers? The answer is the Hardware Call Stack and the Application Binary Interface (ABI) Calling Convention. In Chapter 16, you will master how operating systems organize process memory (Text, Data, upward-growing Heap, downward-growing Stack), how `jal ra, label` / `call` and `ret` transfer control, why the Stack Pointer (`sp` / `rsp`) grows downward from high addresses to low addresses in 16-byte aligned frames, and how the ABI divides registers into Caller-Saved (Volatile: `t0–t6, a0–a7, ra` / `rax, rcx, rdx, rsi, rdi, r8–r11`) and Callee-Saved (Preserved: `s0–s11, sp` / `rbx, rbp, r12–r15`). You will trace Leaf vs. Non-Leaf functions (and see why forgetting to spill `ra` causes an infinite return loop!), step through recursive `factorial(n)` frame by frame, and understand Stack Overflow vs. Buffer Overflow return-address hijacking.',
  learningObjectives: [
    'Map the 4 regions of a running process\'s virtual address space (Text/Code, Static Data/BSS, upward-growing Heap, and downward-growing Stack) and explain why `sp`/`rsp` decrements to allocate stack space.',
    'Trace the exact hardware mechanics of function calls and returns in RISC-V (`jal ra, fn` and `ret` = `jalr x0, 0(ra)`) versus x86-64 (`call fn` pushing `RIP_return` onto `[rsp-8]` and `ret` popping `[rsp]` into `RIP`).',
    'Enforce the Application Binary Interface (ABI) register contract: Argument/Return registers (`a0–a7` vs. System V `rdi, rsi, rdx, rcx, r8, r9, rax`), Caller-Saved (Volatile) registers, Callee-Saved (Preserved) registers, and the 16-Byte Stack Alignment Rule.',
    'Write complete Function Prologues and Epilogues in both RISC-V and x86-64, and distinguish zero-stack Leaf Functions from Non-Leaf Functions that must spill `ra` to their stack frame.',
    'Trace every byte of `sp`/`rsp`, saved `ra`, and saved argument registers across all recursive stack frames of `factorial(n)` and `fibonacci(n)` during stack growth and unwinding.',
    'Differentiate a Stack Overflow (exhausting stack memory via deep recursion until hitting the OS Guard Page) from a Stack Buffer Overflow (overwriting the saved return address on the stack to hijack `PC`/`RIP`).',
  ],
  sections: [
    {
      id: 'ch16-sec1',
      title: '1. Process Memory Layout & Why the Hardware Call Stack Grows Downward',
      summary:
        'The Heap grows upward from low memory while the Call Stack grows downward from high memory, sharing the middle of the virtual address space.',
      paragraphs: [
        'When your operating system launches a compiled C++ or Rust executable, it gives the process a private virtual address space organized into four classical segments from lowest address to highest address:\n1. **Text (Code) Segment (Lowest User Addresses, e.g., `0x00400000`):** Marked **Read + Execute (`R-X`)** by the hardware page tables. Contains your compiled machine instructions (`add`, `lw`, `jal`). Writing to the Text segment triggers a hardware Segmentation Fault.\n2. **Static Data & BSS Segment:** Holds global variables, `static` variables, and string literals (`.rodata`).\n3. **The Heap (Grows UPWARD $\\uparrow$ toward higher addresses):** Managed dynamically at runtime by `new` / `malloc()` / `std::vector`.\n4. **The Call Stack (Starts at High User Address, e.g., `0x7FFF_F000`, and Grows DOWNWARD $\\downarrow$ toward lower addresses):** Managed automatically by the CPU\'s **Stack Pointer** register (**`sp` / `x2`** in RISC-V, **`RSP`** in x86-64).',
        'Why does the Call Stack grow **downward** (from high hex addresses like `0x7FFF_F000` down to `0x7FFF_EFF0`) on x86-64, RISC-V, and ARM64?\n- **Historic & Architectural Efficiency:** By placing the Heap at the bottom of free memory growing **upward** ($+\\Delta$) and the Stack at the top of user memory growing **downward** ($-\\Delta$), neither region needs a fixed pre-allocated size! Both can expand dynamically into the vast unmapped gap between them.\n- **Positive Base+Offset Indexing into the Current Frame:** Because **`sp` (`RSP`) always points to the lowest address (the "top" / bottom-most edge) of the active stack frame**, every variable stored inside the current stack frame sits at a **non-negative offset** above `sp`: `0(sp)`, `4(sp)`, `8(sp)`, `12(sp)` (or `[rsp + 0]`, `[rsp + 8]`)!',
        'Consequently, the two fundamental stack operations work by **decrementing** and **incrementing** `sp`/`rsp`:\n- **Allocate / Push onto Stack (Grow Downward):** **SUBTRACT** from the Stack Pointer (`addi sp, sp, -16` in RISC-V; `sub rsp, 16` or `push reg` in x86-64) and store data into the newly reserved slots.\n- **Deallocate / Pop from Stack (Shrink Upward):** Load saved registers back from the frame and **ADD** to the Stack Pointer (`addi sp, sp, 16` in RISC-V; `add rsp, 16` or `pop reg` in x86-64) to restore `sp` to its exact entry value.',
      ],
      keyFormulas: [
        {
          label: 'Downward-Growing Stack Allocation & Deallocation Invariant',
          latex: '\\text{Allocate } N \\text{ bytes (Prologue): } \\texttt{sp} \\leftarrow \\texttt{sp} - N, \\qquad \\text{Deallocate } N \\text{ bytes (Epilogue): } \\texttt{sp} \\leftarrow \\texttt{sp} + N',
          explanation:
            'Every function MUST satisfy sp_exit == sp_entry before returning (or before `ret` pops the return address on x86-64).',
        },
        {
          label: 'x86-64 Hardware PUSH and POP Micro-Operations',
          latex: '\\texttt{push src} \\equiv \\begin{cases} \\text{RSP} \\leftarrow \\text{RSP} - 8 \\\\ \\text{RAM}[\\text{RSP}] \\leftarrow \\text{src} \\end{cases}, \\qquad \\texttt{pop dst} \\equiv \\begin{cases} \\text{dst} \\leftarrow \\text{RAM}[\\text{RSP}] \\\\ \\text{RSP} \\leftarrow \\text{RSP} + 8 \\end{cases}',
          explanation:
            'In x86-64, `push` decrements RSP by 8 bytes first and then writes to `[RSP]`; `pop` reads `[RSP]` first and then increments RSP by 8 bytes. RISC-V has no dedicated push/pop instructions—it uses explicit `addi sp, sp, -N` and `sw`/`lw`!',
        },
      ],
      realWorldCallout: {
        domain: 'OS Virtual Memory & Stack Guard Pages (Windows / Linux / macOS)',
        headline: 'How the OS Detects a Stack Overflow Before the Stack Collides With the Heap',
        body: 'Immediately below the maximum allowed limit of the Call Stack (typically 1 MB to 8 MB below `0x7FFF_F000`), the operating system places an unmapped **Guard Page** with permissions `---` (no read, no write). The instant an infinite recursion decrements `sp`/`rsp` into that Guard Page and executes `sw` or `push`, the CPU\'s Memory Management Unit (MMU) triggers a Page Fault trap, and the OS terminates the program with `Stack Overflow` (`SIGSEGV`) before it can silently corrupt the Heap!',
      },
      interactivePrompt:
        'In the StackFrameCallLab above, observe the vertical Stack Memory column (`0x7FFF_F000` at the top down to `0x7FFF_EFB8` at the bottom). Step forward in Trace 1 and watch `sp / rsp` move downward as `main` and `compute` allocate their stack frames!',
    },
    {
      id: 'ch16-sec2',
      title: '2. Function Call & Return Mechanics (jal/ret vs. call/ret) & The 16-Byte Stack Alignment Rule',
      summary:
        'A jump is one-way; a function call must remember the return address (PC + 4) so execution can resume right after the call site.',
      paragraphs: [
        'Why can\'t we implement a function call with a simple unconditional jump `j func`? Because `func` can be called from 50 different places in your program! When `func` finishes, it must jump back to the **exact instruction immediately following the call site** (`Return Address = PC_call + 4` in RISC-V, or `RIP_next` in x86-64). Here is how **RISC-V** and **x86-64** store that return address:\n1. **RISC-V Link-Register Call (`call func` $\\equiv$ `jal ra, func`) & Return (`ret` $\\equiv$ `jalr x0, 0(ra)`):**\n   - `jal ra, func` (*Jump and Link*) atomically performs two actions in 1 clock cycle without touching slow RAM: it saves the return address into the **Return Address register `ra` (`x1`)** ($\\text{ra} \\leftarrow \\text{PC} + 4$) and jumps to `func` ($\\text{PC} \\leftarrow \\text{func}$).\n   - `ret` is a pseudo-instruction for **`jalr x0, 0(ra)`**: it copies `ra` back into `PC` ($\\text{PC} \\leftarrow \\text{ra}$) and discards its link into `x0`!\n2. **x86-64 Stack-Pushed Call (`call func`) & Return (`ret`):**\n   - `call func` automatically **decrements `RSP` by 8 bytes**, pushes the 64-bit return address (`RIP_next`) onto the stack in RAM (`RAM[RSP] <- RIP_next`), and jumps (`RIP <- func`).\n   - `ret` automatically **pops the 64-bit return address off the stack** (`RIP <- RAM[RSP]`) and increments `RSP` by 8 bytes (`RSP <- RSP + 8`)!',
        'What is a **Stack Frame** (or **Activation Record**)? Every active function invocation owns a contiguous slice of the Call Stack bounded at the bottom by the **Stack Pointer (`sp` / `rsp`)** and optionally anchored at the top by the **Frame Pointer (`fp` / `s0` in RISC-V, `rbp` in x86-64)**. Inside its stack frame, a function stores:\n1. **The Saved Return Address (`ra`)** (if this function calls another function in RISC-V; on x86-64, `call` already pushed it!).\n2. **Saved Callee-Saved Registers (`s0–s11` / `rbx, rbp, r12–r15`)** that the function wants to use without clobbering its caller\'s values.\n3. **Local arrays, structs, or variables** whose address is taken (`&x`) or that do not fit in registers.',
        '**The 16-Byte Stack Alignment Rule (ABI Requirement):** Both the RISC-V ABI and the x86-64 System V / Windows ABI mandate that **`sp` (`RSP`) MUST be a multiple of 16 bytes (`sp % 16 == 0`, hex address ending in `0`) at every function call boundary**! Why 16 bytes? Because 128-bit SIMD vector instructions (`SSE` / `NEON` / `RVV` used inside `printf`, `memcpy`, and After Effects math libraries) load and store 16-byte aligned chunks directly from the stack. Even if a RISC-V function only needs to save 4 bytes (`ra`), it allocates **16 bytes** (`addi sp, sp, -16`) to keep `sp` 16-byte aligned!\n*(Crucial x86-64 Detail: Because the x86-64 `call` instruction itself pushes an **8-byte** return address onto a 16-byte-aligned `RSP`, `RSP` enters the callee at an address ending in `8` (`16k - 8`)! Therefore, an x86-64 non-leaf function either pushes one 8-byte register like `push rbp` OR subtracts an odd multiple of 8 like `sub rsp, 8` or `sub rsp, 24` so that `8 + 8 = 16` restores 16-byte alignment before the next `call`!)*',
      ],
      keyFormulas: [
        {
          label: 'RISC-V Link-Register Call & Return vs. x86-64 Stack Call & Return',
          latex: '\\begin{aligned} \\textbf{RISC-V: } &\\texttt{jal ra, fn} \\implies (\\text{ra} \\leftarrow \\text{PC}+4;\\; \\text{PC} \\leftarrow \\text{fn}), \\qquad \\texttt{ret} \\equiv \\texttt{jalr x0, 0(ra)} \\implies (\\text{PC} \\leftarrow \\text{ra}) \\\\ \\textbf{x86-64: } &\\texttt{call fn} \\implies (\\text{RSP} -= 8;\\; [\\text{RSP}] \\leftarrow \\text{RIP}_{\\text{next}};\\; \\text{RIP} \\leftarrow \\text{fn}), \\qquad \\texttt{ret} \\implies (\\text{RIP} \\leftarrow [\\text{RSP}];\\; \\text{RSP} += 8) \\end{aligned}',
          explanation:
            'RISC-V passes the return address in register `ra` (fast for leaf functions!); x86-64 pushes the return address onto the stack in RAM on every `call`.',
        },
        {
          label: '16-Byte ABI Stack Alignment Invariant',
          latex: '\\text{At every } \\texttt{jal / call} \\text{ boundary: } \\quad \\texttt{sp} \\bmod 16 == 0 \\iff \\text{Hex address of } \\texttt{sp} \\text{ ends in } \\texttt{0}',
          explanation:
            'In RISC-V, frame sizes are always multiples of 16 (`16, 32, 48, ...`). In x86-64, `8 (pushed RIP) + frame_alloc` must be a multiple of 16.',
        },
      ],
      realWorldCallout: {
        domain: 'x86-64 Segmentation Faults on `movaps` Inside `printf` or `std::format`',
        headline: 'Why Forgetting `sub rsp, 8` in Handwritten x86-64 Assembly Crashes Inside `printf`',
        body: 'Every systems programmer eventually writes a short x86-64 `main:` function that immediately executes `call printf` without aligning `RSP`, and gets baffled when `printf` crashes with a `SIGSEGV` on `movaps [rsp + 0x40], xmm0`! Because the OS CRT called `main` via `call main` (which pushed an 8-byte return address), `RSP` inside `main` is misaligned by 8 bytes (`...F8`). Executing `push rbp` (or `sub rsp, 8`) before `call printf` re-aligns `RSP` to a multiple of 16 (`...F0`)!',
      },
      interactivePrompt:
        'Click "Hint: Highlight Prologue/Epilogue & ABI Rules" in the StackFrameCallLab above and toggle between RISC-V (`jal ra` + `-16B` frame) and x86-64 (`call` pushes 8B return address + `sub rsp, 8` restores 16B alignment).',
    },
    {
      id: 'ch16-sec3',
      title: '3. Calling Conventions & ABI Contracts: Caller-Saved vs. Callee-Saved Registers, Prologue & Epilogue',
      summary:
        'The ABI is a treaty between caller and callee declaring which registers hold arguments, which registers a callee may freely overwrite, and which registers a callee must preserve and restore.',
      paragraphs: [
        'Suppose `main()` compiles in Tokyo and links against a precompiled `.so`/`.dll` physics library compiled in Berlin. How do they agree on which registers pass arguments, which register holds the return value, and who is responsible for saving registers across a function call? They obey the platform\'s **Application Binary Interface (ABI) Calling Convention**:\n1. **Function Arguments & Return Values:**\n   - **RISC-V ABI:** First **8 integer/pointer arguments** are passed in **`a0, a1, a2, a3, a4, a5, a6, a7`** (`x10–x17`). Extra arguments (`arg 9+`) are pushed onto the stack. Return value is placed in **`a0`** (and `a1` for 64/128-bit pairs).\n   - **x86-64 System V ABI (Linux / macOS):** First **6 integer/pointer arguments** are passed in **`RDI, RSI, RDX, RCX, R8, R9`** (mnemonic: *"Diane\'s Silk Dress Costs $89"*). Argument 7+ goes on the stack. Return value is placed in **`RAX` / `EAX`**.\n   - *(Note: Windows x64 ABI passes the first 4 arguments in `RCX, RDX, R8, R9` and returns in `RAX`.)*',
        'To avoid forcing every function to save all 32 registers on every call, the ABI splits registers into two teams:\n1. **Caller-Saved (Volatile / Scratch) Registers:**\n   - **RISC-V:** **`t0–t6` (`x5–x7, x28–x31`)**, **`a0–a7` (`x10–x17`)**, and **`ra` (`x1`)**.\n   - **x86-64 (System V):** **`RAX, RCX, RDX, RSI, RDI, R8, R9, R10, R11`**.\n   - **The Contract:** A callee function is allowed to **freely overwrite** any Caller-Saved register without saving or restoring it! Therefore, if a **Caller** holds a live value in `t0` or `a0` that it still needs *after* `jal`/`call` returns, **the Caller must save it** (either by spilling it to its own stack frame before the call, or by keeping it in a Callee-Saved `s` register).\n2. **Callee-Saved (Preserved / Non-Volatile) Registers:**\n   - **RISC-V:** **`s0–s11` (`x8–x9, x18–x27`)** and **`sp` (`x2`)** (where `s0` doubles as the optional Frame Pointer `fp`).\n   - **x86-64 (System V):** **`RBX, RBP, R12, R13, R14, R15`**, and **`RSP`**.\n   - **The Contract:** The Caller is guaranteed that after `jal`/`call` returns, every Callee-Saved register (`s0–s11`, `sp`, `rbx`, `rbp`, `r12–r15`) contains the **exact same value it had before the call**! If a **Callee** wants to use `s0` or `rbx`, the Callee **must save the old value onto its stack frame in its Prologue and restore it in its Epilogue** before returning.',
        'Every non-leaf function or function using callee-saved registers follows a symmetric sandwich structure:\n- **Prologue (Entry):** Decrement `sp` by a multiple of 16 bytes (`addi sp, sp, -16`) and store `ra` and any modified `s0–s11` registers into the frame (`sw ra, 12(sp); sw s0, 8(sp)`).\n- **Body:** Perform computation, move arguments into `a0..`, and invoke helper functions (`jal ra, helper`). Because `s0` is callee-saved, `s0` survives across `jal ra, helper` untouched!\n- **Epilogue (Exit):** Reload the saved registers from the exact same offsets (`lw s0, 8(sp); lw ra, 12(sp)`), deallocate the frame (`addi sp, sp, 16`), and return (`ret`).',
      ],
      keyFormulas: [
        {
          label: 'Canonical RISC-V Non-Leaf Function Prologue & Epilogue Sandwich',
          latex: '\\begin{aligned} \\textbf{Prologue: } &\\texttt{addi sp, sp, -16} \\;\\to\\; \\texttt{sw ra, 12(sp)} \\;\\to\\; \\texttt{sw s0, 8(sp)} \\\\ \\textbf{Epilogue: } &\\texttt{lw s0, 8(sp)} \\;\\to\\; \\texttt{lw ra, 12(sp)} \\;\\to\\; \\texttt{addi sp, sp, 16} \\;\\to\\; \\texttt{ret} \\end{aligned}',
          explanation:
            'The Epilogue is the exact mirror image of the Prologue: restore saved registers from the same byte offsets, add back the frame size to sp, and execute ret.',
        },
      ],
      realWorldCallout: {
        domain: 'Compiler Register Allocators (LLVM / GCC Graph-Coloring Register Allocation)',
        headline: 'How Compilers Decide Whether to Put a Variable in `t0` or `s0`',
        body: 'When LLVM compiles your C++ function, its Live-Range Analyzer checks whether a local variable `x` is used *both before and after* a function call `foo()`. If `x` is only used before `foo()` (or inside a leaf loop with no calls), LLVM assigns `x` to a Caller-Saved temporary `t0` (`ECX`) with zero stack spill overhead! If `x` must survive across `foo()`, LLVM assigns `x` to a Callee-Saved register `s0` (`RBX`) so `foo()` is forbidden from clobbering it.',
      },
      interactivePrompt:
        'Check the "ABI Register Contract Panel" on the right side of the StackFrameCallLab while stepping through Trace 1 ("Leaf vs. Non-Leaf Function Call").',
    },
    {
      id: 'ch16-sec4',
      title: '4. Leaf vs. Non-Leaf Functions (The ra-Clobber Trap), Recursion Tracing & Stack Security',
      summary:
        'Leaf functions need no stack frame if they only use temporaries; Non-Leaf functions MUST save ra or suffer an infinite return loop. Recursion creates a chain of independent frames.',
      paragraphs: [
        'We classify every function into one of two categories:\n1. **Leaf Function (Calls NO other functions):** Because a leaf function (like `helper(x) { return x + 7; }`) never executes `jal`/`call`, it never overwrites `ra`! If it fits its temporary work inside Caller-Saved registers (`t0–t6`, `a0–a7`), a RISC-V leaf function needs **zero stack instructions**—it simply computes its result into `a0` and executes `ret` (`jalr x0, 0(ra)`).\n2. **Non-Leaf Function (Calls at least one other function, or calls itself recursively):** Suppose `main` at `0x00401008` calls `compute` via `jal ra, compute`, setting `ra = 0x0040100C` (back to `main`). Inside `compute` at `0x00401030`, `compute` calls `helper` via `jal ra, helper`. That inner `jal` **overwrites `ra` with `0x00401034`** (the address inside `compute` right after calling `helper`)! When `helper` executes `ret`, execution returns to `0x00401034` inside `compute`. Now `compute` reaches its own `ret` (`jalr x0, 0(ra)`): if `compute` **forgot to save `ra = 0x0040100C` onto the stack in its prologue and reload `lw ra, 12(sp)` in its epilogue**, `ra` still holds `0x00401034`—so `compute` jumps back to **itself** in an infinite loop and never returns to `main`!',
        'How does **Recursion** (`int fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }`) work in assembly when there is only one physical `a0` register and one physical `ra` register? **Every recursive call allocates a fresh 16-byte stack frame!**\n- In its Prologue, `fact(n)` allocates 16 bytes (`addi sp, sp, -16`) and spills its own return address `sw ra, 12(sp)` and its own parameter `n` (`sw a0, 8(sp)` or into saved `s0`).\n- If $n \\le 1$ (Base Case), it sets `a0 = 1`, deallocates its frame (`addi sp, sp, 16`), and executes `ret`.\n- If $n > 1$ (Recursive Step), it computes `a0 = n - 1` and executes `jal ra, fact`.\n- For `fact(4)`, four distinct 16-byte frames stack downward (`64 bytes` total): Frame 1 stores `n=4`, Frame 2 stores `n=3`, Frame 3 stores `n=2`, and Frame 4 (base case `n=1`) returns `a0 = 1`. As each frame unwinds in its Epilogue, it reloads its saved `n` (`lw t0, 8(sp)`), multiplies `a0 = t0 * a0` ($2\\times 1 = 2 \\to 3\\times 2 = 6 \\to 4\\times 6 = 24$), restores its caller\'s `ra` (`lw ra, 12(sp)`), adds `16` to `sp`, and returns!',
        '**Systems Security: Stack Overflow vs. Stack Buffer Overflow:**\n- A **Stack Overflow** is a resource-exhaustion crash: calling a recursive function with no base case (or depth $N = 1,000,000$) allocates frame after frame downward until `sp` hits the OS **Guard Page**.\n- A **Stack Buffer Overflow (Return-Address Hijacking)** is a security exploit: if a function declares a local array `char buf[8];` on the stack right below the saved return address (`ra` at `12(sp)` or pushed `RIP` at `[rsp + 8]`) and calls an unchecked copy like `gets(buf)` or `strcpy(buf, input)` with 16+ bytes of attacker data, the excess bytes overflow upward across the stack frame and **overwrite the saved return address**! When the function executes `ret`, the CPU pops the attacker\'s injected address straight into `PC` / `RIP`. Modern compilers and CPUs defend against this using **Stack Canaries** (a random secret value placed just below the saved return address and verified before `ret`), **NX / DEP** (Non-Executable Stack pages), and **ASLR**.',
      ],
      keyFormulas: [
        {
          label: 'Total Stack Memory Consumed by Recursion of Depth D',
          latex: '\\text{Total Stack Bytes} = D \\times \\text{FrameSize}_{\\text{aligned}} \\quad (\\text{e.g., } \\texttt{fact(4)} \\text{ with } 16\\text{-byte frames} = 4 \\times 16 = 64\\text{ bytes})',
          explanation:
            'Maximum stack consumption equals the peak number of simultaneously active stack frames multiplied by the 16-byte-aligned frame size.',
        },
      ],
      realWorldCallout: {
        domain: 'GDB / VS Code Call Stack Backtraces & Crash Dump Analysis',
        headline: 'How Debuggers Reconstruct Your Entire Call Stack When a Program Crashes',
        body: 'When your C++ program crashes 10 functions deep and VS Code or GDB displays the Call Stack backtrace (`#0 helper() -> #1 compute() -> #2 main()`), how does it know who called whom? The debugger simply starts at the current Frame Pointer (`fp`/`rbp`) and walks UP the stack from low addresses to high addresses, reading the saved `ra`/`RIP` and saved previous `fp`/`rbp` out of each 16-byte stack frame!',
      },
      interactivePrompt:
        'In the StackFrameCallLab above: (1) In Trace 1, click the red button "Toggle Bug: Forget to Save ra" and step forward to see the infinite return loop in action! (2) Switch to Trace 2 ("Recursive factorial(4)") to watch 4 frames grow downward and unwind into `a0 = 24`. (3) Switch to Trace 3 to trigger a Stack Overflow Guard Page collision.',
    },
  ],
  workedExamples: [
    {
      id: 'ch16-ex1',
      title: 'Writing a Zero-Stack Leaf Function in RISC-V & x86-64',
      sourceStyle: 'Patterson & Hennessy — Computer Organization and Design',
      problemStatement:
        'Compile the C++ leaf function `int32_t leaf_calc(int32_t g, int32_t h, int32_t i, int32_t j) { return (g + h) - (i + j); }` into ABI-compliant **RISC-V** and **x86-64 (System V)** assembly without allocating any stack space.',
      givenData: [
        'Leaf function: calls no other functions',
        'RISC-V ABI: arguments g, h, i, j arrive in a0, a1, a2, a3; return value in a0',
        'x86-64 System V ABI: arguments g, h, i, j arrive in edi, esi, edx, ecx; return value in eax',
      ],
      steps: [
        {
          stepTitle: '1. Choose Caller-Saved Temporary Registers to Avoid Stack Spills',
          explanation:
            'If we used callee-saved registers `s0, s1`, the ABI would force us to allocate a 16-byte stack frame and save/restore `s0, s1`. Instead, because `leaf_calc` makes no function calls, we use Caller-Saved temporaries `t0, t1` (RISC-V) and `eax, edx, ecx` (x86-64) with zero stack instructions!',
        },
        {
          stepTitle: '2. Write the RISC-V Leaf Function',
          explanation:
            'Add `a0 + a1` into `t0`, `a2 + a3` into `t1`, subtract `a0 = t0 - t1`, and return via `ret` (`jalr x0, 0(ra)`).',
          latex: '\\begin{aligned} \\texttt{leaf\\_calc:} & \\\\ &\\texttt{add t0, a0, a1} &&\\text{; } t_0 = g + h \\\\ &\\texttt{add t1, a2, a3} &&\\text{; } t_1 = i + j \\\\ &\\texttt{sub a0, t0, t1} &&\\text{; return } a_0 = (g+h)-(i+j) \\\\ &\\texttt{ret} &&\\text{; jalr x0, 0(ra)} \\end{aligned}',
        },
        {
          stepTitle: '3. Write the x86-64 Leaf Function',
          explanation:
            'Use `lea` to compute `eax = edi + esi` and `edx = edx + ecx`, subtract `sub eax, edx`, and execute `ret`.',
          latex: '\\begin{aligned} \\texttt{leaf\\_calc:} & \\\\ &\\texttt{lea eax, [rdi + rsi]} &&\\text{; EAX} = g + h \\\\ &\\texttt{add edx, ecx} &&\\text{; EDX} = i + j \\\\ &\\texttt{sub eax, edx} &&\\text{; EAX} = (g+h)-(i+j) \\\\ &\\texttt{ret} &&\\text{; pop RIP from [RSP]} \\end{aligned}',
        },
      ],
      finalAnswer:
        'By using Caller-Saved temporary registers (`t0, t1` / `eax, edx`), a leaf function executes in 4 instructions with 0 bytes of stack allocation.',
      takeaway:
        'In a leaf function, always prefer Caller-Saved temporary registers (`t0–t6`, `a0–a7`) over Callee-Saved registers (`s0–s11`) to eliminate Prologue/Epilogue memory traffic.',
    },
    {
      id: 'ch16-ex2',
      title: 'Writing a Non-Leaf Function With Full 16-Byte Aligned Prologue & Epilogue',
      sourceStyle: 'UC Berkeley CS61C Calling Convention Problem',
      problemStatement:
        'Compile the C++ non-leaf function `int32_t compute(int32_t a, int32_t b) { return helper(a) + b * 2; }` into **RISC-V** and **x86-64 (System V)** assembly. Explicitly show how `b` (or `b * 2`) and the return address `ra` survive across the call to `helper(a)` using a 16-byte aligned stack frame.',
      givenData: [
        'compute(a, b) calls helper(a) -> Non-Leaf Function!',
        'Must preserve: (1) return address ra, and (2) value derived from b across helper(a)',
        'ABI requirement: sp / rsp must be 16-byte aligned at the moment helper(a) is called',
      ],
      steps: [
        {
          stepTitle: '1. Design the 16-Byte Aligned RISC-V Stack Frame & Prologue',
          explanation:
            'Before calling `helper(a)`, `compute` needs to preserve `ra` (which `jal ra, helper` will overwrite) and a callee-saved register `s0` (to hold `b * 2` across `helper(a)`, because `helper` is allowed to clobber `a1` and `t0–t6`!). Even though `ra` (4B) + `s0` (4B) = 8 bytes, we allocate **16 bytes** (`addi sp, sp, -16`) to preserve 16-byte alignment:',
          latex: '\\begin{aligned} \\texttt{compute:} & \\\\ &\\texttt{addi sp, sp, -16} &&\\text{; Prologue: allocate 16-byte aligned frame} \\\\ &\\texttt{sw   ra, 12(sp)} &&\\text{; Save caller return address ra} \\\\ &\\texttt{sw   s0, 8(sp)} &&\\text{; Save caller s0} \\end{aligned}',
        },
        {
          stepTitle: '2. Execute Function Body & Call helper(a)',
          explanation:
            'Compute `s0 = b * 2` (`slli s0, a1, 1`). Since `a` is already in `a0`, invoke `jal ra, helper`. When `helper` returns its result in `a0`, add `s0` (`add a0, a0, s0`).',
          latex: '\\begin{aligned} &\\texttt{slli s0, a1, 1} &&\\text{; } s_0 = b \\times 2 \\text{ (safe in callee-saved } s_0\\text{!)} \\\\ &\\texttt{jal  ra, helper} &&\\text{; call helper(a0), result in a0} \\\\ &\\texttt{add  a0, a0, s0} &&\\text{; } a_0 = \\text{helper}(a) + 2b \\end{aligned}',
        },
        {
          stepTitle: '3. Write the RISC-V Epilogue & Compare With x86-64',
          explanation:
            'Restore `s0` and `ra`, deallocate the 16-byte frame (`addi sp, sp, 16`), and `ret`. In x86-64 (`a` in `edi`, `b` in `esi`), `call compute` already pushed an 8-byte return address, so `push rbx` (8 bytes) both saves callee-saved `rbx` and aligns `RSP` to $8 + 8 = 16$ bytes!',
          latex: '\\begin{aligned} \\textbf{RISC-V Epilogue:} &\\quad \\texttt{lw s0, 8(sp); lw ra, 12(sp); addi sp, sp, 16; ret} \\\\ \\textbf{x86-64 Complete:} &\\quad \\texttt{push rbx; lea ebx, [rsi+rsi]; call helper; add eax, ebx; pop rbx; ret} \\end{aligned}',
        },
      ],
      finalAnswer:
        'RISC-V allocates 16 bytes (`addi sp, sp, -16`), saves `ra` at `12(sp)` and `s0` at `8(sp)`, stores `2*b` in `s0` across `jal ra, helper`, and restores both in the epilogue.',
      takeaway:
        'Never leave a variable you need after a function call in `a0–a7` or `t0–t6`: either hold it in a properly saved `s0–s11` (`rbx`/`r12–r15`) register or spill it to your stack frame!',
    },
    {
      id: 'ch16-ex3',
      title: 'Frame-by-Frame Hex Trace of Recursive factorial(3)',
      sourceStyle: 'MIT 6.004 / CS61C Recursion Stack Trace Exam Problem',
      problemStatement:
        'Trace the execution of recursive `fact(3)` in RV32I starting with initial Stack Pointer `sp = 0x7FFF_F000` and initial caller return address `ra = 0x0040100C` (inside `main`). Each call to `fact` executes:\n- Prologue: `addi sp, sp, -16; sw ra, 12(sp); sw a0, 8(sp)` (at `0x00401020..0x00401028`)\n- Base Case (`n <= 1`): sets `a0 = 1` and jumps to Epilogue\n- Recursive Call (at `0x00401038`): `jal ra, fact` (so recursive `ra = 0x0040103C`), followed at `0x0040103C` by `lw t1, 8(sp); mul a0, t1, a0`\nGive the exact hex value of `sp` at maximum stack depth (`fact(1)`) and list the contents of `12(sp)` and `8(sp)` inside all three active frames.',
      givenData: [
        'Initial sp = 0x7FFF_F000, main return address ra = 0x0040100C',
        'Internal recursive call site jal ra, fact is at 0x00401038 (next PC = 0x0040103C)',
        'Frame size = 16 bytes (0x10) per call',
      ],
      steps: [
        {
          stepTitle: '1. Trace Stack Frame 1: fact(3)',
          explanation:
            '`fact(3)` decrements `sp` by `0x10` to `0x7FFF_EFF0`. It stores `main`\'s return address `0x0040100C` at `12(sp)` (`0x7FFF_EFFC`) and `n = 3` at `8(sp)` (`0x7FFF_EFF8`), then calls `fact(2)` at `0x00401038` (setting `ra = 0x0040103C`).',
          latex: '\\text{Frame 1 (}\\texttt{fact(3)}\\text{): } \\texttt{sp} = \\text{0x7FFF\\_EFF0}, \\quad [\\text{0x7FFF\\_EFFC}] = \\text{0x0040100C}, \\quad [\\text{0x7FFF\\_EFF8}] = 3',
        },
        {
          stepTitle: '2. Trace Stack Frame 2: fact(2) and Stack Frame 3: fact(1)',
          explanation:
            '`fact(2)` decrements `sp` to `0x7FFF_EFE0`, storing `ra = 0x0040103C` and `n = 2`. Next, `fact(1)` decrements `sp` to `0x7FFF_EFD0`, storing `ra = 0x0040103C` and `n = 1`.',
          latex: '\\begin{aligned} \\text{Frame 2 (}\\texttt{fact(2)}\\text{): } &\\texttt{sp} = \\text{0x7FFF\\_EFE0}, \\quad [\\text{0x7FFF\\_EFEC}] = \\text{0x0040103C}, \\quad [\\text{0x7FFF\\_EFE8}] = 2 \\\\ \\text{Frame 3 (}\\texttt{fact(1)}\\text{): } &\\texttt{sp} = \\text{0x7FFF\\_EFD0}, \\quad [\\text{0x7FFF\\_EFDC}] = \\text{0x0040103C}, \\quad [\\text{0x7FFF\\_EFD8}] = 1 \\end{aligned}',
        },
        {
          stepTitle: '3. Unwind the Three Frames to Return a0 = 6 to main',
          explanation:
            '`fact(1)` hits the base case (`a0 = 1`), restores `sp = 0x7FFF_EFE0`, and returns to `0x0040103C` inside `fact(2)`. `fact(2)` loads `t1 = 2` from `8(sp)`, multiplies `a0 = 2 * 1 = 2`, restores `sp = 0x7FFF_EFF0`, and returns to `0x0040103C` inside `fact(3)`. `fact(3)` loads `t1 = 3`, multiplies `a0 = 3 * 2 = 6`, restores `ra = 0x0040100C` and `sp = 0x7FFF_F000`, and returns `6` to `main`!',
          latex: 'a_0 = 1 \\xrightarrow{\\times 2} 2 \\xrightarrow{\\times 3} 6, \\qquad \\texttt{sp}_{\\text{final}} = \\text{0x7FFF\\_F000}',
        },
      ],
      finalAnswer:
        'Peak stack depth at `fact(1)`: `sp = 0x7FFF_EFD0` (48 bytes allocated across 3 frames), returning `a0 = 6` with `sp` restored to `0x7FFF_F000`.',
      takeaway:
        'Notice that Frame 1 saves `ra = 0x0040100C` (returning to `main`), whereas Frames 2 and 3 save `ra = 0x0040103C` (returning into the multiplication step inside `fact`).',
    },
    {
      id: 'ch16-ex4',
      title: 'Auditing Assembly Code for Calling-Convention (ABI) Violations',
      sourceStyle: 'UC Berkeley CS61C Exam — "Find the 3 ABI Bugs"',
      problemStatement:
        'Inspect the buggy RISC-V function `sum_squares(int a, int b)` below, which calls `square(int x)` twice to compute $a^2 + b^2$. Identify all **3 Calling-Convention (ABI) bugs** that will cause this function to crash or compute the wrong answer:\n```asm\nsum_squares:\n    addi sp, sp, -8       # Bug 1?\n    mv   s0, a1           # Save b in s0\n    jal  ra, square       # a0 = square(a)\n    mv   t0, a0           # Save a^2 in t0\n    mv   a0, s0           # a0 = b\n    jal  ra, square       # a0 = square(b)\n    add  a0, t0, a0       # a0 = a^2 + b^2\n    addi sp, sp, 8\n    ret\n```',
      givenData: [
        'sum_squares is a non-leaf function calling square(x) twice',
        'Uses sp, ra, s0, t0, a0, a1',
      ],
      steps: [
        {
          stepTitle: '1. Bug #1: 16-Byte Stack Alignment Violation & Missing ra Save',
          explanation:
            '`addi sp, sp, -8` misaligns `sp` (must be a multiple of 16 bytes, `-16`). Even worse, `sum_squares` **never saves `ra` onto the stack** before executing `jal ra, square`! When `sum_squares` executes `ret` at the end, `ra` points back inside `sum_squares` instead of its caller (infinite loop!).',
        },
        {
          stepTitle: '2. Bug #2: Unsaved Modification of Callee-Saved Register s0',
          explanation:
            '`mv s0, a1` overwrites the Callee-Saved register `s0` without first saving the caller\'s original `s0` onto the stack (`sw s0, 8(sp)`) and restoring it in the epilogue (`lw s0, 8(sp)`).',
        },
        {
          stepTitle: '3. Bug #3: Expecting Caller-Saved Temporary t0 to Survive Across jal ra, square',
          explanation:
            'After the first call, `mv t0, a0` stores $a^2$ in **`t0`**, and then executes the second call `jal ra, square`! Because `t0` is **Caller-Saved (Volatile)**, `square(b)` is completely allowed to overwrite `t0`, destroying $a^2$! Instead, $a^2$ should be swapped into saved register `s0` (after copying `b` to `a0`) or saved on the stack.',
          latex: '\\text{Fix: } \\texttt{mv a0, s0; mv s0, a0\\_prev} \\quad (\\text{keep } a^2 \\text{ in callee-saved } s_0 \\text{ across the 2nd call!})',
        },
      ],
      finalAnswer:
        '3 ABI Bugs: (1) Frame size is 8B instead of 16B and `ra` is never saved/restored; (2) Callee-saved `s0` is clobbered without saving/restoring; (3) Caller-saved `t0` is assumed to survive across `jal ra, square`.',
      takeaway:
        'Whenever you audit assembly code, check three things: (1) Is `sp` 16-byte aligned and is `ra` saved in non-leaf functions? (2) Is every modified `s` register saved/restored? (3) Does any value needed after a `jal`/`call` sit in a volatile `t` or `a` register?',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'Non-Leaf Compute & Recursive Factorial / Fibonacci (C++20)',
      filename: 'stack_frames_and_recursion.cpp',
      code: `#include <iostream>
#include <cstdint>

// 1. Leaf function: needs 0 bytes of stack space (uses only caller-saved registers)
int32_t helper_leaf(int32_t x) {
    return x + 7;
}

// 2. Non-leaf function: calls helper_leaf(a), so it MUST save its return address
//    and preserve 'b' in a callee-saved register (s0 / rbx) across the call!
int32_t compute_non_leaf(int32_t a, int32_t b) {
    int32_t h = helper_leaf(a);
    return h + b * 2;
}

// 3. Recursive factorial: each call allocates a 16-byte aligned stack frame
int32_t factorial_rec(int32_t n) {
    if (n <= 1) return 1;
    return n * factorial_rec(n - 1);
}

int main() {
    std::cout << "compute_non_leaf(10, 20) = " << compute_non_leaf(10, 20) << " (Expected 57)\\n";
    std::cout << "factorial_rec(4)         = " << factorial_rec(4)         << " (Expected 24)\\n";
    return 0;
}`,
      compilerNotes:
        'Click the "x86-64 Assembly" tab to inspect the side-by-side RISC-V and x86-64 disassembly showing the exact 16-byte aligned Prologues and Epilogues for `helper_leaf`, `compute_non_leaf`, and `factorial_rec`!',
      annotations: [
        {
          lines: '5-7',
          title: 'Zero-Stack Leaf Function (`helper_leaf`)',
          explanation:
            'Because `helper_leaf` calls no other functions, it leaves `sp`/`rsp` untouched (`addi a0, a0, 7; ret`).',
        },
        {
          lines: '11-14',
          title: 'Non-Leaf Register Survival Across Function Calls (`compute_non_leaf`)',
          explanation:
            'Because `b` is used *after* `helper_leaf(a)` returns, the compiler places `b` (or `b * 2`) in a Callee-Saved register (`s0` in RISC-V, `rbx` in x86-64) that was saved in the Prologue.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'Side-by-Side RISC-V & x86-64 Assembly: Leaf, Non-Leaf & Recursive Factorial With 16B Alignment',
      filename: 'calling_conventions_dual_isa.s',
      code: `; ============================================================================
; PART 1: LEAF vs. NON-LEAF FUNCTION (helper_leaf & compute_non_leaf)
; ============================================================================
; --- RISC-V (RV32I) ---
helper_leaf_rv:
    addi  a0, a0, 7           ; 0 stack bytes needed! Result in a0
    ret                       ; jalr x0, 0(ra)

compute_non_leaf_rv:
    addi  sp, sp, -16         ; PROLOGUE: Allocate 16-byte aligned stack frame
    sw    ra, 12(sp)          ; Save caller return address ra at [sp + 12]
    sw    s0, 8(sp)           ; Save caller callee-saved s0 at [sp + 8]

    slli  s0, a1, 1           ; BODY: s0 = b * 2 (safe across jal because s0 is callee-saved!)
    jal   ra, helper_leaf_rv  ; Call helper_leaf(a0) -> overwrites ra, returns a0 = a + 7
    add   a0, a0, s0          ; a0 = helper_leaf(a) + b * 2

    lw    s0, 8(sp)           ; EPILOGUE: Restore caller s0
    lw    ra, 12(sp)          ; Restore caller return address ra
    addi  sp, sp, 16          ; Deallocate 16-byte frame (sp restored!)
    ret

; --- x86-64 (Intel Syntax, System V ABI: a=edi, b=esi, return=eax) ---
helper_leaf_x86:
    lea   eax, [rdi + 7]      ; 0 stack bytes! Result in eax
    ret

compute_non_leaf_x86:
    push  rbx                 ; PROLOGUE: Save callee-saved rbx AND align RSP (8B call + 8B push = 16B!)
    lea   ebx, [rsi + rsi]    ; BODY: ebx = b * 2 (preserved across call!)
    call  helper_leaf_x86     ; Pushes 8B return RIP, returns eax = a + 7
    add   eax, ebx            ; eax = helper_leaf(a) + b * 2
    pop   rbx                 ; EPILOGUE: Restore rbx and RSP
    ret

; ============================================================================
; PART 2: RECURSIVE FACTORIAL (int32_t factorial_rec(int32_t n))
; ============================================================================
; --- RISC-V (RV32I): a0 = n ---
factorial_rec_rv:
    addi  sp, sp, -16         ; PROLOGUE: 16-byte aligned frame per recursion depth
    sw    ra, 12(sp)          ; Spill return address ra
    sw    s0, 8(sp)           ; Spill caller s0
    mv    s0, a0              ; Keep our frame's 'n' safely in callee-saved s0
    li    t0, 1
    ble   s0, t0, .L_base_rv  ; Base case: if (n <= 1) goto .L_base_rv
    addi  a0, s0, -1          ; a0 = n - 1
    jal   ra, factorial_rec_rv ; Recursive call: a0 = fact(n - 1)
    mul   a0, s0, a0          ; Unwind: a0 = n * fact(n - 1)
    j     .L_epilogue_rv
.L_base_rv:
    li    a0, 1               ; Base case returns 1
.L_epilogue_rv:
    lw    s0, 8(sp)           ; EPILOGUE: Restore caller s0
    lw    ra, 12(sp)          ; Restore caller ra
    addi  sp, sp, 16          ; Pop 16-byte frame
    ret

; --- x86-64 (System V ABI): edi = n, returns in eax ---
factorial_rec_x86:
    push  rbx                 ; PROLOGUE: Save callee-saved rbx (8B call + 8B push = 16B aligned!)
    mov   ebx, edi            ; Keep our frame's 'n' in callee-saved ebx
    mov   eax, 1              ; Preload base-case return value 1
    cmp   ebx, 1
    jle   .L_epilogue_x86     ; Base case: if (n <= 1) return 1
    lea   edi, [rbx - 1]      ; edi = n - 1
    call  factorial_rec_x86   ; eax = fact(n - 1)
    imul  eax, ebx            ; Unwind: eax = fact(n - 1) * n
.L_epilogue_x86:
    pop   rbx                 ; EPILOGUE: Restore caller rbx
    ret`,
      compilerNotes:
        'Look closely at `push rbx` in x86-64 (`compute_non_leaf_x86` and `factorial_rec_x86`): because the x86-64 `call` instruction already pushed 8 bytes (`RIP_return`) onto the stack, pushing one 8-byte register (`push rbx`) brings the total frame size to `8 + 8 = 16` bytes!',
      annotations: [
        {
          lines: '9-20',
          title: 'RISC-V 16-Byte Non-Leaf Prologue & Epilogue',
          explanation:
            'Allocates 16 bytes, saves `ra` at `12(sp)` and `s0` at `8(sp)`, uses `s0` across `jal ra, helper_leaf_rv`, and restores both before `addi sp, sp, 16; ret`.',
        },
        {
          lines: '27-32, 57-67',
          title: 'x86-64 16-Byte Alignment via `call` (8B) + `push rbx` (8B)',
          explanation:
            'In x86-64, `call` pushes 8 bytes onto `RSP`, leaving `RSP % 16 == 8`. Executing `push rbx` decrements `RSP` by another 8 bytes (`RSP % 16 == 0`) while saving callee-saved `RBX`!',
        },
      ],
    },
    {
      language: 'python',
      label: 'Recursive Call-Stack Frame Tracer & ABI Contract Verifier (Python 3)',
      filename: 'stack_frame_abi_tracer.py',
      code: `def trace_riscv_factorial(n: int, base_sp: int = 0x7FFFF000, main_ra: int = 0x0040100C):
    """
    Simulates the downward-growing RISC-V call stack during recursive fact(n),
    printing exact 16-byte aligned stack frames during growth and unwinding.
    """
    stack_frames = []
    sp = base_sp
    ra = main_ra
    RECURSIVE_RA = 0x0040103C  # Address of 'mul a0, s0, a0' inside fact

    print(f"=== GROWING CALL STACK FOR fact({n}) (Initial SP = 0x{sp:08X}) ===")
    for cur_n in range(n, 0, -1):
        sp -= 16  # addi sp, sp, -16 (16-byte aligned!)
        assert sp % 16 == 0, "ABI Violation: SP is not 16-byte aligned!"
        frame = {
            "func": f"fact({cur_n})",
            "sp": sp,
            "ra_slot_addr": sp + 12,
            "saved_ra": ra,
            "s0_slot_addr": sp + 8,
            "saved_n": cur_n,
        }
        stack_frames.append(frame)
        print(f"  [PUSH] {frame['func']:7s} | SP=0x{sp:08X} | "
              f"[0x{frame['ra_slot_addr']:08X}] ra=0x{ra:08X} | "
              f"[0x{frame['s0_slot_addr']:08X}] n={cur_n}")
        ra = RECURSIVE_RA

    print(f"\\nPeak Stack Depth: {len(stack_frames)} frames ({len(stack_frames) * 16} bytes) at SP=0x{sp:08X}")
    print("=== UNWINDING CALL STACK ===")
    a0 = 1
    while stack_frames:
        frame = stack_frames.pop()
        a0 = a0 * frame["saved_n"]
        sp += 16  # addi sp, sp, 16
        print(f"  [POP ] {frame['func']:7s} | Unwound a0={a0:<4d} | "
              f"Restored ra=0x{frame['saved_ra']:08X} | SP=0x{sp:08X}")

    assert sp == base_sp, "Stack pointer leak detected!"
    return a0

if __name__ == "__main__":
    result = trace_riscv_factorial(4)
    print(f"\\nFinal Return Value in a0 = {result} (SP cleanly restored to 0x7FFFF000)")`,
      compilerNotes:
        'Run with `python3 stack_frame_abi_tracer.py`. Traces the exact hexadecimal addresses matching Trace 2 of the interactive StackFrameCallLab.',
      annotations: [
        {
          lines: '13-22',
          title: '16-Byte Aligned Frame Allocation (`sp -= 16`)',
          explanation:
            'Each recursive invocation decrements `sp` by 16 bytes and asserts `sp % 16 == 0`, placing `saved_ra` at `sp + 12` (`12(sp)`) and `saved_n` at `sp + 8` (`8(sp)`).',
        },
        {
          lines: '30-38',
          title: 'LIFO Epilogue Unwinding & Stack-Leak Assertion',
          explanation:
            'Pops frames in Last-In, First-Out (LIFO) order, multiplies `a0 *= saved_n`, increments `sp += 16`, and verifies `sp == base_sp` on return to `main`.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch16-q1',
      number: 1,
      title: 'Downward-Growing Stack Pointer Hex Address Calculation',
      category: 'Stack Frame Mechanics',
      prompt:
        'Upon entering a RISC-V function `compute`, the Stack Pointer is `sp = 0x7FFFF000`. The function prologue executes `addi sp, sp, -32` to allocate a 32-byte (16-byte aligned) stack frame. What is the exact 8-digit hexadecimal address in `sp` immediately after this instruction?',
      placeholder: 'e.g., 0x7FFFEE0',
      expectedKeywords: ['7fffeff0', '7fffefe0'],
      acceptedAnswers: ['0x7fffefe0', '7fffefe0', '0x7fff_efe0'],
      hint1: {
        title: 'Convert 32 Decimal to Hexadecimal and Subtract from 0x7FFFF000',
        nudge:
          'Remember that the stack grows downward (toward lower addresses) and `32` in decimal equals `2 * 16 = 0x20` in hexadecimal.',
      },
      hint2: {
        title: 'Compute 0x7FFFF000 - 0x20',
        skeleton: '0x1000 - 0x0020 = 0x0FE0, so 0x7FFFF000 - 0x20 = 0x7FFFEFE0.',
        latex: '\\text{0x7FFFF000} - 32_{10} = \\text{0x7FFFF000} - \\text{0x20} = \\text{0x7FFFEFE0}',
      },
      fullSolution: {
        explanation:
          '32 bytes in decimal is 0x20 in hexadecimal. Subtracting 0x20 from 0x7FFFF000 yields 0x7FFFEFE0 (note that it ends in 0, preserving 16-byte alignment!).',
        latex: '\\text{0x7FFFF000} - \\text{0x20} = \\text{0x7FFFEFE0}',
        finalValue: '0x7FFFEFE0',
      },
    },
    {
      id: 'ch16-q2',
      number: 2,
      title: 'Caller-Saved vs. Callee-Saved Register Responsibility',
      category: 'ABI Calling Conventions',
      prompt:
        'In RISC-V, a function `caller()` holds an important counter in register `s1` (`x9`) and a temporary value in register `t0` (`x5`), and then calls `jal ra, callee`. According to the RISC-V ABI contract, which of the two registers (`s1` or `t0`) is `callee()` OBLIGATED to preserve and restore if `callee()` wants to modify it?',
      placeholder: 'Enter s1 or t0',
      expectedKeywords: ['s1'],
      acceptedAnswers: ['s1', 'register s1', 'x9'],
      hint1: {
        title: 'Check the ABI Register Contract Panel in the Lab',
        nudge:
          'Recall that `s0–s11` are **Callee-Saved (Preserved)** registers, whereas `t0–t6` and `a0–a7` are **Caller-Saved (Volatile)** registers.',
        labActionLabel: 'Inspect the ABI Register Contract Panel in the StackFrameCallLab',
      },
      hint2: {
        title: 'Who Must Save s1 vs. t0?',
        skeleton: 'Callee must preserve `s0–s11` (including `s1`). `callee()` is free to overwrite `t0` without restoring it.',
        latex: '\\texttt{s1} \\in \\{\\texttt{s0..s11}\\} \\implies \\textbf{Callee-Saved (Preserved by Callee)}',
      },
      fullSolution: {
        explanation:
          'In the RISC-V ABI, `s0–s11` are Callee-Saved (Preserved): if `callee()` wants to use `s1`, `callee()` must save `s1` on the stack in its prologue and restore `s1` in its epilogue. By contrast, `t0` is Caller-Saved (Volatile), so `callee()` may overwrite `t0` freely.',
        latex: '\\texttt{s1}',
        finalValue: 's1',
      },
    },
    {
      id: 'ch16-q3',
      number: 3,
      title: 'The Non-Leaf Return-Address (ra) Clobber Bug',
      category: 'Leaf vs. Non-Leaf Functions',
      prompt:
        'In RISC-V, `main` (at `0x00401008`) calls non-leaf function `compute` via `jal ra, compute` (setting `ra = 0x0040100C`). Inside `compute` (at `0x00401030`), `compute` calls `jal ra, helper` (which overwrites `ra = 0x00401034`). If `compute` FORGOT to save and restore `ra` on its stack frame, what hexadecimal address gets loaded into `PC` when `compute` executes its final `ret` (`jalr x0, 0(ra)`)?',
      placeholder: 'e.g., 0x00401034',
      expectedKeywords: ['401034'],
      acceptedAnswers: ['0x00401034', '401034', '0x401034'],
      hint1: {
        title: 'Toggle the "Forget to Save ra" Bug in Trace 1 of the Lab!',
        nudge:
          'In the StackFrameCallLab, select Trace 1 ("1. Leaf vs. Non-Leaf"), click the red button "Toggle Bug: Forget to Save ra", and step through to step 8 (`compute` executing `ret`)!',
        labActionLabel: 'Click "Toggle Bug: Forget to Save ra" in Trace 1 of StackFrameCallLab',
      },
      hint2: {
        title: 'What Value Is Still Sitting in ra When compute Reaches ret?',
        skeleton: 'Because `compute` never restored `ra` from `12(sp)`, `ra` still holds `0x00401034` (the instruction inside `compute` right after `jal ra, helper`).',
        latex: '\\texttt{ret} \\implies \\text{PC} \\leftarrow \\text{ra} = \\text{0x00401034} \\; (\\text{infinite loop inside } \\texttt{compute!})',
      },
      fullSolution: {
        explanation:
          'Because `jal ra, helper` at `0x00401030` overwrote `ra` with `0x00401034` and `compute` failed to save/restore `main`\'s `ra` (`0x0040100C`), `compute`\'s final `ret` loads `0x00401034` into `PC`, jumping back into `compute` itself in an infinite loop!',
        latex: '\\text{0x00401034}',
        finalValue: '0x00401034',
      },
    },
    {
      id: 'ch16-q4',
      number: 4,
      title: 'Total Stack Memory Consumed by Recursive Calls',
      category: 'Recursion & Stack Depth',
      prompt:
        'A recursive RISC-V function `factorial(n)` allocates a 16-byte aligned stack frame (`addi sp, sp, -16`) on every invocation, including the base case `factorial(1)`. When `main` calls `factorial(5)`, how many total bytes of stack memory are simultaneously allocated across `factorial(5)` down to `factorial(1)` at peak recursion depth?',
      placeholder: 'Enter an integer in bytes',
      expectedKeywords: ['80'],
      acceptedAnswers: ['80', '80 bytes'],
      hint1: {
        title: 'Count the Active Stack Frames at Peak Depth',
        nudge:
          'For `factorial(5)`, the active frames on the stack when the base case is reached are `fact(5)`, `fact(4)`, `fact(3)`, `fact(2)`, and `fact(1)`.',
      },
      hint2: {
        title: 'Multiply Number of Active Frames by 16 Bytes',
        skeleton: '5 active frames * 16 bytes/frame = 80 bytes.',
        latex: '5 \\text{ frames} \\times 16\\text{ bytes/frame} = 80\\text{ bytes}',
      },
      fullSolution: {
        explanation:
          'At peak depth (`factorial(1)`), there are 5 active stack frames (`factorial(5)` through `factorial(1)`), each occupying 16 bytes, for a total of 5 * 16 = 80 bytes.',
        latex: '5 \\times 16 = 80\\text{ bytes}',
        finalValue: '80',
      },
    },
    {
      id: 'ch16-q5',
      number: 5,
      title: 'Passing 7+ Arguments in x86-64 System V vs. RISC-V ABIs',
      category: 'ABI Argument Passing',
      prompt:
        'In the x86-64 System V ABI (Linux / macOS), the first 6 integer arguments to a function `fn(a1, a2, a3, a4, a5, a6, a7)` are passed in registers `RDI, RSI, RDX, RCX, R8, R9`. Where does the caller pass the 7th argument (`a7`)? (Enter `stack` or a register name)',
      placeholder: 'e.g., stack',
      expectedKeywords: ['stack', 'rsp'],
      acceptedAnswers: ['stack', 'on the stack', 'the stack', 'memory', 'rsp'],
      hint1: {
        title: 'What Happens When Argument Registers Run Out?',
        nudge:
          'x86-64 System V only designates 6 integer argument registers (`RDI, RSI, RDX, RCX, R8, R9`), and RISC-V designates 8 (`a0–a7`). Where do extra arguments go?',
      },
      hint2: {
        title: 'Spilling Extra Arguments onto the Call Stack',
        skeleton: 'Once all designated argument registers are full (arg 7+ on x86-64 System V; arg 9+ on RISC-V), the caller pushes extra arguments onto the Call Stack before calling the function.',
        latex: '\\text{Arg 1..6} \\to \\{\\texttt{RDI, RSI, RDX, RCX, R8, R9}\\}, \\qquad \\text{Arg 7+} \\to \\textbf{Call Stack}',
      },
      fullSolution: {
        explanation:
          'In the x86-64 System V ABI, the first 6 integer/pointer arguments pass in `RDI, RSI, RDX, RCX, R8, R9`, and the 7th and subsequent arguments are passed on the Call Stack (at `[rsp + 8]` from the callee\'s entry perspective).',
        latex: '\\text{stack}',
        finalValue: 'stack',
      },
    },
    {
      id: 'ch16-q6',
      number: 6,
      title: 'x86-64 16-Byte Stack Alignment Across call & push',
      category: 'Stack Alignment Invariant',
      prompt:
        'In x86-64, just before `main` executes `call compute`, `RSP` is 16-byte aligned (`0x7FFFFFFFE000`). The `call compute` instruction automatically pushes the 8-byte return address (`RIP_next`) onto the stack (`RSP = 0x7FFFFFFFDFF8`). If `compute` is a non-leaf function that pushes ONE 8-byte callee-saved register (`push rbx`) in its prologue and allocates no other local variables, how many ADDITIONAL bytes (`0`, `8`, or `16`) must `compute` subtract from `RSP` to make `RSP` 16-byte aligned before its inner `call helper`?',
      placeholder: 'Enter 0, 8, or 16',
      expectedKeywords: ['0'],
      acceptedAnswers: ['0', '0 bytes', 'zero'],
      hint1: {
        title: 'Calculate RSP After call (8B) + push rbx (8B)',
        nudge:
          '`call compute` subtracted 8 bytes (`0x7FFFFFFFE000 - 8 = 0x7FFFFFFFDFF8`). Then `push rbx` subtracts another 8 bytes (`0x7FFFFFFFDFF8 - 8 = 0x7FFFFFFFDFF0`). Is `0x7FFFFFFFDFF0` already a multiple of 16?',
      },
      hint2: {
        title: 'Check (8 + 8) mod 16',
        skeleton: '8 bytes (return address pushed by `call`) + 8 bytes (`push rbx`) = 16 bytes! Thus `RSP` (`...DFF0`) is ALREADY 16-byte aligned, requiring 0 additional bytes.',
        latex: '\\text{RSP} = \\text{0x7FFFFFFFE000} - 8_{\\text{call}} - 8_{\\text{push rbx}} = \\text{0x7FFFFFFFDFF0} \\; (\\text{already } 16\\text{-byte aligned!})',
      },
      fullSolution: {
        explanation:
          'Because `call compute` pushed 8 bytes and `push rbx` pushed another 8 bytes (`8 + 8 = 16` bytes total), `RSP` is now `0x7FFFFFFFDFF0`, which already ends in hex `0` (`RSP % 16 == 0`). Therefore `0` additional padding bytes are needed!',
        latex: '0',
        finalValue: '0',
      },
    },
  ],
  miniProject: {
    title: 'Full Recursive Call-Stack RISC-V VM & ABI Verifier',
    tagline:
      'Build a complete RISC-V call-stack virtual machine that executes JAL, JALR/RET, LW, SW, and MUL with live 16-byte stack alignment verification and Callee-Saved register auditing.',
    overview:
      'In this capstone Step 2B mini-project, you will combine your Chapter 14 Load-Store interpreter and Chapter 15 Control-Flow engine with a downward-growing Call Stack (`sp = x2` initialized to `0x7FFF_F000`) and an automatic **ABI Contract Verifier**. Your VM will execute true recursive RISC-V assembly programs (like `factorial(n)` and `fibonacci(n)`) while asserting on every `JAL` call and `RET` return that: (1) `sp` is 16-byte aligned (`sp % 16 == 0`), (2) `sp` never drops into the Stack Overflow Guard Page (`< 0x7FFF_EC00`), and (3) returning from a function leaves `sp` and all Callee-Saved registers (`s0–s11`) strictly preserved!',
    specifications: [
      'Initialize `sp` (`x2`) to `0x7FFF_F000` and map a downward-growing stack memory dictionary/array supporting 4-byte aligned `SW` and `LW`.',
      'On every `JAL rd, target` function call (`rd == 1` / `ra`), record an ABI shadow snapshot of `sp` and `s0–s11` (`x8, x9, x18–x27`) and assert `sp % 16 == 0`.',
      'On every `RET` (`JALR x0, 0(ra)`), pop the ABI shadow snapshot and verify that `sp` and all `s0–s11` registers match their pre-call values (raising an `ABI Violation` if any callee-saved register or stack pointer was corrupted).',
      'Execute recursive `factorial(n)` in assembly and report the final return value `a0`, peak stack depth in bytes, and ABI compliance status.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <unordered_map>
#include <array>
#include <cstdint>
#include <stdexcept>

struct AbiSnapshot {
    uint32_t expected_return_pc;
    uint32_t entry_sp;
    std::array<uint32_t, 12> saved_s_regs;
};

struct CallStackReport {
    int32_t a0;
    uint32_t min_sp;
    uint32_t final_sp;
    int max_depth;
    bool abi_clean;
};

CallStackReport run_recursive_vm(int32_t n_input) {
    uint32_t reg[32] = {0};
    const uint32_t BASE_SP = 0x7FFFF000u;
    const uint32_t EXIT_PC = 0x00000FFCu;
    reg[2]  = BASE_SP;                              // sp (x2)
    reg[1]  = EXIT_PC;                              // ra (x1) -> sentinel exit
    reg[10] = static_cast<uint32_t>(n_input);       // a0 (x10) = n
    reg[8]  = 0xCAFEBABEu;                          // s0 (x8) sentinel to test preservation!

    std::unordered_map<uint32_t, uint32_t> stack_ram;
    std::vector<AbiSnapshot> shadow_stack;

    // Assembly program for recursive factorial(a0) starting at PC = 0x00
    std::vector<std::string> prog = {
        "ADDI 2 2 -16",    // 0x00: addi sp, sp, -16  (Prologue)
        "SW 1 12 2",       // 0x04: sw   ra, 12(sp)
        "SW 8 8 2",        // 0x08: sw   s0, 8(sp)
        "ADD 8 10 0",      // 0x0C: mv   s0, a0       (save n in s0)
        "ADDI 5 0 1",      // 0x10: li   t0, 1
        "BGE 5 8 16",      // 0x14: ble  s0, t0, +16  (if 1 >= n goto 0x24 base case)
        "ADDI 10 8 -1",    // 0x18: addi a0, s0, -1
        "JAL 1 -28",       // 0x1C: jal  ra, fact     (jump -28B to 0x00)
        "MUL 10 8 10",     // 0x20: mul  a0, s0, a0
        "JAL 0 8",         // 0x24: j    0x2C (wait: base case is at 0x28!)
        "ADDI 10 0 1",     // 0x28: .L_base: li a0, 1
        "LW 8 8 2",        // 0x2C: .L_epilogue: lw s0, 8(sp)
        "LW 1 12 2",       // 0x30: lw   ra, 12(sp)
        "ADDI 2 2 16",     // 0x34: addi sp, sp, 16
        "RET"              // 0x38: ret (jalr x0, 0(ra))
    };
    // Fix branch offset at 0x14: if (1 >= s0) jump +20 bytes (0x14 + 20 = 0x28 .L_base)!
    prog[5] = "BGE 5 8 20";

    uint32_t pc = 0, min_sp = BASE_SP;
    int max_depth = 1, steps = 0;
    bool abi_clean = true;

    while (pc != EXIT_PC && steps < 1000) {
        steps++;
        std::stringstream ss(prog[pc / 4]);
        std::string op; ss >> op;

        if (op == "ADDI") {
            int rd, rs1, imm; ss >> rd >> rs1 >> imm;
            if (rd != 0) reg[rd] = reg[rs1] + static_cast<uint32_t>(imm);
            if (rd == 2 && reg[2] < min_sp) min_sp = reg[2];
            pc += 4;
        } else if (op == "ADD" || op == "MUL") {
            int rd, rs1, rs2; ss >> rd >> rs1 >> rs2;
            if (rd != 0) {
                reg[rd] = (op == "ADD") ? (reg[rs1] + reg[rs2])
                                        : static_cast<uint32_t>(static_cast<int32_t>(reg[rs1]) * static_cast<int32_t>(reg[rs2]));
            }
            pc += 4;
        } else if (op == "SW") {
            int rs2, off, rs1; ss >> rs2 >> off >> rs1;
            stack_ram[reg[rs1] + off] = reg[rs2];
            pc += 4;
        } else if (op == "LW") {
            int rd, off, rs1; ss >> rd >> off >> rs1;
            if (rd != 0) reg[rd] = stack_ram[reg[rs1] + off];
            pc += 4;
        } else if (op == "BGE") {
            int rs1, rs2, off; ss >> rs1 >> rs2 >> off;
            if (static_cast<int32_t>(reg[rs1]) >= static_cast<int32_t>(reg[rs2])) pc += off;
            else pc += 4;
        } else if (op == "JAL") {
            int rd, off; ss >> rd >> off;
            if (rd == 1) { // Function Call! Verify 16B stack alignment
                if (reg[2] % 16 != 0) abi_clean = false;
                shadow_stack.push_back({pc + 4, reg[2], {reg[8], reg[9]}});
                max_depth = std::max(max_depth, static_cast<int>(shadow_stack.size()) + 1);
            }
            if (rd != 0) reg[rd] = pc + 4;
            pc += off;
        } else if (op == "RET") {
            if (!shadow_stack.empty()) {
                auto snap = shadow_stack.back();
                shadow_stack.pop_back();
                if (reg[2] != snap.entry_sp || reg[8] != snap.saved_s_regs[0]) abi_clean = false;
            }
            pc = reg[1];
        }
        reg[0] = 0;
    }
    if (reg[2] != BASE_SP || reg[8] != 0xCAFEBABEu) abi_clean = false;
    return {static_cast<int32_t>(reg[10]), min_sp, reg[2], max_depth, abi_clean};
}

int main() {
    auto rep = run_recursive_vm(4);
    std::cout << "fact(4) -> a0=" << rep.a0
              << " peak_bytes=" << (0x7FFFF000u - rep.min_sp)
              << " max_frames=" << rep.max_depth
              << " abi_clean=" << (rep.abi_clean ? "TRUE" : "FALSE") << "\\n";
    return 0;
}`,
    pythonStarterCode: `def run_recursive_vm(n_input: int) -> dict:
    BASE_SP = 0x7FFFF000
    EXIT_PC = 0x00000FFC
    reg = [0] * 32
    reg[2]  = BASE_SP                 # sp (x2)
    reg[1]  = EXIT_PC                 # ra (x1) -> exit sentinel
    reg[10] = n_input & 0xFFFFFFFF    # a0 (x10) = n
    reg[8]  = 0xCAFEBABE              # s0 (x8) sentinel to verify callee-saved restoration!

    stack_ram = {}
    shadow_stack = []

    prog = [
        "ADDI 2 2 -16",   # 0x00: addi sp, sp, -16 (Prologue)
        "SW 1 12 2",      # 0x04: sw   ra, 12(sp)
        "SW 8 8 2",       # 0x08: sw   s0, 8(sp)
        "ADD 8 10 0",     # 0x0C: mv   s0, a0
        "ADDI 5 0 1",     # 0x10: li   t0, 1
        "BGE 5 8 20",     # 0x14: if (1 >= s0) jump +20B to 0x28 (.L_base)
        "ADDI 10 8 -1",   # 0x18: addi a0, s0, -1
        "JAL 1 -28",      # 0x1C: jal  ra, fact (jump -28B to 0x00)
        "MUL 10 8 10",    # 0x20: mul  a0, s0, a0
        "JAL 0 8",        # 0x24: j    0x2C (.L_epilogue)
        "ADDI 10 0 1",    # 0x28: .L_base: li a0, 1
        "LW 8 8 2",       # 0x2C: .L_epilogue: lw s0, 8(sp)
        "LW 1 12 2",      # 0x30: lw   ra, 12(sp)
        "ADDI 2 2 16",    # 0x34: addi sp, sp, 16
        "RET"             # 0x38: ret (jalr x0, 0(ra))
    ]

    def to_s32(u: int) -> int:
        u &= 0xFFFFFFFF
        return u - 0x100000000 if (u & 0x80000000) else u

    pc, min_sp, max_depth, steps, abi_clean = 0, BASE_SP, 1, 0, True

    while pc != EXIT_PC and steps < 1000:
        steps += 1
        parts = prog[pc // 4].split()
        op = parts[0]

        if op == "ADDI":
            rd, rs1, imm = int(parts[1]), int(parts[2]), int(parts[3])
            if rd != 0:
                reg[rd] = (reg[rs1] + imm) & 0xFFFFFFFF
            if rd == 2 and reg[2] < min_sp:
                min_sp = reg[2]
            pc += 4
        elif op in ("ADD", "MUL"):
            rd, rs1, rs2 = int(parts[1]), int(parts[2]), int(parts[3])
            if rd != 0:
                reg[rd] = ((reg[rs1] + reg[rs2]) if op == "ADD" else (to_s32(reg[rs1]) * to_s32(reg[rs2]))) & 0xFFFFFFFF
            pc += 4
        elif op == "SW":
            rs2, off, rs1 = int(parts[1]), int(parts[2]), int(parts[3])
            stack_ram[(reg[rs1] + off) & 0xFFFFFFFF] = reg[rs2]
            pc += 4
        elif op == "LW":
            rd, off, rs1 = int(parts[1]), int(parts[2]), int(parts[3])
            if rd != 0:
                reg[rd] = stack_ram.get((reg[rs1] + off) & 0xFFFFFFFF, 0)
            pc += 4
        elif op == "BGE":
            rs1, rs2, off = int(parts[1]), int(parts[2]), int(parts[3])
            pc += off if to_s32(reg[rs1]) >= to_s32(reg[rs2]) else 4
        elif op == "JAL":
            rd, off = int(parts[1]), int(parts[2])
            if rd == 1:
                if reg[2] % 16 != 0:
                    abi_clean = False
                shadow_stack.append((reg[2], reg[8]))
                max_depth = max(max_depth, len(shadow_stack) + 1)
            if rd != 0:
                reg[rd] = (pc + 4) & 0xFFFFFFFF
            pc += off
        elif op == "RET":
            if shadow_stack:
                entry_sp, entry_s0 = shadow_stack.pop()
                if reg[2] != entry_sp or reg[8] != entry_s0:
                    abi_clean = False
            pc = reg[1]
        reg[0] = 0

    if reg[2] != BASE_SP or reg[8] != 0xCAFEBABE:
        abi_clean = False

    return {
        "a0": to_s32(reg[10]),
        "peak_bytes": BASE_SP - min_sp,
        "max_frames": max_depth,
        "final_sp": f"0x{reg[2]:08X}",
        "abi_clean": abi_clean,
    }

if __name__ == "__main__":
    for n in (1, 4, 6):
        print(f"fact({n}) ->", run_recursive_vm(n))`,
    testCases: [
      {
        id: 'ch16-tc1',
        input: 'n_input = 1 (Base Case only)',
        expectedOutput: 'a0 = 1, peak_bytes = 16, max_frames = 1, final_sp = 0x7FFFF000, abi_clean = TRUE',
        rationale:
          'Verifies a single 16-byte stack frame is allocated and cleanly deallocated for the base case.',
      },
      {
        id: 'ch16-tc2',
        input: 'n_input = 4 (Recursive factorial(4))',
        expectedOutput: 'a0 = 24, peak_bytes = 64, max_frames = 4, final_sp = 0x7FFFF000, abi_clean = TRUE',
        rationale:
          'Verifies 4 nested 16-byte stack frames (`64 bytes` down to `0x7FFFEFC0`) unwind properly to `24` while restoring `s0 = 0xCAFEBABE`.',
      },
      {
        id: 'ch16-tc3',
        input: 'n_input = 6 (Recursive factorial(6))',
        expectedOutput: 'a0 = 720, peak_bytes = 96, max_frames = 6, final_sp = 0x7FFFF000, abi_clean = TRUE',
        rationale:
          'Verifies deeper recursion (`6 * 16 = 96` bytes) maintains 16-byte alignment and LIFO return-address integrity.',
      },
      {
        id: 'ch16-tc4',
        input: 'Omit `LW 8 8 2` in the epilogue (simulating a callee that forgets to restore `s0`)',
        expectedOutput: 'abi_clean = FALSE (ABI Shadow Stack catches corrupted s0 immediately upon RET!)',
        rationale:
          'Verifies that the ABI verifier detects when a callee fails to restore a Callee-Saved register (`s0`).',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch16-chk1',
        label: '16-Byte Stack Alignment Assertion on Every Call (`sp % 16 == 0`)',
        verificationDetail:
          'Confirm the VM verifies `reg[2] % 16 == 0` at every `JAL ra, target` call site.',
      },
      {
        id: 'ch16-chk2',
        label: 'Shadow-Stack Verification of `sp` and Callee-Saved `s0` on `RET`',
        verificationDetail:
          'Confirm every `RET` checks that `sp` and `s0` equal their pre-call snapshot values.',
      },
      {
        id: 'ch16-chk3',
        label: 'Accurate Peak Stack Depth & Minimum `sp` Tracking',
        verificationDetail:
          'Confirm `BASE_SP - min_sp` equals `16 * n` bytes for recursive `factorial(n)`.',
      },
      {
        id: 'ch16-chk4',
        label: 'Sentinel `s0 = 0xCAFEBABE` Preservation Back to `main`',
        verificationDetail:
          'Confirm `main`\'s `s0` register still holds `0xCAFEBABE` and `sp == 0x7FFFF000` after all frames unwind.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 16 Boss Gate: The Call-Stack & ABI Master',
    examinerPersona:
      'You are Principal Systems & ABI Architect Dr. Bryant (co-author of Computer Systems: A Programmer\'s Perspective). You test whether the student understands downward-growing stack frames, `jal ra`/`ret` vs. x86-64 `call`/`ret`, the 16-Byte Stack Alignment Rule, Caller-Saved vs. Callee-Saved register contracts, why forgetting to save `ra` in a non-leaf function creates an infinite return loop, frame-by-frame recursion tracing, and Stack Overflow vs. Buffer Overflow return-address hijacking.',
    syllabusTopics: [
      'Process virtual memory layout (Text, Data/BSS, upward-growing Heap, downward-growing Call Stack)',
      'RISC-V `jal ra, label` / `ret` (`jalr x0, 0(ra)`) vs. x86-64 `call` (pushes 8B `RIP_return` onto `[rsp-8]`) / `ret` (pops `[rsp]` into `RIP`)',
      'Application Binary Interface (ABI): Argument registers (`a0–a7` vs. System V `rdi, rsi, rdx, rcx, r8, r9`), Caller-Saved (`t0–t6, a0–a7, ra`) vs. Callee-Saved (`s0–s11, sp` / `rbx, rbp, r12–r15`)',
      'The 16-Byte Stack Alignment Rule (`sp % 16 == 0` at every call boundary) and Function Prologue & Epilogue structure',
      'Leaf vs. Non-Leaf functions (the `ra`-clobber infinite return loop bug) and frame-by-frame recursive stack tracing',
      'Stack Overflow (Guard Page collision from deep recursion) vs. Stack Buffer Overflow (overwriting saved `ra`/`RIP` to hijack control flow)',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain: (a) the exact contract difference between **Caller-Saved (Volatile)** and **Callee-Saved (Preserved)** registers in RISC-V (`t0–t6, a0–a7` vs. `s0–s11`) and x86-64, AND (b) why a **Non-Leaf function** that calls a helper without saving/restoring `ra` on the stack gets trapped in an infinite loop when it executes `ret`.',
      q2CalculationFocus:
        'Give an unseen recursive function or non-leaf call chain starting at an explicit hex Stack Pointer (e.g., `sp = 0x7FFF_E000`) where each call allocates a 16-byte or 32-byte aligned frame and spills `ra` and `s0` (e.g., recursive `sum_to(4)` or `fib_chain(3)`). Ask the student to compute: (a) the exact hex value of `sp` at peak recursion depth, (b) the exact byte offsets and hex addresses where `ra` and `s0` are stored in Frame 1, and (c) the total stack bytes allocated at peak depth.',
      q3AppliedScenarioFocus:
        'Present a short 6-line assembly snippet of a non-leaf function that contains **ABI violations** (such as subtracting `-8` instead of `-16` in RISC-V, clobbering `s0`/`rbx` without saving it, or leaving a live variable in `t0`/`rcx` across a `jal`/`call`), OR ask the student to contrast a **Stack Overflow** (hitting the OS Guard Page) against a **Stack Buffer Overflow** (overwriting the saved return address on the stack) and how Stack Canaries / ASLR / NX defend against it.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly distinguishes Caller-Saved vs. Callee-Saved responsibilities and explains how the inner `jal ra, helper` overwrites `ra` so the outer `ret` jumps back inside the outer function itself.',
      'Award full credit on Q2 if the student subtracts the correct hex byte multiple (`depth * frame_size`) from the starting `sp` and identifies the exact hex slots for saved `ra` and `s0`.',
      'Award full credit on Q3 if the student accurately diagnoses the ABI register/alignment violations (or clearly contrasts Guard-Page Stack Overflow vs. Return-Address Buffer Overflow hijacking).',
    ],
  },
};
