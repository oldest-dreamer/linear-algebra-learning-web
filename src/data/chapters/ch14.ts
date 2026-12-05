import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch14Content: ChapterContent = {
  meta: getChapterMeta(14)!,
  overview:
    'In Chapter 13, we watched a CPU fetch raw hexadecimal numbers from RAM and decode them into hardware control signals. Writing large software systems by hand-encoding binary opcodes is error-prone and exhausting—so systems engineers created Assembly Language, a human-readable 1-to-1 symbolic representation of a processor\'s Instruction Set Architecture (ISA). In Chapter 14, we launch Step 2B by comparing the two dominant ISA philosophies on Earth: RISC (Reduced Instruction Set Computer, exemplified by RISC-V and ARM) and CISC (Complex Instruction Set Computer, exemplified by x86-64). You will master RISC-V and x86-64 register banks, Little-Endian byte-addressable memory, Base + Offset array addressing, signed vs. unsigned byte extension (`lb` vs. `lbu` / `movsx` vs. `movzx`), x86-64\'s `lea` arithmetic trick, and 32-bit R-type/I-type binary instruction encoding.',
  learningObjectives: [
    'Define an Instruction Set Architecture (ISA) as the formal binary contract between software compilers and hardware microarchitectures, and contrast RISC Load-Store design (RISC-V) against CISC memory-operand design (x86-64).',
    'Map the 32 RISC-V registers (x0/zero hardwired to 0, ra, sp, t0–t6, s0–s11, a0–a7) alongside the 16 x86-64 general-purpose registers and their 64/32/16/8-bit sub-register aliases (RAX, EAX, AX, AL).',
    'Translate C++ arithmetic and pointer/array expressions into RISC-V (`add`, `sub`, `addi`, `lw`, `sw`, `lb`, `lbu`) and x86-64 Intel syntax (`mov`, `add`, `sub`, `lea`, `movsx`, `movzx`).',
    'Trace how 32-bit and 64-bit multi-byte words are laid out in byte-addressable RAM under Little-Endian (x86-64 / RISC-V) vs. Big-Endian (Network) byte ordering.',
    'Calculate exact byte offsets for array indexing (`Addr(A[i]) = Base + i * sizeof(T)`) and contrast sign-extending byte loads (`lb` / `movsx`) against zero-extending byte loads (`lbu` / `movzx`).',
    'Encode and decode 32-bit RISC-V R-type and I-type instructions into their exact binary/hexadecimal bit fields (`opcode`, `rd`, `funct3`, `rs1`, `rs2`, `funct7`, `imm[11:0]`).',
  ],
  sections: [
    {
      id: 'ch14-sec1',
      title: '1. The ISA Contract: RISC (Load-Store) vs. CISC & Register Architectures',
      summary:
        'An Instruction Set Architecture (ISA) separates what software sees from how silicon transistors are wired underneath.',
      paragraphs: [
        'An **Instruction Set Architecture (ISA)** is the formal boundary—the binary contract—between software and hardware. It defines the programmer-visible state (registers and byte-addressable memory), the set of machine instructions (`ADD`, `LOAD`, `BRANCH`), their binary bit encodings, and the rules for how each instruction updates that state. Because the ISA is an abstraction layer, Intel (Core Ultra), AMD (Ryzen Zen 5), and Via can build radically different internal silicon pipelines that all execute the exact same **x86-64** binary executable; similarly, Apple, Qualcomm, and server chips can implement **RISC-V** or **ARM64** at any clock rate or power envelope.',
        'Modern processor ISAs fall into two architectural camps:\n1. **RISC (Reduced Instruction Set Computer — RISC-V, ARM64, MIPS):** Every base instruction is a **fixed 32 bits (4 bytes)** wide, making instruction fetch and decoding fast and parallel. Critically, RISC enforces a strict **Load-Store Architecture**: arithmetic instructions (`add`, `sub`, `xor`) can **only** read and write CPU registers—they can never touch RAM directly! To add a number in RAM, you must explicitly execute an instruction to `load` it from RAM into a register (`lw`), perform the register-to-register `add`, and `store` the result back (`sw`).\n2. **CISC (Complex Instruction Set Computer — x86-64):** Instructions have **variable length** (from $1$ byte up to $15$ bytes), and arithmetic instructions can combine a memory load, an ALU operation, and a memory store in a single instruction (such as `add DWORD PTR [rbx + 12], eax`). Internally, modern x86-64 CPUs crack these complex CISC instructions into RISC-like micro-operations (`uops`) inside the decode stage!',
        'Let us compare the register banks of **RISC-V (RV32I / RV64I)** and **x86-64**:\n- **RISC-V has 32 general-purpose registers (`x0`–`x31`):** Register **`x0` (ABI name `zero`) is physically hardwired to `0` in silicon**. Reading `x0` always yields `0`; any instruction that writes to `x0` (`add x0, t0, t1`) has its write discarded! Having a dedicated zero register lets RISC-V synthesize dozens of operations without extra opcodes: copying a register (`mv t0, s1`) is just `addi t0, s1, 0`; negating `t0` is `sub t0, x0, t0`. Other key RISC-V registers include **`ra` (`x1`)** (return address), **`sp` (`x2`)** (stack pointer), **`t0–t6`** (caller-saved temporaries), **`s0–s11`** (callee-saved variables), and **`a0–a7`** (function arguments & return values).\n- **x86-64 has 16 general-purpose 64-bit registers (`RAX`, `RBX`, `RCX`, `RDX`, `RSI`, `RDI`, `RBP`, `RSP`, `R8–R15`):** Because x86 evolved backward-compatibly from 16-bit (8086) to 32-bit (i386) to 64-bit (AMD64), the lower portions of each 64-bit register can be addressed directly as **aliased sub-registers**! For example, inside 64-bit **`RAX`** (`[63:0]`), bits `[31:0]` are **`EAX`**, bits `[15:0]` are **`AX`**, bits `[15:8]` are **`AH`**, and bits `[7:0]` are **`AL`**. A critical x86-64 hardware rule: writing to a 32-bit sub-register like `mov eax, 5` **automatically zero-extends** the upper 32 bits `[63:32]` of `RAX`, whereas writing to 16-bit `AX` or 8-bit `AL` leaves the upper bits untouched!',
      ],
      keyFormulas: [
        {
          label: 'RISC Load-Store Invariant vs. CISC Memory-Operand Arithmetic',
          latex: '\\text{RISC-V: } R_d \\leftarrow R_{s1} \\;\\text{op}\\; R_{s2} \\text{ (Registers Only)}; \\qquad \\text{x86-64: } \\text{Dest (Reg/Mem)} \\leftarrow \\text{Dest} \\;\\text{op}\\; \\text{Src (Reg/Mem/Imm)}',
          explanation:
            'In RISC-V, only Load (lw/lb/lbu) and Store (sw/sb) instructions access RAM; in x86-64, almost any ALU instruction can reference one memory operand.',
        },
        {
          label: 'RISC-V Hardwired Zero Register (x0) Identities',
          latex: 'x_0 \\equiv 0, \\qquad \\texttt{mv rd, rs1} \\equiv \\texttt{addi rd, rs1, 0}, \\qquad \\texttt{li rd, imm} \\equiv \\texttt{addi rd, x0, imm}',
          explanation:
            'Hardwiring x0 to Ground (0V) eliminates the need for separate MOV, CLEAR, COMPARE-ZERO, or NOP opcodes in the hardware decoder.',
        },
      ],
      realWorldCallout: {
        domain: 'Apple Silicon (ARM64) & RISC-V vs. Intel/AMD x86-64 Laptops',
        headline: 'Why Fixed 32-Bit RISC Instructions Enable 8-Wide Instruction Decoders',
        body: 'In an x86-64 CPU, because instructions vary from 1 to 15 bytes, the hardware decoder does not know where instruction #2 begins until it finishes inspecting the prefix bytes of instruction #1. In RISC-V and ARM64, every instruction is exactly 4 bytes aligned, allowing the fetch unit to feed 8 or 10 parallel decoders effortlessly at lower wattage.',
      },
      interactivePrompt:
        'In Tab 1 ("Dual-ISA Stepper: RISC-V ↔ x86-64") of the AssemblyWorkbenchLab above, step through the 6 instructions and observe how C++ statements map side-by-side to 3-operand RISC-V instructions and 2-operand x86-64 Intel-syntax instructions.',
    },
    {
      id: 'ch14-sec2',
      title: '2. Core Arithmetic, Load/Store, Sign vs. Zero Extension & The x86-64 LEA Trick',
      summary:
        'Master the fundamental instructions that move data between registers and RAM, sign-extend bytes, and compute fast pointer math.',
      paragraphs: [
        'In **RISC-V**, arithmetic instructions always take **three operands** (`destination, source1, source2`):\n- `add rd, rs1, rs2` computes $R_d = R_{s1} + R_{s2}$.\n- `sub rd, rs1, rs2` computes $R_d = R_{s1} - R_{s2}$.\n- `addi rd, rs1, imm12` adds a sign-extended 12-bit immediate constant ($[-2048, +2047]$): $R_d = R_{s1} + \\text{sign\\_ext}(\\text{imm}_{12})$. Note that RISC-V has no `subi` instruction because subtracting a constant is simply `addi rd, rs1, -imm`!\nIn **x86-64 (Intel Syntax)**, standard instructions take **two operands** (`destination, source`), where the destination is overwritten: `add rax, rbx` computes $\\text{RAX} \\leftarrow \\text{RAX} + \\text{RBX}$, and `sub rax, rbx` computes $\\text{RAX} \\leftarrow \\text{RAX} - \\text{RBX}$.',
        'Wait—how do x86-64 compilers perform a non-destructive 3-operand addition (like `t1 = s1 + t0`) or multiply by $3, 5, \\text{or } 9$ in a single clock cycle without modifying `s1` or touching the ALU status flags? They use x86-64\'s secret weapon: **`lea` (Load Effective Address)**! Normally, `mov rax, [rbx + rcx*4 + 16]` calculates the memory address $\\text{RBX} + 4\\cdot\\text{RCX} + 16$ and *dereferences* RAM at that address. The `lea` instruction (`lea rax, [rbx + rcx*4 + 16]`) uses the fast address-generation hardware to compute the exact same formula $\\text{RBX} + 4\\cdot\\text{RCX} + 16$ and loads the **number itself** straight into `RAX` without ever accessing RAM! For example, `lea eax, [rdi + rdi*4]` computes $\\text{EDI} + 4\\cdot\\text{EDI} = 5 \\times \\text{EDI}$ in 1 cycle!',
        'When loading a single 8-bit byte from RAM into a 32-bit (or 64-bit) register, what fills the upper 24 bits `[31:8]`? That depends on whether your C++ variable is signed (`int8_t`) or unsigned (`uint8_t`):\n- **Sign-Extending Load (`lb rd, offset(rs1)` in RISC-V / `movsx eax, BYTE PTR [rbx]` in x86-64):** Inspects bit 7 (the sign bit of the loaded byte). If bit 7 is `1` (e.g., `0xF4` = $-12$ in 8-bit Two\'s Complement), hardware copies `1` into all upper bits `[31:8]`, producing `0xFFFFFFF4` (which is still $-12$ in 32-bit Two\'s Complement!).\n- **Zero-Extending Load (`lbu rd, offset(rs1)` in RISC-V / `movzx eax, BYTE PTR [rbx]` in x86-64):** Fills all upper bits `[31:8]` with `0`, producing `0x000000F4` ($+244$ unsigned). Using `lb` instead of `lbu` on an 8-bit RGB color channel (`244`) is a classic systems bug that turns bright pixels into negative numbers ($-12$)!',
      ],
      keyFormulas: [
        {
          label: 'Sign-Extension (lb / movsx) vs. Zero-Extension (lbu / movzx) from 8 to 32 Bits',
          latex: '\\begin{aligned} \\texttt{lb / movsx}(b_{7..0}) &= \\underbrace{b_7 b_7 \\dots b_7}_{24\\text{ copies of sign bit}} b_7 b_6 b_5 b_4 b_3 b_2 b_1 b_0 \\\\ \\texttt{lbu / movzx}(b_{7..0}) &= \\underbrace{00 \\dots 0}_{24\\text{ zeros}} b_7 b_6 b_5 b_4 b_3 b_2 b_1 b_0 \\end{aligned}',
          explanation:
            'Sign extension preserves Two\'s Complement signed value across wider registers; zero extension preserves unsigned magnitude.',
        },
        {
          label: 'x86-64 MOV Dereference vs. LEA Address Calculation',
          latex: '\\texttt{mov rax, [rbx + rcx*4 + 8]} \\implies \\text{RAX} \\leftarrow \\text{RAM}[\\text{RBX} + 4\\cdot\\text{RCX} + 8], \\qquad \\texttt{lea rax, [rbx + rcx*4 + 8]} \\implies \\text{RAX} \\leftarrow \\text{RBX} + 4\\cdot\\text{RCX} + 8',
          explanation:
            'MOV reads memory at the calculated address; LEA stores the calculated arithmetic expression directly into the destination register without touching RAM.',
        },
      ],
      realWorldCallout: {
        domain: 'C++ Compiler Optimization (GCC / Clang -O3)',
        headline: 'Why Compiler Explorer Shows LEA Instructions Inside Pure Integer Math Functions',
        body: 'If you compile `int calc(int x, int y) { return x + y * 4 + 12; }` in Compiler Explorer (`godbolt.org`) with `-O2`, Clang emits a single instruction: `lea eax, [rdi + 4*rsi + 12]; ret`. By hijacking the CPU\'s Agu (Address Generation Unit) via `lea`, the compiler collapses a shift/multiply and two additions into a single 1-cycle instruction!',
      },
    },
    {
      id: 'ch14-sec3',
      title: '3. Byte-Addressable Memory, Word Alignment, Endianness & Array Offsets',
      summary:
        'Memory is a flat array of bytes, not 32-bit integers. Every 32-bit int occupies 4 consecutive byte addresses stored least-significant-byte first.',
      paragraphs: [
        'In all modern architectures (RISC-V, x86-64, ARM64), RAM is **byte-addressable**: each individual 8-bit byte has its own unique address (`0x1000`, `0x1001`, `0x1002`, `0x1003`, ...). Therefore, a 32-bit (4-byte) integer (`int32_t` or `float`) spans **4 consecutive byte addresses**, and a 64-bit (8-byte) integer or pointer (`int64_t`, `double`, `void*`) spans **8 consecutive byte addresses**. Hardware requires or strongly prefers **Natural Word Alignment**: a 4-byte word should start at an address divisible by $4$ (whose last two binary bits are `00`, i.e., hex addresses ending in `0, 4, 8, C`), and an 8-byte word should start at an address divisible by $8$ (`0, 8`).',
        'When a 32-bit hexadecimal word like `0x12345678` (where `0x12` is the Most Significant Byte `MSB` and `0x78` is the Least Significant Byte `LSB`) is written to memory at base address `0x1000`, in what order are the 4 bytes placed at `0x1000`, `0x1001`, `0x1002`, and `0x1003`?\n- **Little-Endian (Used by x86-64, RISC-V, and ARM64):** *"Little end first"*—the **Least Significant Byte (`0x78`) is stored at the lowest memory address (`0x1000`)**, followed by `0x56` at `0x1001`, `0x34` at `0x1002`, and the Most Significant Byte (`0x12`) at the highest address `0x1003`.\n- **Big-Endian (Used by TCP/IP Network Packets):** *"Big end first"*—the Most Significant Byte (`0x12`) is stored at `0x1000`, and `0x78` is at `0x1003`.',
        'Because RAM is byte-addressed, how does assembly access element `A[i]` of a C++ array whose base address (`&A[0]`) is stored in register `s0` (or `RBX`)? You **must scale the index `i` by `sizeof(T)` in bytes**! For a 32-bit `int` array (`sizeof(int) = 4`), element `A[0]` is at `Base + 0`, `A[1]` is at `Base + 4`, `A[3]` is at `Base + 12`, and `A[8]` is at `Base + 32`. In RISC-V, we use **Base + Displacement Addressing**: `lw t0, 12(s0)` adds the byte offset `12` to base register `s0` and loads the 32-bit word at `s0 + 12` (`A[3]`). In x86-64, hardware provides **Scaled-Index Addressing** `[base + index*scale + disp]` (where `scale` $\\in \\{1, 2, 4, 8\\}$): `mov eax, [rbx + rcx*4]` automatically multiplies index `rcx` by $4$ bytes in hardware!',
      ],
      keyFormulas: [
        {
          label: 'C++ Array Effective Byte-Address Formula',
          latex: '\\text{Addr}(A[i]) = \\text{Base}(A) + i \\times \\text{sizeof}(T) \\quad (\\text{e.g., for } \\texttt{int32\\_t } A[8]: \\text{Offset} = 8 \\times 4 = 32\\text{ bytes})',
          explanation:
            'Forgetting to multiply array index i by sizeof(T) (4 for int/float, 8 for int64/double/pointer) is the #1 bug when writing handwritten assembly.',
        },
        {
          label: 'Little-Endian 32-Bit Word Layout at Base Address A',
          latex: '\\text{Word} = \\text{0x}\\underbrace{B_3}_{\\text{MSB}}\\underbrace{B_2}_{}\\underbrace{B_1}_{}\\underbrace{B_0}_{\\text{LSB}} \\implies \\text{RAM}[A+0] = B_0,\\; \\text{RAM}[A+1] = B_1,\\; \\text{RAM}[A+2] = B_2,\\; \\text{RAM}[A+3] = B_3',
          explanation:
            'In Little-Endian RAM (x86-64 & RISC-V), byte offset +0 always holds bits [7:0] (the Least Significant Byte).',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects / DaVinci Resolve Pixel Buffers & Stride Addressing',
        headline: 'Walking 8-Bit RGBA (4-Byte) vs. 32-Bit Float RGBA (16-Byte) Framebuffers in Assembly',
        body: 'In an 8-bit-per-channel RGBA video buffer, each pixel is 4 bytes (`R` at `+0`, `G` at `+1`, `B` at `+2`, `A` at `+3`). When loaded as a single 32-bit Little-Endian word into `EAX`, `R` sits in bits `[7:0]` (`AL`) and `A` sits in bits `[31:24]` (`0xAABBGGRR`)! In DaVinci Resolve\'s 32-bit float RGBA pipeline, each pixel is four 4-byte floats = **16 bytes per pixel**, so stepping from pixel `i` to pixel `i+1` increments the pointer by `addi s0, s0, 16` (`add rbx, 16`).',
      },
      interactivePrompt:
        'Switch to Tab 2 ("Little-Endian RAM & Base+Offset Array Lab") in the AssemblyWorkbenchLab above. Enter `8004FF12`, toggle between Little-Endian and Big-Endian, and click byte `0x1001` (`0xFF`) to compare `lb` (-1) vs. `lbu` (255).',
    },
    {
      id: 'ch14-sec4',
      title: '4. Machine Code Formats: How RISC-V Encodes R-Type, I-Type & S-Type in 32 Bits',
      summary:
        'See how the assembler packs registers, function codes, and signed immediate offsets into a 32-bit binary word.',
      paragraphs: [
        'How does an assembler turn text like `add t1, s1, t0` or `lw t0, 12(s0)` into a 32-bit binary integer? RISC-V organizes its 32-bit instructions into regular formats where register numbers **always stay in the exact same bit positions** across formats so the Register File multiplexers can start reading before the opcode is even fully decoded!\n- **`opcode` (`bits [6:0]`, 7 bits):** Identifies the instruction family (`0110011` = R-type register ALU, `0010011` = I-type immediate ALU, `0000011` = I-type Load, `0100011` = S-type Store).\n- **`rd` (`bits [11:7]`, 5 bits):** Destination register index (`0`–`31`).\n- **`funct3` (`bits [14:12]`, 3 bits):** Selects the specific operation within the family (e.g., `000` for `ADD`/`SUB`, `010` for 32-bit word `LW`/`SW`, `000` for `LB`, `100` for `LBU`).\n- **`rs1` (`bits [19:15]`, 5 bits):** First source register (or base-address register for loads/stores).',
        'The upper 12 bits (`bits [31:20]`) differ between **R-Type**, **I-Type**, and **S-Type**:\n1. **R-Type (`add`, `sub`, `and`, `or`, `xor`):** Uses bits `[24:20]` for the 5-bit second source register **`rs2`**, and bits `[31:25]` for a 7-bit function modifier **`funct7`** (`0000000` for `add`, `0100000` for `sub`—notice how bit 30 controls the ALU\'s `Sub` XOR-inverter wire from Chapter 11!).\n2. **I-Type (`addi`, `lw`, `lb`, `lbu`):** Uses all 12 upper bits `[31:20]` as a 12-bit Two\'s Complement signed immediate **`imm[11:0]`** ($[-2048, +2047]$).\n3. **S-Type (`sw`, `sb`):** Because a `store` instruction reads *two* registers (`rs1` for base address and `rs2` for data to store) and has *no* destination register `rd`, RISC-V keeps `rs1` at `[19:15]` and `rs2` at `[24:20]` and **splits the 12-bit offset into two pieces**: upper 7 bits `imm[11:5]` at `[31:25]` and lower 5 bits `imm[4:0]` at `[11:7]` (where `rd` normally sits)!',
      ],
      keyFormulas: [
        {
          label: 'RISC-V 32-Bit R-Type Instruction Format (Register-Register ALU)',
          latex: '\\underbrace{\\text{funct7}}_{[31:25]\\;(7\\text{b})} \\;|\\; \\underbrace{\\text{rs2}}_{[24:20]\\;(5\\text{b})} \\;|\\; \\underbrace{\\text{rs1}}_{[19:15]\\;(5\\text{b})} \\;|\\; \\underbrace{\\text{funct3}}_{[14:12]\\;(3\\text{b})} \\;|\\; \\underbrace{\\text{rd}}_{[11:7]\\;(5\\text{b})} \\;|\\; \\underbrace{\\text{opcode}}_{[6:0]\\;(7\\text{b})}',
          explanation:
            'Total = 7 + 5 + 5 + 3 + 5 + 7 = 32 bits. For ADD, funct7 = 0000000_2; for SUB, funct7 = 0100000_2.',
        },
        {
          label: 'RISC-V 32-Bit I-Type Instruction Format (Immediate ALU & Loads)',
          latex: '\\underbrace{\\text{imm}[11:0]}_{[31:20]\\;(12\\text{b})} \\;|\\; \\underbrace{\\text{rs1}}_{[19:15]\\;(5\\text{b})} \\;|\\; \\underbrace{\\text{funct3}}_{[14:12]\\;(3\\text{b})} \\;|\\; \\underbrace{\\text{rd}}_{[11:7]\\;(5\\text{b})} \\;|\\; \\underbrace{\\text{opcode}}_{[6:0]\\;(7\\text{b})}',
          explanation:
            'Notice that rs1, funct3, rd, and opcode occupy the exact same bit positions [19:0] as in R-type!',
        },
      ],
      realWorldCallout: {
        domain: 'Hardware Decoder Simplicity in RISC-V Silicon',
        headline: 'Why RISC-V Places the Immediate Sign Bit at Bit 31 in Every Format',
        body: 'In RISC-V, whether an instruction is I-type, S-type, B-type, U-type, or J-type, the sign bit of the immediate constant is ALWAYS wired to bit 31 (the MSB of the 32-bit instruction word). That means the sign-extension hardware inside the CPU Decode stage is just a fan-out wire connected directly to `IR[31]` with zero multiplexer delay!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch14-ex1',
      title: 'Translating C++ Arithmetic f = (g + h) - (i + j) into RISC-V & x86-64',
      sourceStyle: 'Patterson & Hennessy — Computer Organization and Design',
      problemStatement:
        'Compile the C++ statement `f = (g + h) - (i + j);` into both **RISC-V** and **x86-64 (Intel syntax)** assembly.\n- In RISC-V, assume `f, g, h, i, j` reside in saved registers `s0, s1, s2, s3, s4`, and use temporaries `t0, t1`.\n- In x86-64, assume `g, h, i, j` are in `ECX, EDX, ESI, EDI` and store the final result `f` in `EAX`.',
      givenData: [
        'RISC-V Mapping: f=s0, g=s1, h=s2, i=s3, j=s4 (Temporaries: t0, t1)',
        'x86-64 Mapping: f=eax, g=ecx, h=edx, i=esi, j=edi',
      ],
      steps: [
        {
          stepTitle: '1. RISC-V 3-Operand Translation',
          explanation:
            'Compute t0 = g + h, then t1 = i + j, and finally s0 = t0 - t1 without overwriting any input registers.',
          latex: '\\begin{aligned} &\\texttt{add t0, s1, s2} &&\\text{; } t_0 = g + h \\\\ &\\texttt{add t1, s3, s4} &&\\text{; } t_1 = i + j \\\\ &\\texttt{sub s0, t0, t1} &&\\text{; } f = t_0 - t_1 \\end{aligned}',
        },
        {
          stepTitle: '2. x86-64 Translation Using LEA / 2-Operand Arithmetic',
          explanation:
            'In x86-64, we can compute eax = g + h in 1 instruction using `lea eax, [rcx + rdx]` (or `mov eax, ecx; add eax, edx`), compute `r8d = i + j` via `lea r8d, [rsi + rdi]`, and subtract `sub eax, r8d`.',
          latex: '\\begin{aligned} &\\texttt{lea eax, [rcx + rdx]} &&\\text{; EAX} = g + h \\\\ &\\texttt{lea r8d, [rsi + rdi]} &&\\text{; R8D} = i + j \\\\ &\\texttt{sub eax, r8d} &&\\text{; EAX} = (g + h) - (i + j) \\end{aligned}',
        },
      ],
      finalAnswer: 'RISC-V: add t0, s1, s2; add t1, s3, s4; sub s0, t0, t1. x86-64: lea eax, [rcx+rdx]; lea r8d, [rsi+rdi]; sub eax, r8d.',
      takeaway:
        'RISC-V uses 3-operand register instructions naturally, while x86-64 uses `lea` to achieve non-destructive 3-operand additions in a single cycle.',
    },
    {
      id: 'ch14-ex2',
      title: 'C++ 32-Bit Int Array Indexing: Translating A[8] = h + A[3]',
      sourceStyle: 'UC Berkeley CS61C / Patterson & Hennessy',
      problemStatement:
        'Assume `A` is an array of 32-bit integers (`int32_t A[]`, so `sizeof(int32_t) = 4` bytes). Its base address `&A[0]` is stored in `s0` (RISC-V) / `RBX` (x86-64), and variable `h` is stored in `s1` (RISC-V) / `ECX` (x86-64). Translate `A[8] = h + A[3];` into both RISC-V and x86-64 assembly with exact byte offsets.',
      givenData: [
        'Base address of A = s0 (RISC-V) / RBX (x86-64)',
        'Variable h = s1 (RISC-V) / ECX (x86-64)',
        'Element size = 4 bytes (32-bit int)',
      ],
      steps: [
        {
          stepTitle: '1. Calculate Exact Byte Offsets for A[3] and A[8]',
          explanation:
            'Multiply each array index by sizeof(int32_t) = 4 bytes.',
          latex: '\\text{Offset}(A[3]) = 3 \\times 4 = 12\\text{ bytes}, \\qquad \\text{Offset}(A[8]) = 8 \\times 4 = 32\\text{ bytes}',
        },
        {
          stepTitle: '2. Write the RISC-V Load-Store Sequence',
          explanation:
            'Because RISC-V is a Load-Store architecture, we must first load A[3] from offset 12(s0) into temporary t0, add s1 + t0, and store the sum to offset 32(s0).',
          latex: '\\begin{aligned} &\\texttt{lw  t0, 12(s0)} &&\\text{; } t_0 = A[3] \\\\ &\\texttt{add t0, s1, t0} &&\\text{; } t_0 = h + A[3] \\\\ &\\texttt{sw  t0, 32(s0)} &&\\text{; } A[8] = t_0 \\end{aligned}',
        },
        {
          stepTitle: '3. Write the Equivalent x86-64 Sequence',
          explanation:
            'Load A[3] from [rbx + 12] into EAX, add ECX, and store EAX to [rbx + 32].',
          latex: '\\begin{aligned} &\\texttt{mov eax, DWORD PTR [rbx + 12]} \\\\ &\\texttt{add eax, ecx} \\\\ &\\texttt{mov DWORD PTR [rbx + 32], eax} \\end{aligned}',
        },
      ],
      finalAnswer: 'Byte offsets are +12 and +32. RISC-V: lw t0, 12(s0); add t0, s1, t0; sw t0, 32(s0).',
      takeaway:
        'Never write `lw t0, 3(s0)` for `A[3]` on a 32-bit int array—offset `+3` is misaligned and points 3/4 of the way inside `A[0]`!',
    },
    {
      id: 'ch14-ex3',
      title: 'Little-Endian RAM Storage & Signed (lb) vs. Unsigned (lbu) Byte Loads',
      sourceStyle: 'MIT 6.004 / CS61C Memory & Endianness Exam Problem',
      problemStatement:
        'A RISC-V processor executes `sw t0, 0(s0)` where `s0 = 0x1000` and `t0 = 0x8004FF12`.\n1. List the exact 1-byte hex values stored at addresses `0x1000`, `0x1001`, `0x1002`, and `0x1003` in Little-Endian order.\n2. Next, the CPU executes `lb t1, 2(s0)` and `lbu t2, 2(s0)`. What are the exact 32-bit hexadecimal and signed decimal values of `t1` and `t2`?',
      givenData: [
        '32-bit word written at 0x1000: 0x8004FF12',
        'Little-Endian rule: Least Significant Byte goes to lowest byte address',
      ],
      steps: [
        {
          stepTitle: '1. Map the 4 Bytes of 0x8004FF12 into Little-Endian RAM',
          explanation:
            'Break 0x8004FF12 into bytes from LSB to MSB: LSB = 0x12, next = 0xFF, next = 0x04, MSB = 0x80. Place them at 0x1000..0x1003.',
          latex: '\\text{RAM}[\\text{0x1000}] = \\text{0x12},\\quad \\text{RAM}[\\text{0x1001}] = \\text{0xFF},\\quad \\text{RAM}[\\text{0x1002}] = \\text{0x04},\\quad \\text{RAM}[\\text{0x1003}] = \\text{0x80}',
        },
        {
          stepTitle: '2. Evaluate lb vs. lbu at Offset +1 (0x1001 = 0xFF) and Offset +2 (0x1002 = 0x04)',
          explanation:
            'At offset +2 (`0x1002`), the byte is `0x04` (`00000100_2`, sign bit = 0), so both `lb` and `lbu` yield `0x00000004` (+4). What if we inspect offset +1 (`0x1001 = 0xFF`) or offset +3 (`0x1003 = 0x80`)? At offset +1 (`0xFF`, sign bit = 1): `lb` sign-extends to `0xFFFFFFFF` (-1), while `lbu` zero-extends to `0x000000FF` (+255). At offset +3 (`0x80`, sign bit = 1): `lb` yields `0xFFFFFF80` (-128), while `lbu` yields `0x00000080` (+128).',
          latex: '\\begin{aligned} \\text{At } 2(s_0)=\\text{0x04}: &\\quad t_1 = \\text{0x00000004},\\; t_2 = \\text{0x00000004} \\\\ \\text{At } 1(s_0)=\\text{0xFF}: &\\quad \\texttt{lb} \\to \\text{0xFFFFFFFF } (-1),\\; \\texttt{lbu} \\to \\text{0x000000FF } (+255) \\end{aligned}',
        },
      ],
      finalAnswer: 'Bytes at 0x1000..0x1003: [0x12, 0xFF, 0x04, 0x80]. At 2(s0): t1 = t2 = 0x00000004; at 1(s0): lb = 0xFFFFFFFF (-1), lbu = 0x000000FF (255).',
      takeaway:
        'Sign extension (`lb`) vs. zero extension (`lbu`) only differs when bit 7 of the loaded byte is 1 (i.e., hex bytes `0x80` through `0xFF`).',
    },
    {
      id: 'ch14-ex4',
      title: 'Hand-Encoding a 32-Bit RISC-V I-Type Instruction: addi t0, s1, -4',
      sourceStyle: 'UC Berkeley CS61C Machine Encoding Problem',
      problemStatement:
        'Encode the RISC-V instruction `addi t0, s1, -4` into its exact 32-bit binary and 8-digit hexadecimal machine word, given:\n- I-type format: `imm[11:0] | rs1[4:0] | funct3[2:0] | rd[4:0] | opcode[6:0]`\n- `opcode` for `addi` = `0010011_2`, `funct3` for `addi` = `000_2`\n- Register numbers: `t0 = x5` (`00101_2`), `s1 = x9` (`01001_2`)',
      givenData: [
        'Instruction: addi t0, s1, -4 (I-type)',
        'rd = t0 = x5 (00101_2), rs1 = s1 = x9 (01001_2)',
        'funct3 = 000_2, opcode = 0010011_2',
      ],
      steps: [
        {
          stepTitle: '1. Encode the 12-Bit Signed Immediate imm[11:0] = -4',
          explanation:
            'In 12-bit Two\'s Complement, +4 is 0000_0000_0100_2. Inverting bits gives 1111_1111_1011_2, and adding 1 gives 1111_1111_1100_2 (0xFFC).',
          latex: '\\text{imm}_{12}(-4) = 1111\\,1111\\,1100_2 = \\text{0xFFC}',
        },
        {
          stepTitle: '2. Concatenate All 5 I-Type Bit Fields into 32 Bits',
          explanation:
            'Place imm[11:0] (12 bits), rs1=9 (5 bits), funct3=0 (3 bits), rd=5 (5 bits), and opcode=0010011 (7 bits) side by side.',
          latex: '\\underbrace{111111111100}_{\\text{imm } (-4)} \\; \\underbrace{01001}_{\\text{rs1 } (x_9)} \\; \\underbrace{000}_{\\text{funct3}} \\; \\underbrace{00101}_{\\text{rd } (x_5)} \\; \\underbrace{0010011}_{\\text{opcode}}',
        },
        {
          stepTitle: '3. Regroup into 8 Hexadecimal Nibbles (4 Bits Each)',
          explanation:
            'Group the 32 bits by 4 from MSB to LSB: 1111 (F), 1111 (F), 1100 (C), 0100 (4), 1000 (8), 0101 (2), 1001 (9), 0011 (3). Wait—let us verify bits [11:0]: rd = 00101 and opcode = 0010011 -> 12 bits are 0010_1001_0011_2 = 0x293!',
          latex: '1111\\,1111\\,1100\\,0100\\,1000\\,0010\\,1001\\,0011_2 = \\text{0xFFC48293}',
        },
      ],
      finalAnswer: '0xFFC48293',
      takeaway:
        'Every 32-bit RISC-V instruction can be assembled or disassembled by hand in seconds by slicing bits [31:20], [19:15], [14:12], [11:7], and [6:0].',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'Array Stride Loop & Pixel Channel Gain Routine (C++20)',
      filename: 'array_pixel_gain.cpp',
      code: `#include <iostream>
#include <cstdint>
#include <array>

// This exact C++20 routine is shown compiled into RISC-V & x86-64 Assembly in the Assembly Tab!
int32_t sum_and_scale_array(int32_t* A, int32_t h, const uint8_t* rgba_pixel) {
    // 1. Array base + scaled byte offset: A[8] = h + A[3] (offsets +12 and +32 bytes)
    int32_t val3 = A[3];
    int32_t sum  = h + val3;
    A[8] = sum;

    // 2. Zero-extended unsigned byte load (lbu / movzx) for 8-bit red channel [0..255]
    int32_t red_u8 = static_cast<int32_t>(rgba_pixel[0]);

    // 3. Fast multiply-by-5 + accumulate (x86-64 compilers emit a 1-cycle LEA instruction!)
    return sum + red_u8 * 5;
}

int main() {
    std::array<int32_t, 10> A{0, 10, 20, 40, 50, 60, 70, 80, 0, 90};
    uint8_t pixel[4] = {244, 128, 64, 255}; // R=244 (0xF4), G=128, B=64, A=255

    int32_t out = sum_and_scale_array(A.data(), 25, pixel);
    std::cout << "A[8] stored = " << A[8] << " (Expected 65)\\n";
    std::cout << "Return value (65 + 244*5) = " << out << " (Expected 1285)\\n";
    return 0;
}`,
      compilerNotes:
        'Click the "x86-64 Assembly" tab on the right to inspect the exact side-by-side RISC-V (RV32I) and x86-64 (Intel syntax) assembly generated from `sum_and_scale_array`!',
      annotations: [
        {
          lines: '8-10',
          title: '32-Bit Array Indexing (A[3] and A[8])',
          explanation:
            'Because `int32_t` is 4 bytes wide, `A[3]` compiles to byte offset `+12` (`12(a0)` / `[rdi + 12]`) and `A[8]` compiles to byte offset `+32`.',
        },
        {
          lines: '13-16',
          title: 'Zero-Extension (lbu / movzx) & Multiply-by-5 (LEA)',
          explanation:
            'Because `rgba_pixel[0]` is `uint8_t` (`0xF4 = 244`), the compiler emits an unsigned zero-extending byte load (`lbu` / `movzx`) followed by `lea` for `* 5`.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'Side-by-Side RISC-V (RV32I) & x86-64 (Intel Syntax) Disassembly',
      filename: 'sum_and_scale_dual_isa.s',
      code: `; ============================================================================
; PART A: RISC-V (RV32I / RV64I) LOAD-STORE ASSEMBLY
; Arguments: a0 = int32_t* A, a1 = int32_t h, a2 = const uint8_t* rgba_pixel
; Return:    a0 = sum + red_u8 * 5
; ============================================================================
sum_and_scale_riscv:
    lw   t0, 12(a0)        ; Load A[3] from byte offset 3 * 4 = +12 into t0
    add  t1, a1, t0        ; t1 = h + A[3] (strict register-to-register ALU)
    sw   t1, 32(a0)        ; Store t1 into A[8] at byte offset 8 * 4 = +32

    lbu  t2, 0(a2)         ; Zero-extending byte load of rgba_pixel[0] (0xF4 -> +244)
    slli t3, t2, 2         ; t3 = red_u8 << 2 = red_u8 * 4
    add  t2, t3, t2        ; t2 = (red_u8 * 4) + red_u8 = red_u8 * 5
    add  a0, t1, t2        ; Return value a0 = sum + red_u8 * 5
    ret                    ; jalr x0, ra, 0

; ============================================================================
; PART B: x86-64 (INTEL SYNTAX — SYSTEM V ABI)
; Arguments: RDI = int32_t* A, ESI = int32_t h, RDX = const uint8_t* rgba_pixel
; Return:    EAX = sum + red_u8 * 5
; ============================================================================
sum_and_scale_x86_64:
    mov   eax, DWORD PTR [rdi + 12]   ; Load 32-bit A[3] from RDI + 12
    add   eax, esi                    ; EAX = A[3] + h (65)
    mov   DWORD PTR [rdi + 32], eax   ; Store 32-bit EAX into A[8] at RDI + 32

    movzx ecx, BYTE PTR [rdx]         ; Zero-extend 8-bit pixel[0] into 32-bit ECX (244)
    lea   ecx, [rcx + rcx*4]          ; 1-cycle LEA trick: ECX = RCX + 4*RCX = 5 * red_u8!
    add   eax, ecx                    ; EAX = sum + 5 * red_u8 (1285)
    ret`,
      compilerNotes:
        'Assemble with `riscv64-unknown-elf-as` or `nasm / clang -masm=intel`. Compare lines 12-13 (RISC-V `slli` + `add`) against line 28 (x86-64 `lea ecx, [rcx + rcx*4]`).',
      annotations: [
        {
          lines: '7-9',
          title: 'RISC-V Load-Store Separation (`lw`, `add`, `sw`)',
          explanation:
            'Every memory interaction goes through `lw` or `sw` with explicit byte offsets `12(a0)` and `32(a0)`.',
        },
        {
          lines: '27-29',
          title: 'x86-64 `movzx` and 1-Cycle `lea` Multiply-by-5',
          explanation:
            '`movzx` zero-extends the 8-bit pixel channel, and `lea ecx, [rcx + rcx*4]` multiplies by 5 using the scaled-index address generator in 1 clock cycle.',
        },
      ],
    },
    {
      language: 'python',
      label: 'RISC-V Binary Instruction Encoder & Little-Endian RAM Tracer (Python 3)',
      filename: 'riscv_encoder_endian_lab.py',
      code: `import struct

def encode_r_type(funct7: int, rs2: int, rs1: int, funct3: int, rd: int, opcode: int = 0b0110011) -> int:
    """Packs a 32-bit RISC-V R-Type instruction word."""
    return ((funct7 & 0x7F) << 25) | ((rs2 & 0x1F) << 20) | ((rs1 & 0x1F) << 15) | \\
           ((funct3 & 0x7)  << 12) | ((rd  & 0x1F) << 7)  | (opcode & 0x7F)

def encode_i_type(imm12: int, rs1: int, funct3: int, rd: int, opcode: int = 0b0010011) -> int:
    """Packs a 32-bit RISC-V I-Type instruction word (handles negative Two's Complement imm12)."""
    imm_u12 = imm12 & 0xFFF
    return (imm_u12 << 20) | ((rs1 & 0x1F) << 15) | ((funct3 & 0x7) << 12) | \\
           ((rd & 0x1F) << 7) | (opcode & 0x7F)

def inspect_little_endian_word(word_u32: int):
    # Pack 32-bit unsigned word into 4 Little-Endian bytes ('<I')
    le_bytes = struct.pack("<I", word_u32)
    print(f"Word 0x{word_u32:08X} in Little-Endian RAM [0x1000..0x1003]:",
          [f"0x{b:02X}" for b in le_bytes])
    for offset, b in enumerate(le_bytes):
        lb_signed = b - 256 if (b & 0x80) else b
        lb_hex32  = (0xFFFFFF00 | b) if (b & 0x80) else b
        print(f"  Offset +{offset} (0x{b:02X}): lb -> 0x{lb_hex32:08X} ({lb_signed:4d}) | lbu -> 0x{b:08X} ({b:3d})")

if __name__ == "__main__":
    # Encode 'addi t0 (x5), s1 (x9), -4'
    word_addi = encode_i_type(imm12=-4, rs1=9, funct3=0b000, rd=5, opcode=0b0010011)
    print(f"Encoded 'addi t0, s1, -4' = 0x{word_addi:08X} (Expected 0xFFC48293)")

    # Encode 'lw t0 (x5), 12(s0/x8)'
    word_lw = encode_i_type(imm12=12, rs1=8, funct3=0b010, rd=5, opcode=0b0000011)
    print(f"Encoded 'lw t0, 12(s0)'   = 0x{word_lw:08X} (Expected 0x00C42283)")

    inspect_little_endian_word(0x8004FF12)`,
      compilerNotes:
        'Run with `python3 riscv_encoder_endian_lab.py`. Uses `struct.pack("<I", word_u32)` to verify hardware Little-Endian byte ordering.',
      annotations: [
        {
          lines: '8-12',
          title: 'Two\'s Complement 12-Bit Immediate Masking (`imm12 & 0xFFF`)',
          explanation:
            'Masking a negative integer like `-4` with `0xFFF` produces its exact 12-bit Two\'s Complement representation (`0xFFC`) for bits `[31:20]`.',
        },
        {
          lines: '19-22',
          title: 'Sign-Extension (`lb`) vs. Zero-Extension (`lbu`) Emulation',
          explanation:
            'Checks bit 7 (`b & 0x80`): if set, `lb` ORs `0xFFFFFF00` into the upper 24 bits while `lbu` leaves them zero.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch14-q1',
      number: 1,
      title: 'Byte Offset Calculation for 32-Bit Int Array Indexing',
      category: 'Base + Offset Addressing',
      prompt:
        'In RISC-V or x86-64 assembly, register `s0` holds the base address of a 32-bit integer array (`int32_t A[]`, where each element is `4 bytes`). To load element `A[7]` into register `t0` using `lw t0, offset(s0)`, what decimal integer must be used for `offset`?',
      placeholder: 'Enter an integer in bytes',
      expectedKeywords: ['28'],
      acceptedAnswers: ['28', '28 bytes', '+28', '28(s0)'],
      hint1: {
        title: 'Scale Array Index by sizeof(int32_t)',
        nudge:
          'Each 32-bit int occupies 4 consecutive byte addresses. Test Index i = 7 and Element Size = 4B in Tab 2 of the AssemblyWorkbenchLab.',
        labActionLabel: 'Slide Index i = 7 with 4B (int32) in Tab 2',
      },
      hint2: {
        title: 'Multiply Index by 4',
        skeleton: 'Offset = i * sizeof(int32_t) = 7 * 4.',
        latex: '\\text{Offset}(A[7]) = 7 \\times 4\\text{ bytes} = 28\\text{ bytes}',
      },
      fullSolution: {
        explanation:
          'Because RAM is byte-addressed and each 32-bit int occupies 4 bytes, element A[7] starts at byte offset 7 * 4 = 28 bytes from the base pointer (`lw t0, 28(s0)`).',
        latex: '7 \\times 4 = 28',
        finalValue: '28',
      },
    },
    {
      id: 'ch14-q2',
      number: 2,
      title: 'Little-Endian Byte Order in RAM',
      category: 'Endianness & Memory Layout',
      prompt:
        'A 32-bit Little-Endian processor (x86-64 or RISC-V) stores the 32-bit hexadecimal word `0xDEADBEEF` at memory address `0x1000` (spanning `0x1000`, `0x1001`, `0x1002`, `0x1003`). What single 1-byte hexadecimal value is stored at the lowest address `0x1000`?',
      placeholder: 'e.g., 0xEF',
      expectedKeywords: ['ef'],
      acceptedAnswers: ['0xef', 'ef'],
      hint1: {
        title: 'Which Byte Goes First in Little-Endian?',
        nudge:
          'In Little-Endian ("little end first"), the Least Significant Byte (bits [7:0]) is placed at the lowest memory address (0x1000). Click the preset `0xDEADBEEF` in Tab 2 of the lab!',
        labActionLabel: 'Click preset 0xDEADBEEF in Tab 2 (Little-Endian mode)',
      },
      hint2: {
        title: 'Extract the Least Significant Byte of 0xDEADBEEF',
        skeleton: 'The 4 bytes from MSB to LSB are 0xDE, 0xAD, 0xBE, 0xEF. Thus LSB = 0xEF goes to 0x1000.',
        latex: '\\text{RAM}[\\text{0x1000}] = \\text{LSB}(\\text{0xDEADBEEF}) = \\text{0xEF}',
      },
      fullSolution: {
        explanation:
          'In Little-Endian memory ordering, the Least Significant Byte (0xEF) is stored at the lowest byte address (0x1000), followed by 0xBE at 0x1001, 0xAD at 0x1002, and 0xDE at 0x1003.',
        latex: '\\text{RAM}[\\text{0x1000}] = \\text{0xEF}',
        finalValue: '0xEF',
      },
    },
    {
      id: 'ch14-q3',
      number: 3,
      title: 'Signed Load Byte (lb) vs. Unsigned Load Byte (lbu)',
      category: 'Sign & Zero Extension',
      prompt:
        'Memory address `0x1000` contains the byte `0xFF` (`11111111_2`). A 32-bit RISC-V CPU executes `lb t0, 0(s0)` (Signed Load Byte) and `lbu t1, 0(s0)` (Unsigned Load Byte), where `s0 = 0x1000`. What are the signed decimal values stored in `t0` and `t1` afterward? (Format: `-1, 255`)',
      placeholder: 'e.g., -1, 255',
      expectedKeywords: ['-1', '255'],
      acceptedAnswers: ['-1, 255', '-1,255', 't0=-1, t1=255', '-1 and 255'],
      hint1: {
        title: 'Check Bit 7 (Sign Bit) of 0xFF',
        nudge:
          'Bit 7 of 0xFF is 1. `lb` sign-extends bit 7 across bits [31:8] (`0xFFFFFFFF`), whereas `lbu` zero-extends bits [31:8] (`0x000000FF`).',
      },
      hint2: {
        title: 'Convert 0xFFFFFFFF and 0x000000FF to Signed Decimal',
        skeleton: 'In 32-bit Two\'s Complement, 0xFFFFFFFF is -1, and 0x000000FF is +255.',
        latex: '\\texttt{lb} \\to \\text{0xFFFFFFFF} = -1, \\qquad \\texttt{lbu} \\to \\text{0x000000FF} = 255',
      },
      fullSolution: {
        explanation:
          'Because the MSB of 0xFF is 1, `lb` sign-extends the byte to 32-bit 0xFFFFFFFF (-1), whereas `lbu` zero-extends it to 0x000000FF (+255).',
        latex: 't_0 = -1, \\quad t_1 = 255',
        finalValue: '-1, 255',
      },
    },
    {
      id: 'ch14-q4',
      number: 4,
      title: 'RISC-V Hardwired Zero Register (x0)',
      category: 'Register Architecture',
      prompt:
        'In RISC-V, suppose register `t0` holds `42` and register `t1` holds `58`. The CPU executes `add x0, t0, t1` followed by `addi t2, x0, 15`. What decimal value is stored in `t2` afterward?',
      placeholder: 'Enter a decimal integer',
      expectedKeywords: ['15'],
      acceptedAnswers: ['15', 't2=15'],
      hint1: {
        title: 'Can Any Instruction Overwrite Register x0?',
        nudge:
          'In RISC-V silicon, register x0 is hardwired to 0V (Ground). Writes to x0 are always ignored.',
      },
      hint2: {
        title: 'Evaluate addi t2, x0, 15',
        skeleton: 'After `add x0, t0, t1`, x0 is still 0! Therefore `addi t2, x0, 15` computes 0 + 15 = 15.',
        latex: 'x_0 \\equiv 0 \\implies t_2 = x_0 + 15 = 0 + 15 = 15',
      },
      fullSolution: {
        explanation:
          'In RISC-V, register x0 (zero) is permanently hardwired to 0; writing 42 + 58 = 100 to x0 is discarded by hardware. Therefore, `addi t2, x0, 15` computes 0 + 15 = 15.',
        latex: 't_2 = 0 + 15 = 15',
        finalValue: '15',
      },
    },
    {
      id: 'ch14-q5',
      number: 5,
      title: 'x86-64 LEA (Load Effective Address) Fast Arithmetic',
      category: 'x86-64 Instructions',
      prompt:
        'In x86-64 assembly, register `RBX` holds the integer `10` and register `RCX` holds `6`. The CPU executes `lea rax, [rbx + rcx*4 + 8]`. (Note: this is `lea`, NOT `mov`!). What decimal value is stored in `RAX` afterward?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['42'],
      acceptedAnswers: ['42', 'rax=42'],
      hint1: {
        title: 'Does LEA Dereference Memory or Compute the Address Formula?',
        nudge:
          'Unlike `mov`, `lea` never reads RAM—it simply evaluates the arithmetic expression inside `[...]` and writes that number into the destination register.',
      },
      hint2: {
        title: 'Evaluate RBX + 4*RCX + 8',
        skeleton: 'Substitute RBX = 10 and RCX = 6 into 10 + 6*4 + 8.',
        latex: '\\text{RAX} = 10 + (6 \\times 4) + 8 = 10 + 24 + 8 = 42',
      },
      fullSolution: {
        explanation:
          'The `lea` (Load Effective Address) instruction calculates the effective address expression RBX + 4*RCX + 8 = 10 + 24 + 8 = 42 and stores 42 directly into RAX without accessing memory.',
        latex: '10 + 4(6) + 8 = 42',
        finalValue: '42',
      },
    },
    {
      id: 'ch14-q6',
      number: 6,
      title: '64-Bit Pointer / Double Array Stride Offset',
      category: 'Memory Addressing',
      prompt:
        'On a 64-bit system, an array `double D[]` contains 64-bit IEEE-754 double-precision floats (`sizeof(double) = 8 bytes`). If the base address `&D[0]` is `0x2000`, what is the hexadecimal byte address of element `D[5]`?',
      placeholder: 'e.g., 0x2028',
      expectedKeywords: ['2028'],
      acceptedAnswers: ['0x2028', '2028'],
      hint1: {
        title: 'Compute the Byte Offset in Decimal Then Convert to Hex',
        nudge:
          'Each `double` is 8 bytes. For index i = 5, the byte offset is 5 * 8 = 40 bytes. What is 40 in hexadecimal?',
      },
      hint2: {
        title: 'Convert 40 Decimal to Hex and Add to 0x2000',
        skeleton: '40 = 2 * 16 + 8 = 0x28. Add 0x28 to 0x2000.',
        latex: '\\text{Addr}(D[5]) = \\text{0x2000} + (5 \\times 8) = \\text{0x2000} + 40_{10} = \\text{0x2000} + \\text{0x28} = \\text{0x2028}',
      },
      fullSolution: {
        explanation:
          'Each 64-bit double occupies 8 bytes, so D[5] is located at byte offset 5 * 8 = 40 decimal = 0x28 hexadecimal. Adding 0x28 to base address 0x2000 gives 0x2028.',
        latex: '\\text{0x2000} + \\text{0x28} = \\text{0x2028}',
        finalValue: '0x2028',
      },
    },
  ],
  miniProject: {
    title: 'RISC-V Subset Interpreter & Little-Endian RAM Tracer',
    tagline:
      'Build an assembly interpreter that executes addi, add, sub, lw, sw, lb, and lbu over 32 registers (x0 == 0) and a 256-byte Little-Endian RAM buffer with word-alignment verification.',
    overview:
      'In this mini-project, you will build a RISC-V (RV32I) subset interpreter and Little-Endian memory subsystem in C++20 or Python. Your interpreter will enforce `x0 == 0`, store 32-bit words as 4 individual Little-Endian bytes in a 256-byte RAM array, raise a diagnostic warning on misaligned `lw`/`sw` addresses (`addr % 4 != 0`), and verify sign-extended (`lb`) vs. zero-extended (`lbu`) byte loads.',
    specifications: [
      'Maintain 32 32-bit registers (`x0`–`x31`) with a central `write_reg(rd, val)` helper that silently ignores writes when `rd == 0`.',
      'Maintain a 256-byte `ram` array (`uint8_t ram[256]`) implementing Little-Endian `store_word(addr, val)` (`ram[addr+k] = (val >> (8*k)) & 0xFF`) and `load_word(addr)`.',
      'Detect misaligned word accesses (`if (addr % 4 != 0)`) and implement both `load_byte_signed(addr)` (`lb`) and `load_byte_unsigned(addr)` (`lbu`).',
      'Execute the test program and verify all 4 test cases below.',
    ],
    cppStarterCode: `#include <iostream>
#include <iomanip>
#include <array>
#include <cstdint>
#include <stdexcept>

class RiscVInterpreter {
    std::array<int32_t, 32> x{};
    std::array<uint8_t, 256> ram{};

public:
    void write_reg(size_t rd, int32_t val) {
        if (rd != 0 && rd < 32) x[rd] = val;
        x[0] = 0; // Hardwired zero
    }
    int32_t read_reg(size_t rs) const { return (rs < 32) ? x[rs] : 0; }

    void sw(size_t rs2, int32_t offset, size_t rs1) {
        uint32_t addr = static_cast<uint32_t>(x[rs1] + offset);
        if (addr % 4 != 0) throw std::runtime_error("Misaligned SW address!");
        uint32_t uval = static_cast<uint32_t>(x[rs2]);
        ram[addr + 0] = uval & 0xFF;         // LSB at lowest address
        ram[addr + 1] = (uval >> 8) & 0xFF;
        ram[addr + 2] = (uval >> 16) & 0xFF;
        ram[addr + 3] = (uval >> 24) & 0xFF; // MSB at highest address
    }

    void lw(size_t rd, int32_t offset, size_t rs1) {
        uint32_t addr = static_cast<uint32_t>(x[rs1] + offset);
        if (addr % 4 != 0) throw std::runtime_error("Misaligned LW address!");
        uint32_t uval = uint32_t(ram[addr]) | (uint32_t(ram[addr+1]) << 8) |
                        (uint32_t(ram[addr+2]) << 16) | (uint32_t(ram[addr+3]) << 24);
        write_reg(rd, static_cast<int32_t>(uval));
    }

    void lb(size_t rd, int32_t offset, size_t rs1) {
        uint8_t b = ram[static_cast<uint32_t>(x[rs1] + offset) & 0xFF];
        int32_t signed_val = (b & 0x80) ? static_cast<int32_t>(0xFFFFFF00u | b) : b;
        write_reg(rd, signed_val);
    }

    void lbu(size_t rd, int32_t offset, size_t rs1) {
        uint8_t b = ram[static_cast<uint32_t>(x[rs1] + offset) & 0xFF];
        write_reg(rd, static_cast<int32_t>(b));
    }
};

int main() {
    RiscVInterpreter rv;
    rv.write_reg(8, 0x20);             // s0 (x8) = base address 0x20
    rv.write_reg(5, 0x8004FF12);       // t0 (x5) = 0x8004FF12
    rv.sw(5, 0, 8);                    // sw t0, 0(s0)
    rv.lb(6, 1, 8);                    // lb t1 (x6), 1(s0)  -> byte 0xFF (-1)
    rv.lbu(7, 1, 8);                   // lbu t2 (x7), 1(s0) -> byte 0xFF (+255)
    std::cout << "t1 (lb) = " << rv.read_reg(6) << ", t2 (lbu) = " << rv.read_reg(7) << "\\n";
    return 0;
}`,
    pythonStarterCode: `class RiscVInterpreter:
    def __init__(self):
        self.x = [0] * 32
        self.ram = bytearray(256)

    def write_reg(self, rd: int, val: int):
        if 0 < rd < 32:
            # Store as signed 32-bit integer
            u32 = val & 0xFFFFFFFF
            self.x[rd] = u32 - 0x100000000 if (u32 & 0x80000000) else u32
        self.x[0] = 0

    def sw(self, rs2: int, offset: int, rs1: int):
        addr = (self.x[rs1] + offset) & 0xFF
        if addr % 4 != 0:
            raise ValueError(f"Misaligned SW at 0x{addr:02X}")
        u32 = self.x[rs2] & 0xFFFFFFFF
        self.ram[addr + 0] = u32 & 0xFF
        self.ram[addr + 1] = (u32 >> 8) & 0xFF
        self.ram[addr + 2] = (u32 >> 16) & 0xFF
        self.ram[addr + 3] = (u32 >> 24) & 0xFF

    def lw(self, rd: int, offset: int, rs1: int):
        addr = (self.x[rs1] + offset) & 0xFF
        if addr % 4 != 0:
            raise ValueError(f"Misaligned LW at 0x{addr:02X}")
        u32 = (self.ram[addr] | (self.ram[addr+1] << 8) |
               (self.ram[addr+2] << 16) | (self.ram[addr+3] << 24))
        self.write_reg(rd, u32)

    def lb(self, rd: int, offset: int, rs1: int):
        b = self.ram[(self.x[rs1] + offset) & 0xFF]
        self.write_reg(rd, (0xFFFFFF00 | b) if (b & 0x80) else b)

    def lbu(self, rd: int, offset: int, rs1: int):
        b = self.ram[(self.x[rs1] + offset) & 0xFF]
        self.write_reg(rd, b)

rv = RiscVInterpreter()
rv.write_reg(8, 0x20)        # s0 = 0x20
rv.write_reg(5, 0x8004FF12)  # t0 = 0x8004FF12
rv.sw(5, 0, 8)
rv.lb(6, 1, 8)
rv.lbu(7, 1, 8)
print(f"RAM[0x20..0x23] = {[hex(b) for b in rv.ram[0x20:0x24]]}")
print(f"lb(1(s0)) = {rv.x[6]}, lbu(1(s0)) = {rv.x[7]}")`,
    testCases: [
      {
        id: 'ch14-tc1',
        input: 'sw t0, 0(s0) with s0 = 0x20 and t0 = 0x8004FF12',
        expectedOutput: 'ram[0x20]=0x12, ram[0x21]=0xFF, ram[0x22]=0x04, ram[0x23]=0x80',
        rationale:
          'Verifies Little-Endian byte decomposition places LSB (0x12) at the lowest byte address.',
      },
      {
        id: 'ch14-tc2',
        input: 'lb t1, 1(s0) vs. lbu t2, 1(s0) reading byte 0xFF at address 0x21',
        expectedOutput: 't1 = -1 (0xFFFFFFFF), t2 = +255 (0x000000FF)',
        rationale:
          'Verifies sign extension vs. zero extension from 8 bits to 32 bits.',
      },
      {
        id: 'ch14-tc3',
        input: 'Array indexing: A[3] = 40 at 12(s0), h = 25; lw t0, 12(s0); add t1, s1, t0; sw t1, 32(s0)',
        expectedOutput: '32-bit word at 0x20 + 32 (0x40) equals 65 ([0x41, 0x00, 0x00, 0x00])',
        rationale:
          'Verifies scaled byte offsets (+12 and +32) for 4-byte integer array access.',
      },
      {
        id: 'ch14-tc4',
        input: 'Attempted write to x0 (`write_reg(0, 999)`) and misaligned `lw t0, 3(s0)`',
        expectedOutput: 'x[0] remains 0; misaligned word load at offset +3 raises alignment error',
        rationale:
          'Verifies hardwired zero register invariant and 4-byte word alignment enforcement.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch14-chk1',
        label: 'Hardwired x0 == 0 Enforcement',
        verificationDetail:
          'Confirm `write_reg(0, val)` never mutates `x[0]` regardless of instruction.',
      },
      {
        id: 'ch14-chk2',
        label: 'Byte-Granular Little-Endian RAM Array',
        verificationDetail:
          'Confirm RAM is stored as `uint8_t` bytes and `sw`/`lw` unpack/pack 4 consecutive bytes in Little-Endian order.',
      },
      {
        id: 'ch14-chk3',
        label: 'Accurate Sign-Extension (`lb`) vs. Zero-Extension (`lbu`)',
        verificationDetail:
          'Confirm bytes with bit 7 set (`>= 0x80`) sign-extend with `0xFFFFFF00` in `lb` and zero-extend in `lbu`.',
      },
      {
        id: 'ch14-chk4',
        label: '4-Byte Word Alignment Guard',
        verificationDetail:
          'Confirm `lw` and `sw` check `addr % 4 == 0` so unaligned array offsets like `3(s0)` are caught immediately.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 14 Boss Gate: The Dual-ISA & Memory Addressing Master',
    examinerPersona:
      'You are Principal Compiler & ISA Architect Dr. Patterson. You test whether the student can translate C++ array expressions into Load-Store RISC-V and x86-64 assembly with exact byte offsets (`i * sizeof(T)`), predict exact register values from Little-Endian hex dumps under `lb` vs. `lbu` (`movsx` vs. `movzx`), and explain `lea` vs. `mov` and RISC-V instruction formats.',
    syllabusTopics: [
      'RISC Load-Store architecture (RISC-V 32-bit fixed instructions) vs. CISC memory-operand architecture (x86-64 variable-length instructions)',
      'RISC-V 32-register bank (`x0` hardwired to 0, `t0–t6`, `s0–s11`, `a0–a7`) vs. x86-64 64/32/16/8-bit sub-register aliasing (`RAX/EAX/AX/AL`)',
      'Byte-addressable RAM, natural word alignment, and Little-Endian vs. Big-Endian byte ordering',
      'Base + Offset array addressing (`Addr(A[i]) = Base + i * sizeof(T)`) in RISC-V `offset(base)` and x86-64 `[base + index*scale + disp]`',
      'Signed byte loads (`lb` / `movsx`) vs. unsigned byte loads (`lbu` / `movzx`) and x86-64 `lea` vs. `mov`',
      '32-bit RISC-V R-type, I-type, and S-type machine instruction encoding fields',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask a deep conceptual question comparing **`mov rax, [rbx + rcx*4 + 8]` vs. `lea rax, [rbx + rcx*4 + 8]`** in x86-64 (and why compilers use `lea` for fast arithmetic), OR explaining why RISC-V hardwires **`x0 = 0`** and enforces a strict **Load-Store** separation.',
      q2CalculationFocus:
        'Give an unseen C++ array statement (e.g., `B[6] = k - B[2];` for either a 32-bit `int32_t` array or a 64-bit `int64_t` array—different from `A[8] = h + A[3]`) and ask the student to write the exact RISC-V (or x86-64) instruction sequence with the exact calculated byte offsets.',
      q3AppliedScenarioFocus:
        'Give an unseen 32-bit hex word (different from `0x8004FF12` and `0xDEADBEEF`, with at least one byte having bit 7 = 1, e.g., `0x9A20F03C`) stored at `0x1000` in Little-Endian RAM, and ask the student to list the 4 bytes at `0x1000..0x1003` AND give the exact 32-bit hex & signed decimal values loaded by `lb` vs. `lbu` on one of the negative bytes.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly contrasts memory dereferencing (`mov`) against arithmetic address calculation without memory access (`lea`), OR clearly explains Load-Store register isolation and `x0 = 0` pseudo-instruction synthesis.',
      'Award full credit on Q2 if the student scales the array indices by the correct `sizeof(T)` (4 bytes for 32-bit or 8 bytes for 64-bit) and writes valid Load -> ALU -> Store assembly instructions.',
      'Award full credit on Q3 if the student places the LSB at `0x1000` (Little-Endian) and accurately distinguishes `0xFFFFFFxx` (negative signed) for `lb` from `0x000000xx` (positive unsigned) for `lbu`.',
    ],
  },
};
