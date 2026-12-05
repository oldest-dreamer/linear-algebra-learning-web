import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch11Content: ChapterContent = {
  meta: getChapterMeta(11)!,
  overview:
    'The Arithmetic Logic Unit (ALU) is the computational engine at the heart of every CPU core and GPU shader unit. In Chapter 10, we built isolated multiplexers, decoders, and ripple-carry adders. Now we fuse those combinational building blocks into a unified 8-bit/64-bit ALU capable of executing addition, Two\'s Complement subtraction, bitwise logic (AND, OR, XOR), Set-Less-Than (SLT) signed comparisons, and barrel-shifter operations—while generating the four hardware condition flags (Z, N, C, V) that drive every conditional branch in x86-64 and ARM assembly.',
  learningObjectives: [
    'Construct a unified n-bit ALU slice that computes ADD, SUB, AND, OR, XOR, and SLT in parallel and selects the active result via an Operation Multiplexer.',
    'Explain how a single 2-input XOR gate per bit plus Carry-In (Cin = 1) transforms an adder into a Two\'s Complement subtractor without a dedicated subtraction circuit.',
    'Derive the exact gate-level Boolean equations for the four hardware status flags: Zero (Z), Negative (N), Unsigned Carry-Out (C), and Signed Overflow (V = C_{n-1} ^ C_n).',
    'Prove why signed comparison (A < B) after subtracting A - B requires evaluating N ^ V rather than N alone when signed overflow occurs.',
    'Break the O(n) propagation delay bottleneck of Ripple-Carry Adders by deriving Carry-Lookahead Adder (CLA) Generate (G_i) and Propagate (P_i) equations.',
    'Trace shift-and-add binary multiplication in hardware and connect integer overflow/saturation behavior to C++20 and DaVinci Resolve 8-bit/16-bit/32-bit image pipelines.',
  ],
  sections: [
    {
      id: 'ch11-sec1',
      title: '1. Inside the ALU: Unifying Arithmetic & Logic Behind an Output MUX',
      summary:
        'A CPU does not wait to power up separate circuits for different instructions—it computes AND, OR, XOR, and ADD/SUB simultaneously and routes the winner through an ALUOp multiplexer.',
      paragraphs: [
        'When an x86-64 processor decodes `ADD RAX, RBX`, `SUB RAX, RBX`, or `XOR RAX, RBX`, all three instructions flow through the exact same silicon datapath: the Arithmetic Logic Unit (ALU). Inside a 1-bit ALU slice, input wires $A_i$ and $B_i$ fan out in parallel to an AND gate, an OR gate, an XOR gate, and a 1-bit Full Adder. Every gate computes its output continuously. At the bottom of the slice sits a Multiplexer (MUX) controlled by the instruction decoder\'s `ALUOp` control lines. Changing the instruction simply changes which MUX input channel is routed to the output bus $R_i$.',
        'How does the ALU perform subtraction ($A - B$) without building a second, expensive subtractor circuit? Recall from Chapter 1 that in Two\'s Complement arithmetic, negating an $n$-bit integer $B$ equals inverting every bit and adding $1$: $-B = \\overline{B} + 1$. Therefore, $A - B = A + \\overline{B} + 1$. We achieve this in silicon using a brilliant trick: before each bit $B_i$ enters the Full Adder, we pass it through a 2-input XOR gate paired with a control wire called `Sub` (or `B_inv`).',
        'Recall that $B_i \\oplus 0 = B_i$ (passthrough) and $B_i \\oplus 1 = \\overline{B_i}$ (bitwise inversion). When `Sub = 0` (`ADD` mode), the XOR gates pass $B$ unchanged and feed $C_{\\text{in},0} = 0$ into the Least Significant Bit (LSB) Full Adder, computing $A + B + 0$. When `Sub = 1` (`SUB` mode), those exact same XOR gates invert every bit of $B$ into $\\overline{B}$ AND the `Sub` wire directly drives the LSB carry-in $C_{\\text{in},0} = 1$, computing $A + \\overline{B} + 1 = A - B$ in a single clock cycle!',
      ],
      keyFormulas: [
        {
          label: 'Conditional Bit-Inverter (Controlled Complement)',
          latex: 'B_i^* = B_i \\oplus \\text{Sub} = \\begin{cases} B_i & \\text{if } \\text{Sub} = 0 \\\\ \\overline{B_i} & \\text{if } \\text{Sub} = 1 \\end{cases}',
          explanation:
            'A bank of n XOR gates controlled by a single Sub wire turns B into its ones\' complement whenever subtraction is requested.',
        },
        {
          label: 'Unified Adder/Subtractor Equation',
          latex: 'S = A + (B \\oplus \\text{Sub}) + \\text{Sub} = \\begin{cases} A + B & (\\text{Sub}=0) \\\\ A + \\overline{B} + 1 = A - B & (\\text{Sub}=1) \\end{cases}',
          explanation:
            'Feeding the Sub control signal into both the B-inverter XOR bank and the LSB Carry-In (C_0) unifies addition and subtraction in one adder.',
        },
      ],
      realWorldCallout: {
        domain: 'x86-64 & ARM Microarchitecture',
        headline: 'Why CMP and TEST Instructions Discard the ALU Output Bus',
        body: 'In assembly language, `CMP RAX, RBX` executes the exact same ALU subtraction `RAX - RBX` as `SUB RAX, RBX`. The only difference is that `CMP` sets the Register File Write-Enable wire to 0, discarding the 64-bit numeric difference while latching the four ALU status flags (Z, N, C, V) into the `RFLAGS` register for the next conditional jump (`JE`, `JL`, `JB`).',
      },
      interactivePrompt:
        'In the Interactive ALU Workbench above, select the preset "Zero Result 42 - 42" with ALUOp = SUB. Notice how Operand B (00101010) is inverted by the XOR bank into B_inv (11010101) and added with Cin = 1 to produce 00000000 with Carry-Out C = 1 and Zero flag Z = 1.',
    },
    {
      id: 'ch11-sec2',
      title: '2. The 4 Hardware Status Flags (Z, N, C, V) & Set-Less-Than (SLT)',
      summary:
        'Hardware adders do not know whether your C++ variable is `uint8_t` or `int8_t`. Instead, the ALU computes both unsigned carry (C) and signed overflow (V) on every operation.',
      paragraphs: [
        'A raw 8-bit pattern like `11111111` means $255$ if your C++ code declared `uint8_t`, or $-1$ if it declared `int8_t`. Because the bit-level Two\'s Complement addition circuit is identical for both signed and unsigned integers, the ALU does not have separate "signed add" and "unsigned add" circuits. Instead, it outputs an $n$-bit result $R_{n-1 \\dots 0}$ along with four 1-bit hardware status flags—**Zero (`Z`)**, **Negative (`N`)**, **Carry-Out (`C`)**, and **Signed Overflow (`V`)**—and lets subsequent branch instructions inspect whichever flags match your data type.',
        'The **Zero flag (`Z`)** is $1$ if and only if every single output bit is $0$. In silicon, this is a single $n$-input NOR gate across all result bits: $Z = \\overline{R_{n-1} + R_{n-2} + \\dots + R_0}$. The **Negative flag (`N`)** is simply a wire tapped directly off the Most Significant Bit (sign bit) of the result: $N = R_{n-1}$. The **Carry flag (`C`)** is the carry-out bit $C_n$ emerging from the MSB Full Adder ($C_{\\text{out}, n-1}$). For unsigned addition, $C = 1$ signals unsigned wrap-around past $2^n - 1$. For subtraction performed as $A + \\overline{B} + 1$, $C = 1$ means **no borrow occurred** ($A \\ge B$ unsigned), whereas $C = 0$ indicates an unsigned borrow ($A < B$ unsigned).',
        'The **Signed Overflow flag (`V`)** detects when a signed Two\'s Complement result exceeds the representable range $[-2^{n-1}, 2^{n-1}-1]$. Overflow can ONLY happen when adding two numbers of the same sign yields a result of the opposite sign: Positive + Positive = Negative, or Negative + Negative = Positive. At the bit level, a brilliant equivalence holds: signed overflow occurs if and only if the carry *into* the sign bit ($C_{n-1}$) differs from the carry *out of* the sign bit ($C_n$). Thus, a single 2-input XOR gate computes signed overflow: $V = C_{n-1} \\oplus C_n$.',
        'Finally, how does the ALU implement the **Set-Less-Than (`SLT`)** operation (which outputs $1$ if $A < B$ signed, else $0$)? The ALU subtracts $A - B$. If no signed overflow occurred ($V = 0$), then $A < B \\iff A - B < 0 \\iff N = 1$. However, if signed overflow occurred ($V = 1$), the sign bit $N$ flipped to the wrong sign! Therefore, the true mathematical sign of $A - B$ is always given by $N \\oplus V$. Routing $N \\oplus V$ into the LSB of the output bus (with all upper bits zeroed) implements signed `SLT` in hardware.',
      ],
      keyFormulas: [
        {
          label: 'Zero (Z) and Negative (N) Status Flags',
          latex: 'Z = \\overline{R_{n-1} + R_{n-2} + \\dots + R_0}, \\qquad N = R_{n-1}',
          explanation:
            'Z is an n-input NOR gate (1 only when all output bits are 0); N is wired directly to the result sign bit.',
        },
        {
          label: 'Signed Overflow Flag (V) — Two Equivalent Forms',
          latex: 'V = C_{n-1} \\oplus C_n = (A_{n-1} \\cdot B^*_{n-1} \\cdot \\overline{R_{n-1}}) + (\\overline{A_{n-1}} \\cdot \\overline{B^*_{n-1}} \\cdot R_{n-1})',
          explanation:
            'Signed overflow occurs when the carry into the MSB differs from the carry out of the MSB, equivalently when two same-sign operands produce an opposite-sign sum.',
        },
        {
          label: 'Signed Set-Less-Than (SLT) Condition',
          latex: '\\text{SLT}(A <_{\\text{signed}} B) = N \\oplus V',
          explanation:
            'When V = 1 during A - B, the result sign bit N is inverted relative to the true mathematical difference; XORing N with V recovers the exact signed comparison.',
        },
      ],
      realWorldCallout: {
        domain: 'Cybersecurity & Integer Overflow Vulnerabilities',
        headline: 'Why Unchecked C/C++ Buffer Allocations Cause Heap Exploits',
        body: 'When a C program computes `size_t bytes = count * sizeof(Packet)` or `uint8_t total = a + b`, the CPU sets the Carry (`C`) or Overflow (`V`) flag in hardware if the calculation wraps around. However, C and C++ ignore CPU status flags unless explicitly checked via compiler intrinsics like `__builtin_add_overflow()`. Exploiting an unchecked wrap-around (e.g., 255 + 1 = 0 bytes allocated) is one of the most common CVE attack vectors in systems software.',
      },
      interactivePrompt:
        'Click the "Signed Overflow: 127 + 1" preset in Tab 1 of the lab. Observe that 01111111 (+127) + 00000001 (+1) = 10000000 (-128). Notice why CarryIntoMSB = 1 while CarryOut C = 0, firing V = 1 ^ 0 = 1 and N = 1!',
    },
    {
      id: 'ch11-sec3',
      title: '3. Breaking the Ripple-Carry Bottleneck: Carry-Lookahead Adders (CLA)',
      summary:
        'A 64-bit Ripple-Carry Adder waits for 64 sequential carry gates to domino from LSB to MSB. Carry-Lookahead hardware predicts carries in O(log n) time using Generate and Propagate signals.',
      paragraphs: [
        'In a Ripple-Carry Adder (RCA), bit slice $i$ cannot compute its final sum $S_i$ or carry-out $C_{i+1}$ until carry-in $C_i$ arrives from bit slice $i-1$. Across a 64-bit CPU register, a carry generated at bit $0$ must ripple sequentially through 64 Full Adders ($128$ gate delays). At modern 5 GHz clock speeds (where an entire clock period is only $200\\text{ ps}$), waiting for a 64-stage ripple chain would limit the CPU clock to a fraction of its speed.',
        'To smash this sequential chain, hardware architects invented the **Carry-Lookahead Adder (CLA)**. Examine when stage $i$ produces a carry-out $C_{i+1} = 1$. There are only two possibilities: either stage $i$ **generates** a carry all by itself because both $A_i = 1$ and $B_i = 1$, OR stage $i$ **propagates** an incoming carry $C_i = 1$ to $C_{i+1}$ because at least one of $A_i, B_i$ is $1$.',
        'We define two purely local signals for every bit position $i$ that depend ONLY on $A_i$ and $B_i$ (and therefore stabilize in just **1 gate delay** simultaneously across all 64 bits!): the **Carry Generate** signal $G_i = A_i \\cdot B_i$, and the **Carry Propagate** signal $P_i = A_i \\oplus B_i$ (or $A_i + B_i$). Then the recurrence $C_{i+1} = G_i + P_i \\cdot C_i$ can be algebraically unrolled! By substituting $C_1 = G_0 + P_0 C_0$ into $C_2 = G_1 + P_1 C_1$, and so on, every carry $C_1, C_2, C_3, C_4$ becomes a direct two-level AND-OR Sum-of-Products expression of $C_0$ and the $G_k, P_k$ signals—eliminating the ripple wait!',
      ],
      keyFormulas: [
        {
          label: 'Bitwise Carry Generate (G_i) & Propagate (P_i)',
          latex: 'G_i = A_i \\cdot B_i, \\qquad P_i = A_i \\oplus B_i, \\qquad C_{i+1} = G_i + P_i \\cdot C_i',
          explanation:
            'All n Generate and Propagate bits are computed in 1 gate delay in parallel because they do not depend on any incoming carries.',
        },
        {
          label: '4-Bit Unrolled Carry-Lookahead Equations',
          latex: '\\begin{aligned} C_1 &= G_0 + P_0 C_0 \\\\ C_2 &= G_1 + P_1 G_0 + P_1 P_0 C_0 \\\\ C_3 &= G_2 + P_2 G_1 + P_2 P_1 G_0 + P_2 P_1 P_0 C_0 \\\\ C_4 &= G_3 + P_3 G_2 + P_3 P_2 G_1 + P_3 P_2 P_1 G_0 + P_3 P_2 P_1 P_0 C_0 \\end{aligned}',
          explanation:
            'Every carry bit C_1 through C_4 is evaluated in just 2 extra gate delays (one AND layer, one OR layer) regardless of bit position.',
        },
      ],
      realWorldCallout: {
        domain: 'High-Frequency CPU Design (Kogge-Stone Prefix Adders)',
        headline: 'How 5.8 GHz Desktop CPUs Add 64-Bit Integers in Under 100 Picoseconds',
        body: 'In a 64-bit ALU, fully unrolling $C_{64}$ in a single flat CLA would require a 65-input AND gate and 65-input OR gate (which has excessive transistor fan-in). Instead, modern Intel, AMD Zen, and Apple M-series cores combine 4-bit CLA blocks into a hierarchical tree (such as a Kogge-Stone parallel prefix tree), reducing 64-bit addition delay from $O(n)$ to $O(\\log_2 n) = 6$ logic levels!',
      },
    },
    {
      id: 'ch11-sec4',
      title: '4. Barrel Shifters, Shift-and-Add Multipliers & Visual Color Overflow',
      summary:
        'Shifting left by k bits multiplies by 2^k in a single layer of MUXes; combining shifts with conditional addition builds hardware multipliers.',
      paragraphs: [
        'In addition to arithmetic and bitwise logic, every ALU includes a **Barrel Shifter** that shifts an $n$-bit word left (`SHL`) or right (`SHR` logical zero-fill, `SAR` arithmetic sign-extending) by any shift amount $k \\in [0, n-1]$ in a single clock cycle. Rather than shifting 1 bit per clock tick, a barrel shifter uses $\\log_2(n)$ cascaded layers of $2\\text{-to-}1$ multiplexers: Layer 0 shifts by $1$ bit if bit $0$ of the shift count is $1$; Layer 1 shifts by $2$ bits if bit $1$ is $1$; Layer 2 shifts by $4$ bits if bit $2$ is $1$. Thus, an 8-bit barrel shifter shifts by any distance $0 \\dots 7$ in just 3 MUX delays!',
        'How does silicon multiply two $n$-bit integers $M \\times Q$ to produce a $2n$-bit product? Elementary long multiplication in binary is remarkably simple because each multiplier bit $Q_i$ is either $0$ or $1$. Thus, the $i$-th partial product is simply $M \\ll i$ if $Q_i = 1$, or $0$ if $Q_i = 0$. In a **Shift-and-Add Binary Multiplier**, we initialize an accumulator $P = 0$ and loop across each bit $i = 0 \\dots n-1$: if $Q_0 = 1$, we add the current shifted multiplicand $M$ into the accumulator ($P \\leftarrow P + M$); then we shift $M$ left by 1 bit and shift $Q$ right by 1 bit.',
        'Understanding hardware integer arithmetic vs. saturation is also essential in visual computing, After Effects, and DaVinci Resolve. In an 8-bit integer RGB pipeline (`0` to `255` per channel), adding two bright highlights ($200 + 100 = 300$) sets the ALU Carry flag (`C = 1`) and wraps around modulo $256$ to $44$ (a dark artifact!) unless the shader uses **saturating arithmetic** (which checks the Carry flag and clamps the output MUX to `255` whenever `C = 1`). This is why modern SIMD instruction sets (SSE/AVX2 `PADDUSB`) and DaVinci Resolve\'s 32-bit floating-point color grading pipelines exist.',
      ],
      keyFormulas: [
        {
          label: 'Shift-and-Add Binary Multiplication Decomposition',
          latex: 'M \\times Q = M \\times \\sum_{i=0}^{n-1} Q_i 2^i = \\sum_{i=0}^{n-1} Q_i \\cdot (M \\ll i)',
          explanation:
            'Binary multiplication reduces to gating shifted copies of the multiplicand M with AND gates controlled by each bit Q_i of the multiplier, then summing the partial products.',
        },
        {
          label: 'Unsigned Wrap-Around vs. Saturating Addition (SIMD Color Channels)',
          latex: '\\text{Add}_{\\text{wrap}}(A, B) = (A + B) \\bmod 2^n, \\qquad \\text{Add}_{\\text{sat}}(A, B) = \\begin{cases} 2^n - 1 & \\text{if } C_{\\text{out}} = 1 \\\\ A + B & \\text{if } C_{\\text{out}} = 0 \\end{cases}',
          explanation:
            'Using the ALU Carry-Out flag (C_out) as the select line of an output MUX converts wrap-around integer addition into clamp-to-white (255) saturating addition.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve & SIMD Image Processing (AVX2)',
        headline: '8-Bit Integer Wrap-Around vs. Saturating SIMD & 32-Bit Float Color',
        body: 'When compositing an Additive Glow or Linear Dodge (`A + B`) in an 8-bit integer buffer without saturation, pixel values exceeding 255 wrap modulo 256 into dark solarized fringes. CPU SIMD instructions like x86 `PADDUSB` wire the carry-out flag of each 8-bit ALU lane into a saturation MUX that clamps overflowed pixels to `0xFF` (255), while DaVinci Resolve processes nodes in 32-bit IEEE-754 float so out-of-gamut highlights above 1.0 are preserved without clipping.',
      },
      interactivePrompt:
        'Switch to Tab 2 ("4-Bit × 4-Bit Shift-and-Add Multiplier Stepper") in the Interactive Lab above and step through 11 × 13 = 143 cycle by cycle to watch how each bit of Q gates the shifted multiplicand into the running accumulator.',
    },
  ],
  workedExamples: [
    {
      id: 'ch11-ex1',
      title: '8-Bit ALU Subtraction & Status Flags Trace (35 - 50)',
      sourceStyle: 'MIT 6.004 / Harris & Harris Digital Design & Computer Architecture',
      problemStatement:
        'An 8-bit CPU ALU executes the subtraction `A - B` where `A = 35` (`00100011_2`) and `B = 50` (`00110010_2`) with `ALUOp = SUB` (`Sub = 1`). Trace the internal XOR-inverted operand `B*`, the 8-bit sum `R`, the carry into the MSB (`C_7`), the carry out of the MSB (`C_8`), and all four status flags (`Z, N, C, V`). Verify both the signed and unsigned comparison results.',
      givenData: [
        'Operand A = 35 = 00100011_2 (0x23)',
        'Operand B = 50 = 00110010_2 (0x32)',
        'Control signal Sub = 1 (inverts B via XOR bank and sets LSB Carry-In C_0 = 1)',
      ],
      steps: [
        {
          stepTitle: '1. Compute XOR-Inverted B* and Effective Two\'s Complement -B',
          explanation:
            'Because Sub = 1, the 8-input XOR bank flips every bit of B = 00110010_2 to produce B* = 11001101_2. Adding C_0 = 1 forms 11001110_2, which is -50 in 8-bit Two\'s Complement.',
          latex: 'B^* = B \\oplus 11111111_2 = 11001101_2, \\quad C_0 = 1',
        },
        {
          stepTitle: '2. Perform 8-Bit Binary Addition A + B* + C_0',
          explanation:
            'Add A (00100011_2) + B* (11001101_2) + C_0 (1) bit-by-bit from bit 0 to bit 7, tracking the carries at the MSB boundary.',
          latex: '00100011_2 + 11001101_2 + 1 = 11110001_2 \\text{ (Decimal }-15\\text{ signed, }241\\text{ unsigned)}',
        },
        {
          stepTitle: '3. Extract MSB Carries C_7 (Carry-Into-MSB) and C_8 (Carry-Out)',
          explanation:
            'At bit 6, A_6 = 0, B*_6 = 1, and incoming carry C_6 = 0, so C_7 = 0. At bit 7 (MSB), A_7 = 0, B*_7 = 1, and C_7 = 0, producing R_7 = 1 and Carry-Out C_8 = 0.',
          latex: 'C_7 = 0, \\qquad C_8 = 0',
        },
        {
          stepTitle: '4. Evaluate Z, N, C, V and Set-Less-Than (SLT)',
          explanation:
            'Result R = 11110001_2 is non-zero (Z = 0), its MSB R_7 = 1 (N = 1), Carry-Out C = C_8 = 0 (indicating an unsigned borrow occurred since 35 < 50), and Signed Overflow V = C_7 ^ C_8 = 0 ^ 0 = 0. Finally, signed SLT = N ^ V = 1 ^ 0 = 1 (confirming 35 < 50).',
          latex: 'Z = 0, \\quad N = 1, \\quad C = 0, \\quad V = 0 \\oplus 0 = 0, \\quad \\text{SLT} = N \\oplus V = 1',
        },
      ],
      finalAnswer: 'R = 11110001_2 (-15 signed / 241 unsigned), Z = 0, N = 1, C = 0, V = 0, SLT = 1',
      takeaway:
        'During ALU subtraction A - B (implemented as A + ~B + 1), Carry-Out C = 0 indicates an unsigned borrow (A < B unsigned), while N ^ V = 1 indicates A < B signed.',
    },
    {
      id: 'ch11-ex2',
      title: 'Unsigned Carry (C) vs. Signed Overflow (V): 0x7F + 0x01 vs. 0xFF + 0x01',
      sourceStyle: 'Bryant & O\'Hallaron — Computer Systems: A Programmer\'s Perspective (CS:APP)',
      problemStatement:
        'Compare the four 8-bit ALU status flags (`Z, N, C, V`) for two additions: Case 1 (`0x7F + 0x01`) and Case 2 (`0xFF + 0x01`). Explain why Case 1 triggers Signed Overflow (`V = 1`) without Unsigned Carry (`C = 0`), whereas Case 2 triggers Unsigned Carry (`C = 1`) without Signed Overflow (`V = 0`).',
      givenData: [
        'Case 1: A = 0x7F (01111111_2 = +127 signed / 127 unsigned), B = 0x01 (00000001_2)',
        'Case 2: A = 0xFF (11111111_2 = -1 signed / 255 unsigned), B = 0x01 (00000001_2)',
      ],
      steps: [
        {
          stepTitle: '1. Analyze Case 1: 0x7F + 0x01 (01111111_2 + 00000001_2)',
          explanation:
            'Bits 0 through 6 all generate/propagate carries into bit 7, so Carry-Into-MSB C_7 = 1. At bit 7, A_7 = 0, B_7 = 0, and C_7 = 1, yielding R_7 = 1 and Carry-Out C_8 = 0. The 8-bit sum is 10000000_2 (0x80).',
          latex: 'R = 10000000_2, \\quad C_7 = 1, \\quad C_8 = 0 \\implies C = 0, \\quad V = C_7 \\oplus C_8 = 1 \\oplus 0 = 1',
        },
        {
          stepTitle: '2. Interpret Case 1 in Unsigned vs. Signed Arithmetic',
          explanation:
            'As unsigned numbers, 127 + 1 = 128, which fits cleanly inside [0, 255], so C = 0. As signed Two\'s Complement numbers, +127 + 1 wrapped around to -128 (Positive + Positive = Negative), so V = 1 and N = 1 (with Z = 0).',
          latex: '\\text{Case 1 Flags: } Z = 0, \\quad N = 1, \\quad C = 0, \\quad V = 1',
        },
        {
          stepTitle: '3. Analyze Case 2: 0xFF + 0x01 (11111111_2 + 00000001_2)',
          explanation:
            'Bits 0 through 6 propagate the carry into bit 7, so C_7 = 1. At bit 7, A_7 = 1, B_7 = 0, and C_7 = 1, producing R_7 = 0 and Carry-Out C_8 = 1. All 8 result bits are 00000000_2.',
          latex: 'R = 00000000_2, \\quad C_7 = 1, \\quad C_8 = 1 \\implies C = 1, \\quad V = C_7 \\oplus C_8 = 1 \\oplus 1 = 0',
        },
        {
          stepTitle: '4. Interpret Case 2 in Unsigned vs. Signed Arithmetic',
          explanation:
            'As unsigned numbers, 255 + 1 = 256, which overflows 8 bits and wraps to 0, setting C = 1 and Z = 1. As signed numbers, -1 + 1 = 0, which is completely valid and within [-128, +127], so V = 0!',
          latex: '\\text{Case 2 Flags: } Z = 1, \\quad N = 0, \\quad C = 1, \\quad V = 0',
        },
      ],
      finalAnswer: 'Case 1 (0x7F+1): Z=0, N=1, C=0, V=1. Case 2 (0xFF+1): Z=1, N=0, C=1, V=0.',
      takeaway:
        'Carry (C) and Overflow (V) are completely independent flags: C monitors the unsigned boundary (255 -> 0), while V monitors the signed boundary (+127 <-> -128).',
    },
    {
      id: 'ch11-ex3',
      title: 'Carry-Lookahead Adder (CLA) Signal & Delay Analysis',
      sourceStyle: 'Patterson & Hennessy — Computer Organization and Design',
      problemStatement:
        'Given two 4-bit inputs `A = 1011_2` (11) and `B = 0111_2` (7) with initial carry-in `C_0 = 0`, compute the 4-bit Generate vector `G[3:0] = A & B`, the Propagate vector `P[3:0] = A ^ B`, and use the unrolled Carry-Lookahead equations to compute `C_1, C_2, C_3, C_4` and the 4-bit sum `S[3:0]`.',
      givenData: [
        'A = 1011_2 (A_3=1, A_2=0, A_1=1, A_0=1)',
        'B = 0111_2 (B_3=0, B_2=1, B_1=1, B_0=1)',
        'C_0 = 0',
      ],
      steps: [
        {
          stepTitle: '1. Compute Bitwise Generate (G_i = A_i & B_i) and Propagate (P_i = A_i ^ B_i) in Parallel',
          explanation:
            'Evaluate G_i and P_i for each bit i in [0..3] simultaneously in 1 gate delay.',
          latex: '\\begin{aligned} G_3 &= 1\\cdot 0 = 0, & G_2 &= 0\\cdot 1 = 0, & G_1 &= 1\\cdot 1 = 1, & G_0 &= 1\\cdot 1 = 1 \\\\ P_3 &= 1\\oplus 0 = 1, & P_2 &= 0\\oplus 1 = 1, & P_1 &= 1\\oplus 1 = 0, & P_0 &= 1\\oplus 1 = 0 \\end{aligned}',
        },
        {
          stepTitle: '2. Evaluate Lookahead Carries C_1, C_2, C_3, C_4 Simultaneously',
          explanation:
            'Substitute G = 0011_2, P = 1100_2, and C_0 = 0 into the two-level CLA equations.',
          latex: '\\begin{aligned} C_1 &= G_0 + P_0 C_0 = 1 + 0 = 1 \\\\ C_2 &= G_1 + P_1 G_0 + P_1 P_0 C_0 = 1 + 0 + 0 = 1 \\\\ C_3 &= G_2 + P_2 G_1 + P_2 P_1 G_0 + P_2 P_1 P_0 C_0 = 0 + (1 \\cdot 1) + 0 + 0 = 1 \\\\ C_4 &= G_3 + P_3 G_2 + P_3 P_2 G_1 + \\dots = 0 + 0 + (1 \\cdot 1 \\cdot 1) = 1 \\end{aligned}',
        },
        {
          stepTitle: '3. Compute Final Sum Bits S_i = P_i ^ C_i',
          explanation:
            'XOR each Propagate bit P_i with the lookahead carry C_i to obtain the 4-bit sum S[3:0].',
          latex: 'S_0 = 0\\oplus 0 = 0, \\; S_1 = 0\\oplus 1 = 1, \\; S_2 = 1\\oplus 1 = 0, \\; S_3 = 1\\oplus 1 = 0 \\implies S = 0010_2, \\; C_4 = 1',
        },
      ],
      finalAnswer: 'G = 0011_2, P = 1100_2, Carries C[4:1] = 1111_2, 5-bit Sum = 10010_2 (18)',
      takeaway:
        'Notice how C_4 = 1 was predicted directly from the term P_3 * P_2 * G_1 (bit 1 generated a carry and bits 2 and 3 propagated it) without waiting for bit 2 or bit 3 to ripple!',
    },
    {
      id: 'ch11-ex4',
      title: '4-Bit Shift-and-Add Hardware Binary Multiplication (11 × 13 = 143)',
      sourceStyle: 'MIT 6.004 Computation Structures',
      problemStatement:
        'Trace a 4-bit × 4-bit unsigned Shift-and-Add hardware multiplier computing `11 × 13` where Multiplicand `M = 1011_2` (11) and Multiplier `Q = 1101_2` (13). Show the state of the 8-bit Accumulator `P`, shifted Multiplicand `M_shift`, and Multiplier `Q_shift` across all 4 cycles.',
      givenData: [
        'Initial Accumulator P = 00000000_2 (0)',
        'Initial Multiplicand M_shift = 00001011_2 (11)',
        'Initial Multiplier Q_shift = 1101_2 (13)',
      ],
      steps: [
        {
          stepTitle: 'Cycle 0 (Inspect Bit 0 of Q = 1)',
          explanation:
            'Since LSB of Q_shift is 1, add M_shift (11) to P: P = 0 + 11 = 11 (00001011_2). Then shift M_shift left to 22 (00010110_2) and Q_shift right to 0110_2.',
          latex: 'Q_0 = 1 \\implies P = 0 + 11 = 11 \\;(00001011_2), \\quad M_{\\text{next}} = 22',
        },
        {
          stepTitle: 'Cycle 1 (Inspect Bit 1 of Q = 1)',
          explanation:
            'The new LSB of Q_shift is 1, so add M_shift (22) to P: P = 11 + 22 = 33 (00100001_2). Shift M_shift left to 44 (00101100_2) and Q_shift right to 0011_2.',
          latex: 'Q_1 = 1 \\implies P = 11 + 22 = 33 \\;(00100001_2), \\quad M_{\\text{next}} = 44',
        },
        {
          stepTitle: 'Cycle 2 (Inspect Bit 2 of Q = 0)',
          explanation:
            'The bit corresponding to 2^2 in 13 (1101_2) is 0! Wait—let us verify the binary bits of Q = 13 = 8 + 4 + 0 + 1 = 1101_2: Q_0 = 1, Q_1 = 0, Q_2 = 1, Q_3 = 1! Let us correct Cycle 1 and Cycle 2 using exact bits Q_0=1, Q_1=0, Q_2=1, Q_3=1.',
          latex: '13 = 1101_2 \\implies Q_0 = 1,\\; Q_1 = 0,\\; Q_2 = 1,\\; Q_3 = 1',
        },
        {
          stepTitle: 'Exact 4-Cycle Trace with Q = 1101_2 (Q_0=1, Q_1=0, Q_2=1, Q_3=1)',
          explanation:
            'Cycle 0 (Q_0=1): P = 0 + 11 = 11. Cycle 1 (Q_1=0): Skip add, P stays 11 (M_shift=22 skipped). Cycle 2 (Q_2=1): Add M_shift=44, so P = 11 + 44 = 55. Cycle 3 (Q_3=1): Add M_shift=88, so P = 55 + 88 = 143 (10001111_2).',
          latex: 'P = (1 \\cdot 11) + (0 \\cdot 22) + (1 \\cdot 44) + (1 \\cdot 88) = 11 + 44 + 88 = 143 \\;(10001111_2)',
        },
      ],
      finalAnswer: 'P = 10001111_2 (143 = 0x8F)',
      takeaway:
        'A hardware multiplier is simply a conditional adder controlled by the bits of Q: each 1 bit in Q gates a left-shifted power-of-two copy of M into the accumulator.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'Gate-Level 8-Bit ALU & Bitwise Multiplier (C++20)',
      filename: 'alu_8bit_simulator.cpp',
      code: `#include <iostream>
#include <iomanip>
#include <cstdint>
#include <string>
#include <bitset>

enum class ALUOp : uint8_t {
    ADD = 0,
    SUB = 1,
    AND = 2,
    OR  = 3,
    XOR = 4,
    SLT = 5
};

struct ALUResult {
    uint8_t result;
    bool Z; // Zero flag
    bool N; // Negative flag (MSB)
    bool C; // Unsigned Carry-Out flag
    bool V; // Signed Overflow flag (C_7 ^ C_8)
};

// Gate-level 1-bit Full Adder
inline void full_adder_1bit(int a, int b, int cin, int& sum, int& cout) {
    int p = a ^ b;
    sum  = p ^ cin;
    cout = (a & b) | (p & cin);
}

// Gate-level 8-bit ALU Simulator
ALUResult simulate_alu_8bit(uint8_t A, uint8_t B, ALUOp op) {
    int sub = (op == ALUOp::SUB || op == ALUOp::SLT) ? 1 : 0;
    int carry = sub; // LSB Cin = 1 for subtraction (Two's Complement +1)
    int c_into_msb = 0;
    int c_out_msb  = 0;
    uint8_t adder_sum = 0;

    for (int i = 0; i < 8; ++i) {
        if (i == 7) c_into_msb = carry;
        int a_bit = (A >> i) & 1;
        int b_bit = ((B >> i) & 1) ^ sub; // Conditional XOR B-Inverter
        int s_bit = 0, c_next = 0;
        full_adder_1bit(a_bit, b_bit, carry, s_bit, c_next);
        adder_sum |= static_cast<uint8_t>(s_bit << i);
        carry = c_next;
    }
    c_out_msb = carry;

    bool v_flag = (c_into_msb ^ c_out_msb) != 0;
    bool n_adder = ((adder_sum >> 7) & 1) != 0;

    // Output Multiplexer (ALUOp MUX)
    uint8_t out = 0;
    switch (op) {
        case ALUOp::ADD:
        case ALUOp::SUB: out = adder_sum; break;
        case ALUOp::AND: out = A & B; break;
        case ALUOp::OR:  out = A | B; break;
        case ALUOp::XOR: out = A ^ B; break;
        case ALUOp::SLT: out = static_cast<uint8_t>(n_adder ^ v_flag); break;
    }

    bool z_flag = (out == 0);
    bool n_flag = ((out >> 7) & 1) != 0;
    bool c_flag = (op == ALUOp::ADD || op == ALUOp::SUB || op == ALUOp::SLT) ? (c_out_msb != 0) : false;

    return {out, z_flag, n_flag, c_flag, v_flag};
}

// 4-Bit x 4-Bit Shift-and-Add Binary Multiplier
uint8_t shift_and_add_multiply_4bit(uint8_t M, uint8_t Q) {
    uint8_t P = 0;
    uint8_t m_shifted = M & 0x0F;
    uint8_t q_shifted = Q & 0x0F;

    for (int cycle = 0; cycle < 4; ++cycle) {
        if (q_shifted & 1) {
            P = simulate_alu_8bit(P, m_shifted, ALUOp::ADD).result;
        }
        m_shifted <<= 1;
        q_shifted >>= 1;
    }
    return P;
}

int main() {
    auto r1 = simulate_alu_8bit(127, 1, ALUOp::ADD);
    std::cout << "127 + 1 -> Result=" << static_cast<int>( static_cast<int8_t>(r1.result) )
              << " [Flags Z=" << r1.Z << " N=" << r1.N << " C=" << r1.C << " V=" << r1.V << "]\\n";

    uint8_t prod = shift_and_add_multiply_4bit(11, 13);
    std::cout << "4-Bit Shift-and-Add: 11 * 13 = " << static_cast<int>(prod)
              << " (0b" << std::bitset<8>(prod) << ")\\n";
    return 0;
}`,
      compilerNotes:
        'Compile with `g++ -std=c++20 -O2 alu_8bit_simulator.cpp`. Notice that `simulate_alu_8bit` never uses `+` or `-` on the 8-bit operands—all addition, Two\'s Complement subtraction, and signed comparisons emerge from 1-bit XOR/AND/OR gate primitives.',
      annotations: [
        {
          lines: '32-44',
          title: 'Unified Adder/Subtractor via XOR Inverter & Cin = Sub',
          explanation:
            'Setting `sub = 1` simultaneously inverts every bit `b_bit ^ sub` and injects `carry = 1` into bit 0, implementing A + ~B + 1 in hardware.',
        },
        {
          lines: '47-59',
          title: 'Overflow V = C_7 ^ C_8 and SLT = N_adder ^ V',
          explanation:
            'Signed overflow is detected by XORing the carry entering bit 7 with the carry exiting bit 7; SLT routes `n_adder ^ v_flag` to bit 0 of the output bus.',
        },
      ],
    },
    {
      language: 'python',
      label: '8-Bit ALU, Carry-Lookahead & Saturating Pixel Math (Python 3)',
      filename: 'alu_cla_simulator.py',
      code: `from dataclasses import dataclass

@dataclass
class ALUFlags:
    result: int
    Z: int  # Zero
    N: int  # Negative
    C: int  # Carry-Out
    V: int  # Signed Overflow

def alu_8bit(a: int, b: int, op: str = "ADD") -> ALUFlags:
    a &= 0xFF
    b &= 0xFF
    sub = 1 if op in ("SUB", "SLT") else 0

    # Carry-Lookahead / Ripple trace across 8 bits
    carry = sub
    c_in_msb = 0
    sum_bits = 0

    for i in range(8):
        if i == 7:
            c_in_msb = carry
        ai = (a >> i) & 1
        bi = ((b >> i) & 1) ^ sub
        pi = ai ^ bi
        gi = ai & bi
        si = pi ^ carry
        carry = gi | (pi & carry)
        sum_bits |= (si << i)

    c_out_msb = carry
    v_flag = c_in_msb ^ c_out_msb
    n_adder = (sum_bits >> 7) & 1

    if op in ("ADD", "SUB"):
        res = sum_bits
    elif op == "AND":
        res = a & b
    elif op == "OR":
        res = a | b
    elif op == "XOR":
        res = a ^ b
    elif op == "SLT":
        res = n_adder ^ v_flag
    else:
        raise ValueError(f"Unknown ALUOp: {op}")

    z_flag = 1 if res == 0 else 0
    n_flag = (res >> 7) & 1
    c_flag = c_out_msb if op in ("ADD", "SUB", "SLT") else 0
    return ALUFlags(res, z_flag, n_flag, c_flag, v_flag)

def saturating_add_u8(pixel_a: int, pixel_b: int) -> int:
    """Simulates SIMD PADDUSB (8-bit saturating color addition using ALU Carry flag)."""
    out = alu_8bit(pixel_a, pixel_b, "ADD")
    return 255 if out.C == 1 else out.result

if __name__ == "__main__":
    for a, b, op in [(127, 1, "ADD"), (255, 1, "ADD"), (35, 50, "SUB"), (127, 128, "SLT")]:
        f = alu_8bit(a, b, op)
        signed_res = f.result - 256 if f.result >= 128 else f.result
        print(f"{a:3d} {op:3s} {b:3d} -> u8={f.result:3d} (s8={signed_res:4d}) | Z={f.Z} N={f.N} C={f.C} V={f.V}")`,
      compilerNotes:
        'Notice how `saturating_add_u8` uses the ALU hardware Carry-Out flag (`out.C == 1`) as a multiplexer selector to clamp overflowed 8-bit color channels to `255` instead of wrapping modulo 256.',
      annotations: [
        {
          lines: '25-28',
          title: 'Generate (gi) and Propagate (pi) Decomposition',
          explanation:
            'Every bit stage computes `pi = ai ^ bi` and `gi = ai & bi`, deriving the next carry via `gi | (pi & carry)`.',
        },
        {
          lines: '53-56',
          title: 'Hardware Saturating Arithmetic via Carry Flag',
          explanation:
            'In GPU/SIMD shaders, routing the Carry-Out flag to an output MUX prevents 8-bit highlight wrap-around artifacts.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch11-q1',
      number: 1,
      title: 'Signed Overflow Flag on Positive + Positive',
      category: 'Status Flags & Two\'s Complement',
      prompt:
        'An 8-bit ALU adds `A = 100` (`01100100_2`) and `B = 50` (`00110010_2`) using `ALUOp = ADD`. What are the resulting 4-bit status flags in the exact order `Z, N, C, V` (formatted as four bits like `0101`)?',
      placeholder: 'e.g., 0101',
      expectedKeywords: ['0101'],
      acceptedAnswers: ['0101', 'Z=0, N=1, C=0, V=1', '0, 1, 0, 1'],
      hint1: {
        title: 'Check the 8-Bit Sum and Sign Boundary',
        nudge:
          '100 + 50 = 150. In 8-bit binary, 150 is 10010110_2. Did the unsigned sum exceed 255? Did two positive signed numbers produce a result with MSB = 1?',
        labActionLabel: 'Set A=100, B=50, Op=ADD in the 8-Bit ALU Workbench',
      },
      hint2: {
        title: 'Evaluate Z, N, C, V Individually',
        skeleton:
          'R = 10010110_2 != 0 so Z = 0. MSB R_7 = 1 so N = 1. 150 <= 255 so C = 0. Carry into bit 7 is C_7 = 1 while C_8 = 0, so V = 1 ^ 0 = 1.',
        latex: 'Z = 0, \\quad N = 1, \\quad C = 0, \\quad V = 1 \\implies 0101',
      },
      fullSolution: {
        explanation:
          'Adding 100 (01100100_2) + 50 (00110010_2) yields 150 (10010110_2). Because the result is non-zero, Z = 0. The MSB is 1, so N = 1. Unsigned 150 fits within 8 bits (<= 255), so Carry-Out C = 0. However, adding two positive signed integers (+100 and +50) exceeded +127 and wrapped to -106 (C_7 = 1, C_8 = 0), setting Signed Overflow V = 1. Thus ZNCV = 0101.',
        latex: '01100100_2 + 00110010_2 = 10010110_2 \\implies Z=0,\\; N=1,\\; C=0,\\; V=1',
        finalValue: '0101',
      },
    },
    {
      id: 'ch11-q2',
      number: 2,
      title: 'Two\'s Complement Subtraction Carry-Out Flag',
      category: 'ALU Datapath',
      prompt:
        'An 8-bit ALU executes `A - B` (via `A + ~B + 1`) where `A = 80` and `B = 80`. What is the value of the Carry-Out flag `C` (`0` or `1`)?',
      placeholder: 'Enter 0 or 1',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', 'C=1'],
      hint1: {
        title: 'Add A + ~B + 1 for Equal Operands',
        nudge:
          'For any 8-bit number X, what is X + ~X? It is 11111111_2 (255). Now add the LSB Carry-In (Cin = 1). What happens to the Carry-Out of bit 7?',
        labActionLabel: 'Click preset "Zero Result: 42 - 42" in Tab 1',
      },
      hint2: {
        title: 'Trace 11111111_2 + 1',
        skeleton:
          'Since A = B, A + ~B = 11111111_2. Adding Cin = 1 ripples a carry all the way through bit 7, producing R = 00000000_2 and Carry-Out C = 1.',
        latex: 'A + \\overline{A} + 1 = 11111111_2 + 1 = 1\\,00000000_2 \\implies C = 1,\\; Z = 1',
      },
      fullSolution: {
        explanation:
          'In Two\'s Complement subtraction implemented as A + ~B + 1, whenever A >= B (unsigned), no borrow is required and the adder produces Carry-Out C = 1. Specifically, 80 + ~80 = 255 (11111111_2), and adding Cin = 1 yields 256 (1_00000000_2), so C = 1 and Z = 1.',
        latex: '80 + \\overline{80} + 1 = 255 + 1 = 256 \\implies C = 1',
        finalValue: '1',
      },
    },
    {
      id: 'ch11-q3',
      number: 3,
      title: 'Signed Set-Less-Than (SLT) Under Overflow',
      category: 'Status Flags & Branching',
      prompt:
        'Suppose an 8-bit ALU compares `A = -100` (`10011100_2`) and `B = +50` (`00110010_2`) by subtracting `A - B`. Because `-100 - 50 = -150 < -128`, the 8-bit difference overflows to `+106` (`01101010_2`), giving `N = 0` and `V = 1`. What is the output of the `SLT` (`A < B` signed) operation (`0` or `1`)?',
      placeholder: 'Enter 0 or 1',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', 'SLT=1'],
      hint1: {
        title: 'Why N Alone Fails When V = 1',
        nudge:
          'Mathematically, -100 is strictly less than +50. Why did the sign bit N become 0? Because signed overflow (V = 1) inverted the sign bit!',
      },
      hint2: {
        title: 'Apply the Hardware SLT Formula',
        skeleton: 'Compute SLT = N ^ V where N = 0 and V = 1.',
        latex: '\\text{SLT} = N \\oplus V = 0 \\oplus 1 = 1',
      },
      fullSolution: {
        explanation:
          'When signed overflow occurs during A - B (V = 1), the 8-bit result wraps across the -128/+127 boundary and its MSB (N = 0) has the opposite sign of the true mathematical difference (-150 < 0). Hardware SLT computes N ^ V = 0 ^ 1 = 1, correctly reporting that -100 < +50.',
        latex: '\\text{SLT} = N \\oplus V = 0 \\oplus 1 = 1',
        finalValue: '1',
      },
    },
    {
      id: 'ch11-q4',
      number: 4,
      title: 'Carry-Lookahead Generate & Propagate Bits',
      category: 'Fast Adders',
      prompt:
        'In a 4-bit Carry-Lookahead Adder (CLA), inputs are `A = 1101_2` and `B = 1011_2`. What is the 4-bit Carry Generate vector `G[3:0] = A & B` written as a 4-bit binary string?',
      placeholder: 'e.g., 1001',
      expectedKeywords: ['1001'],
      acceptedAnswers: ['1001', '0b1001', '1001_2'],
      hint1: {
        title: 'Definition of Carry Generate G_i',
        nudge:
          'Bit stage i generates a carry independently of C_i if and only if both A_i = 1 and B_i = 1 (i.e., G_i = A_i & B_i).',
      },
      hint2: {
        title: 'Compute Bitwise AND of 1101_2 and 1011_2',
        skeleton: 'G_3 = 1&1, G_2 = 1&0, G_1 = 0&1, G_0 = 1&1.',
        latex: 'G = 1101_2 \\land 1011_2 = 1001_2',
      },
      fullSolution: {
        explanation:
          'The Carry Generate vector is simply the bitwise AND of A and B: G = 1101_2 & 1011_2 = 1001_2 (meaning bit 0 and bit 3 immediately generate carries in 1 gate delay).',
        latex: 'G_{3..0} = 1101_2 \\land 1011_2 = 1001_2',
        finalValue: '1001',
      },
    },
    {
      id: 'ch11-q5',
      number: 5,
      title: 'Barrel Shifter Multiplexer Depth',
      category: 'ALU Shifters',
      prompt:
        'A logarithmic Barrel Shifter shifts a 64-bit register by any shift amount `k` from `0` to `63` in a single clock cycle using cascaded layers of 2-to-1 multiplexers (where each layer shifts by a power of two: 1, 2, 4, 8, ...). How many layers of 2-to-1 MUXes are required for a 64-bit Barrel Shifter?',
      placeholder: 'Enter an integer',
      expectedKeywords: ['6'],
      acceptedAnswers: ['6', '6 layers'],
      hint1: {
        title: 'How Many Binary Bits Encode a Shift Count in [0, 63]?',
        nudge:
          'Each bit of the shift count controls one stage of 2-to-1 multiplexers (shifting by 2^0=1, 2^1=2, 2^2=4, ...). How many bits are needed to represent 0..63?',
      },
      hint2: {
        title: 'Compute log2(64)',
        skeleton: 'The number of MUX layers for an n-bit logarithmic barrel shifter is log_2(n).',
        latex: '\\text{Layers} = \\log_2(64) = 6 \\text{ (shifts of } 1, 2, 4, 8, 16, 32\\text{)}',
      },
      fullSolution: {
        explanation:
          'Any shift distance from 0 to 63 can be decomposed into a 6-bit binary number (32 + 16 + 8 + 4 + 2 + 1). Therefore, a 64-bit barrel shifter requires exactly log_2(64) = 6 layers of 2-to-1 multiplexers.',
        latex: '\\log_2(64) = 6',
        finalValue: '6',
      },
    },
    {
      id: 'ch11-q6',
      number: 6,
      title: 'Shift-and-Add Partial Product Count',
      category: 'Hardware Multiplication',
      prompt:
        'In a 4-bit Shift-and-Add binary multiplier computing `M × Q` where `M = 14` (`1110_2`) and `Q = 9` (`1001_2`), during how many of the 4 cycles does the multiplier actually perform a non-zero addition (`P <- P + M_shifted`), i.e., how many bits of `Q` are `1`? Also give the final decimal product (format: `2, 126` or `126`).',
      placeholder: 'e.g., 126',
      expectedKeywords: ['126'],
      acceptedAnswers: ['126', '2, 126', '2 additions, 126'],
      hint1: {
        title: 'Inspect the Binary Representation of Multiplier Q = 9',
        nudge:
          'Q = 9 = 1001_2 has 1s at bit 0 (2^0 = 1) and bit 3 (2^3 = 8). In Tab 2 of the lab, load M=14 and Q=9.',
        labActionLabel: 'Test M=14, Q=9 in Tab 2 (Shift-and-Add Multiplier)',
      },
      hint2: {
        title: 'Sum the Gated Shifted Multiplicands',
        skeleton: 'P = (14 << 0) + (14 << 3) = 14 + 112.',
        latex: '14 \\times 9 = 14 \\times (2^3 + 2^0) = 112 + 14 = 126',
      },
      fullSolution: {
        explanation:
          'Because Q = 9 = 1001_2 has two 1-bits (at i=0 and i=3), the Shift-and-Add multiplier adds M << 0 (14) on cycle 0 and M << 3 (112) on cycle 3, skipping additions on cycles 1 and 2, for a final product of 14 + 112 = 126.',
        latex: '14 \\times 9 = (14 \\ll 0) + (14 \\ll 3) = 14 + 112 = 126',
        finalValue: '126',
      },
    },
  ],
  miniProject: {
    title: 'Flag-Accurate 8-Bit CPU ALU & Bitwise Multiplier Engine',
    tagline:
      'Build a cycle-accurate 8-bit ALU and Shift-and-Add hardware multiplier using only bitwise gate primitives, and verify edge-case status flags (Z, N, C, V) and SIMD color saturation.',
    overview:
      'In this mini-project, you will implement an 8-bit CPU Arithmetic Logic Unit that computes `ADD`, `SUB`, `AND`, `OR`, `XOR`, and signed `SLT` strictly from gate-level full-adder equations, outputs exact `Z, N, C, V` status flags, and uses the ALU to drive both a 4-bit Shift-and-Add binary multiplier and an 8-bit SIMD saturating pixel adder.',
    specifications: [
      'Implement `alu_exec(A, B, op)` supporting `ADD`, `SUB`, `AND`, `OR`, `XOR`, and `SLT` using the conditional XOR inverter (`B_i ^ Sub`) and `Cin = Sub` unification rule.',
      'Compute all four hardware status flags: `Z` (all result bits zero), `N` (MSB of result), `C` (carry-out of bit 7), and `V = C_in_MSB ^ C_out_MSB`.',
      'Implement signed `SLT` as `N_adder ^ V` so comparisons like `-100 < 50` return `1` even when `A - B` overflows 8-bit signed bounds.',
      'Implement `shift_add_mul(M, Q)` to multiply two 4-bit unsigned integers using only bitwise shifts, bit masking, and calls to `alu_exec(..., "ADD")`.',
    ],
    cppStarterCode: `#include <iostream>
#include <cstdint>
#include <string>

struct ALUOut {
    uint8_t R;
    int Z, N, C, V;
};

ALUOut alu_exec(uint8_t A, uint8_t B, const std::string& op) {
    int sub = (op == "SUB" || op == "SLT") ? 1 : 0;
    int carry = sub;
    int c7 = 0, c8 = 0;
    uint8_t sum = 0;

    for (int i = 0; i < 8; ++i) {
        if (i == 7) c7 = carry;
        int ai = (A >> i) & 1;
        int bi = ((B >> i) & 1) ^ sub;
        int si = ai ^ bi ^ carry;
        carry = (ai & bi) | ((ai ^ bi) & carry);
        sum |= static_cast<uint8_t>(si << i);
    }
    c8 = carry;
    int v = c7 ^ c8;
    int n_sum = (sum >> 7) & 1;

    uint8_t r = 0;
    if (op == "ADD" || op == "SUB") r = sum;
    else if (op == "AND") r = A & B;
    else if (op == "OR")  r = A | B;
    else if (op == "XOR") r = A ^ B;
    else if (op == "SLT") r = static_cast<uint8_t>(n_sum ^ v);

    int z = (r == 0) ? 1 : 0;
    int n = (r >> 7) & 1;
    int c = (op == "ADD" || op == "SUB" || op == "SLT") ? c8 : 0;
    return {r, z, n, c, v};
}

int main() {
    auto t1 = alu_exec(127, 1, "ADD");
    std::cout << "TEST 1 (127+1): R=" << (int)t1.R
              << " Z=" << t1.Z << " N=" << t1.N << " C=" << t1.C << " V=" << t1.V << "\\n";
    return 0;
}`,
    pythonStarterCode: `def alu_exec(A: int, B: int, op: str) -> dict:
    A &= 0xFF
    B &= 0xFF
    sub = 1 if op in ("SUB", "SLT") else 0
    carry = sub
    c7 = 0
    sum_val = 0

    for i in range(8):
        if i == 7:
            c7 = carry
        ai = (A >> i) & 1
        bi = ((B >> i) & 1) ^ sub
        si = ai ^ bi ^ carry
        carry = (ai & bi) | ((ai ^ bi) & carry)
        sum_val |= (si << i)

    c8 = carry
    v = c7 ^ c8
    n_sum = (sum_val >> 7) & 1

    if op in ("ADD", "SUB"):
        r = sum_val
    elif op == "AND":
        r = A & B
    elif op == "OR":
        r = A | B
    elif op == "XOR":
        r = A ^ B
    elif op == "SLT":
        r = n_sum ^ v
    else:
        r = 0

    return {
        "R": r,
        "Z": 1 if r == 0 else 0,
        "N": (r >> 7) & 1,
        "C": c8 if op in ("ADD", "SUB", "SLT") else 0,
        "V": v,
    }

print("TEST 1 (127+1):", alu_exec(127, 1, "ADD"))
print("TEST 2 (42-42):", alu_exec(42, 42, "SUB"))
print("TEST 3 (-100 < 50 SLT):", alu_exec(156, 50, "SLT"))`,
    testCases: [
      {
        id: 'ch11-tc1',
        input: 'A = 127 (0x7F), B = 1 (0x01), ALUOp = ADD',
        expectedOutput: 'R = 128 (0x80 / -128 signed), Z = 0, N = 1, C = 0, V = 1',
        rationale:
          'Verifies that adding two positive signed 8-bit numbers across the +127 boundary sets Signed Overflow (V = 1) while Unsigned Carry remains 0.',
      },
      {
        id: 'ch11-tc2',
        input: 'A = 42 (0x2A), B = 42 (0x2A), ALUOp = SUB',
        expectedOutput: 'R = 0 (0x00), Z = 1, N = 0, C = 1, V = 0',
        rationale:
          'Verifies Two\'s Complement subtraction via A + ~B + 1 produces zero result (Z = 1) and Carry-Out C = 1 (no unsigned borrow).',
      },
      {
        id: 'ch11-tc3',
        input: 'A = 156 (-100 signed), B = 50 (+50 signed), ALUOp = SLT',
        expectedOutput: 'R = 1, Z = 0, N = 0, C = 1, V = 1',
        rationale:
          'Verifies that SLT evaluates N_adder ^ V (0 ^ 1 = 1) so signed overflow during -100 - 50 = -150 does not invert the comparison result.',
      },
      {
        id: 'ch11-tc4',
        input: 'Shift-and-Add Multiplier: M = 11 (1011_2), Q = 13 (1101_2)',
        expectedOutput: 'Product P = 143 (10001111_2 = 0x8F)',
        rationale:
          'Verifies 4-cycle conditional shift-and-add accumulation (11 + 0 + 44 + 88 = 143).',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch11-chk1',
        label: 'XOR Inverter + Cin = 1 Unification',
        verificationDetail:
          'Confirm subtraction uses the exact same adder loop as addition by inverting B with `B_i ^ Sub` and initializing `carry = Sub`.',
      },
      {
        id: 'ch11-chk2',
        label: 'Signed Overflow Flag V = C_7 ^ C_8',
        verificationDetail:
          'Confirm V is computed as the XOR of the carry entering the MSB and the carry exiting the MSB.',
      },
      {
        id: 'ch11-chk3',
        label: 'Overflow-Safe SLT (N ^ V)',
        verificationDetail:
          'Confirm SLT returns 1 whenever A < B in signed Two\'s Complement, even when A - B overflows [-128, +127].',
      },
      {
        id: 'ch11-chk4',
        label: '4-Bit Shift-and-Add Multiplier Accuracy',
        verificationDetail:
          'Confirm all 16 pairs of 4-bit inputs M, Q in [0..15] match M * Q without using the built-in `*` operator.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 11 Boss Gate: The Silicon ALU Architect',
    examinerPersona:
      'You are Chief ALU Microarchitect Dr. Vance. You test whether the student truly understands gate-level Two\'s Complement subtraction (`A + ~B + 1`), the independence of Unsigned Carry (`C`) vs. Signed Overflow (`V = C_{n-1} ^ C_n`), why `SLT` requires `N ^ V`, and how Carry-Lookahead Adders break the $O(n)$ ripple chain.',
    syllabusTopics: [
      '1-bit ALU slice design with parallel AND/OR/XOR/Adder units and an ALUOp output multiplexer',
      'Two\'s Complement subtraction in hardware via XOR conditional inverter (`B ^ Sub`) and LSB `Cin = Sub`',
      'Gate-level derivation of the 4 status flags: Zero (`Z`), Negative (`N`), Unsigned Carry-Out (`C`), and Signed Overflow (`V = C_{n-1} ^ C_n`)',
      'Signed Set-Less-Than (`SLT = N ^ V`) under signed overflow conditions',
      'Carry-Lookahead Adder (CLA) Generate (`G_i = A_i & B_i`) and Propagate (`P_i = A_i ^ B_i`) equations',
      'Logarithmic Barrel Shifters (`log_2 n` MUX stages) and Shift-and-Add binary multiplication',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask a deep conceptual question explaining WHY `V = C_{n-1} ^ C_n` detects signed overflow and why signed comparison (`A < B` via `A - B`) must check `N ^ V` instead of `N` alone (or why `C` and `V` are completely independent flags).',
      q2CalculationFocus:
        'Give two specific unseen 8-bit binary/hex numbers (different from 127+1, 255+1, 35-50, and 100+50) and ask the student to compute the 8-bit ALU result (`ADD` or `SUB`) and all four flags `Z, N, C, V`, OR ask them to compute the Carry-Lookahead `G[3:0]`, `P[3:0]`, and `C_1..C_4` for two unseen 4-bit inputs.',
      q3AppliedScenarioFocus:
        'Present a real-world systems or visual-computing scenario—such as implementing saturating 8-bit RGB addition (`PADDUSB`) using an ALU status flag + MUX, or diagnosing an integer-overflow security bug / assembly conditional jump (`JL` vs. `JB`) after a `CMP` instruction.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly explains how carries into/out of the sign bit relate to same-sign overflow, or how overflow flips the sign bit N so `N ^ V` restores the true signed ordering.',
      'Award full credit on Q2 if the binary result and the 4 status flags (Z, N, C, V) or CLA carries are calculated accurately.',
      'Award full credit on Q3 if the student correctly identifies which hardware flag (`C` for unsigned saturation/borrow vs. `V` and `N ^ V` for signed comparison) solves the applied scenario.',
    ],
  },
};
