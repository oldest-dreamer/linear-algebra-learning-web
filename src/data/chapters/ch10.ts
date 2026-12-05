import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch10Content: ChapterContent = {
  meta: getChapterMeta(10)!,
  overview:
    'Welcome to Step 2 of Track A (Hardware, Assembly & Engines)! In Step 1 you mastered binary two\'s complement arithmetic, Boolean algebra, set mappings, induction, and graphs. Now we cross the physical boundary from abstract mathematics into real silicon hardware: how field-effect transistors (MOSFETs) act as nanoscopic voltage-controlled switches, how CMOS transistor pairs form physical logic gates (NOT, NAND, NOR, AND, OR, XOR), why Combinational Circuits have zero memory, how Half-Adders and Full-Adders physically add binary bits, how chaining them into an N-bit Ripple-Carry Adder introduces critical-path gate delay that bottlenecks CPU clock speed, and how Multiplexers (MUX) and Decoders route data across processor buses.',
  learningObjectives: [
    'Explain how nMOS and pMOS transistors operate as complementary voltage-controlled switches (0V = Logic 0, Vdd = Logic 1) to build physical CMOS NOT, NAND, and NOR gates, and why Combinational Circuits are strictly memoryless.',
    'Design and verify a Half-Adder (Sum = A xor B, Carry = A . B) and a Full-Adder (Sum = A xor B xor Cin, Cout = A.B + Cin.(A xor B)) from truth tables and logic gates.',
    'Chain Full-Adders into an N-bit Ripple-Carry Adder, calculate worst-case critical-path propagation delay (2N gate delays), detect unsigned Carry-Out vs. signed Two\'s Complement Overflow (V = C_{N-1} xor C_N), and explain Carry-Lookahead (Generate/Propagate) intuition.',
    'Construct 2-to-1 and 4-to-1 Multiplexers (MUX) as hardware data selectors and K-to-2^K Decoders as one-hot address selectors inside a CPU register file and ALU.'
  ],
  sections: [
    {
      id: 'ch10-sec01',
      title: '1. From Boolean Algebra to Silicon: CMOS Transistors & Combinational Logic',
      summary: 'How billions of complementary nMOS and pMOS switches turn 0V and Vdd voltages into physical Boolean logic gates with zero memory.',
      paragraphs: [
        'In Chapter 2 we treated `0` and `1` as abstract truth values. Inside a modern Intel, AMD, or Apple M-series processor, `0` and `1` are physical electrical voltages on copper and cobalt nanowires: roughly $0\\text{ Volts}$ (Ground / `GND`) represents Logic `0`, and the supply voltage $V_{\\text{dd}} \\approx 0.75\\text{V}\\text{–}1.1\\text{V}$ represents Logic `1`. The fundamental building block that switches these voltages is the MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor), which acts like an electrically controlled water valve with three terminals: Gate, Source, and Drain.',
        'Modern chips use CMOS (Complementary MOS) technology, pairing two opposite types of transistors: (1) an **nMOS transistor** conducts (closes the switch) when its Gate input is HIGH (`1`) and pulls the output down to Ground (`0`); (2) a **pMOS transistor** conducts when its Gate input is LOW (`0`) and pulls the output up to $V_{\\text{dd}}$ (`1`). Pairing one pMOS on top and one nMOS on the bottom forms a physical CMOS Inverter (`NOT` gate). Placing nMOS transistors in series and pMOS in parallel naturally forms a **NAND gate** (4 transistors)—which is why `NAND` and `NOR` are the native, fastest primitive gates in physical silicon, and an `AND` gate is actually built as a `NAND` followed by a `NOT`!',
        'A digital circuit is classified as a **Combinational Circuit** if its outputs at any instant are a pure function ONLY of its present inputs: $Y = F(X_1, \\dots, X_n)$. Combinational circuits contain no feedback loops and zero memory elements (no latches or flip-flops, which we will build in Chapter 11). However, physical transistors do not switch in zero picoseconds: each gate has a small **Propagation Delay** $t_{\\text{pd}}$ (typically $5\\text{–}20\\text{ picoseconds}$). The longest chain of gates from any input to any output is called the **Critical Path**, and the total delay along that path dictates how fast you can tick the CPU clock!'
      ],
      keyFormulas: [
        {
          label: 'Combinational Circuit Functional Invariant & Critical Path Delay',
          latex: '\\vec{Y}(t) = \\vec{F}\\big(\\vec{X}(t - t_{\\text{pd}})\\big), \\qquad t_{\\text{critical}} = \\max_{\\text{paths } p} \\sum_{g \\in p} t_{\\text{pd}}(g)',
          explanation: 'Combinational outputs depend solely on current inputs after settling through the worst-case critical-path gate delay.'
        },
        {
          label: 'Universal NAND Gate Equivalences (CMOS Native Silicon)',
          latex: '\\overline{A} = \\overline{A \\cdot A}, \\qquad A \\cdot B = \\overline{(\\overline{A \\cdot B})}, \\qquad A + B = \\overline{\\overline{A} \\cdot \\overline{B}}',
          explanation: 'Every Boolean circuit (AND, OR, NOT, XOR, Adders, MUX) can be fabricated entirely out of 2-input CMOS NAND gates.'
        }
      ],
      realWorldCallout: {
        domain: 'CPU Clock Frequency Limits (Why 5 GHz Means a 200-Picosecond Budget)',
        headline: 'At 5 GHz, Signals Have Only 200 Picoseconds to Cross All Logic Gates',
        body: 'A processor running at 5.0 GHz executes 5 billion clock cycles per second—meaning each clock cycle lasts just 200 picoseconds (0.2 nanoseconds)! Every combinational circuit between two pipeline registers (like an ALU adder or shifter) must finish propagating its signal along its entire critical path within that 200 ps window.'
      }
    },
    {
      id: 'ch10-sec02',
      title: '2. Binary Arithmetic in Silicon: The Half-Adder & Full-Adder',
      summary: 'Turning the 4-row and 8-row binary addition truth tables into concrete XOR, AND, and OR gate schematics.',
      paragraphs: [
        'How does a CPU execute `c = a + b` in hardware? Start with the simplest building block: adding two single bits $A \\in \\{0, 1\\}$ and $B \\in \\{0, 1\\}$. Listing the four possibilities ($0+0=00_2$, $0+1=01_2$, $1+0=01_2$, $1+1=10_2$), we see that the 1-bit Sum output is `1` when $A$ and $B$ differ ($\\text{Sum} = A \\oplus B$, an `XOR` gate), and the Carry output is `1` only when both $A$ and $B$ are `1` ($\\text{Carry} = A \\cdot B$, an `AND` gate). This 2-gate circuit is called a **Half-Adder**.',
        'Why is a Half-Adder only "half" of what we need for multi-bit addition? Because as soon as you move from Column 0 (the least significant bit) to Column 1, 2, or 3, you have THREE bits to add together in that column: bit $A_i$, bit $B_i$, AND the incoming carry $C_{\\text{in}}$ rippled over from the column to the right! A circuit that adds three 1-bit inputs $(A, B, C_{\\text{in}})$ and produces a 2-bit result $(C_{\\text{out}}, \\text{Sum})$ is called a **Full-Adder**.',
        'Look at how cleanly a Full-Adder snaps together from two Half-Adders and one `OR` gate: First, Half-Adder 1 adds $A$ and $B$ to produce partial sum $P = A \\oplus B$ (called Carry Propagate) and partial carry $G = A \\cdot B$ (called Carry Generate). Second, Half-Adder 2 adds $P$ and $C_{\\text{in}}$ to produce the final $\\text{Sum} = (A \\oplus B) \\oplus C_{\\text{in}}$ and a second carry $(A \\oplus B) \\cdot C_{\\text{in}}$. Finally, an `OR` gate combines the two carry paths: $C_{\\text{out}} = (A \\cdot B) + C_{\\text{in}} \\cdot (A \\oplus B)$. In words: a column outputs a carry either if it **Generates** a carry on its own ($A=1, B=1$) OR if it **Propagates** an incoming carry ($C_{\\text{in}}=1$ and $A \\oplus B = 1$)!'
      ],
      keyFormulas: [
        {
          label: 'Half-Adder Equations (2 Inputs: A, B)',
          latex: '\\text{Sum} = A \\oplus B, \\qquad C_{\\text{out}} = A \\cdot B',
          explanation: 'One XOR gate and one AND gate add two bits with no carry-in.'
        },
        {
          label: 'Full-Adder Equations (3 Inputs: A, B, Cin)',
          latex: '\\text{Sum} = A \\oplus B \\oplus C_{\\text{in}}, \\qquad C_{\\text{out}} = \\underbrace{(A \\cdot B)}_{G\\text{ (Generate)}} + C_{\\text{in}} \\cdot \\underbrace{(A \\oplus B)}_{P\\text{ (Propagate)}} = AB + AC_{\\text{in}} + BC_{\\text{in}}',
          explanation: 'Sum is the 3-way odd-parity XOR; Carry-Out is the 3-way majority function (1 whenever at least two of A, B, Cin are 1).'
        }
      ],
      realWorldCallout: {
        domain: 'Hardware Add-Subtractor Unification (Two\'s Complement Subtraction via XOR)',
        headline: 'A CPU Does Not Have a Separate Subtractor Circuit—It Uses XOR Invert + Cin=1!',
        body: 'Recall from Chapter 1 that A - B = A + (~B) + 1 in Two\'s Complement. Instead of building a separate subtractor circuit, a CPU ALU feeds a control wire `SUB` into an XOR gate on each B input (`B_i ^ SUB`) and into the initial carry-in (`C_0 = SUB`). When `SUB = 0`, the adder computes A + B; when `SUB = 1`, the XOR gates invert every bit of B and set C_0 = 1, computing A + (~B) + 1 = A - B with the exact same Full-Adders!'
      },
      interactivePrompt: 'In the Combinational Circuit Lab above, select "1. Half-Adder" and "2. Full-Adder", click the input switches A, B, and Cin, and turn ON the Gate Equation Hint to trace the Generate (G) and Propagate (P) paths.'
    },
    {
      id: 'ch10-sec03',
      title: '3. N-Bit Ripple-Carry Adders, Propagation Delay & Overflow Detection',
      summary: 'Chaining Full-Adders into an ALU word adder, measuring why carry ripples bottleneck clock speed, and catching signed overflow with a single XOR gate.',
      paragraphs: [
        'Once you have a 1-bit Full-Adder (FA), building an $N$-bit binary adder (for $N = 4, 8, 32, \\text{ or } 64$ bits) is immediate: wire $N$ Full-Adders side-by-side in a chain so that the carry-out $C_1$ of Stage 0 (LSB) feeds into the carry-in of Stage 1, $C_2$ feeds into Stage 2, and so on up to the most significant bit Stage $N-1$, which outputs the final carry $C_N$. This architecture is called an **$N$-Bit Ripple-Carry Adder (RCA)**.',
        'How does hardware detect overflow in an $N$-bit Ripple-Carry Adder? There are two distinct hardware flags in the x86-64 `RFLAGS` register (which we will program in Chapter 12): (1) The **Carry Flag (`CF`)** is simply the final carry-out $C_N$, which flags **Unsigned Overflow** (when $A + B \\ge 2^N$); and (2) The **Overflow Flag (`OF` / `V`)** flags **Signed Two\'s Complement Overflow** (when adding two positive numbers yields a negative sign bit, or adding two negative numbers yields a positive sign bit). Remarkably, signed overflow happens if and only if the carry INTO the sign bit ($C_{N-1}$) differs from the carry OUT OF the sign bit ($C_N$): $V = C_{N-1} \\oplus C_N$!',
        'Now look at the performance bottleneck of a Ripple-Carry Adder: even though all $N$ bits $A_i, B_i$ arrive at time $t = 0$, Stage $N-1$ cannot compute its true sum $S_{N-1}$ or carry $C_N$ until the carry domino ripples sequentially through Stage $0 \\to 1 \\to 2 \\to \\dots \\to N-1$. Since each Full-Adder carry path takes $2$ gate delays (`AND` then `OR` once $P_i, G_i$ are ready after $1$ `XOR` delay), an $N$-bit Ripple-Carry Adder has an $O(N)$ critical-path delay of roughly $2N$ gate delays ($128$ gate delays for a 64-bit adder!). Modern 64-bit CPUs overcome this linear delay using a **Carry-Lookahead Adder (CLA)**, which expands the recurrence $C_{i+1} = G_i + P_i C_i$ in a parallel tree of `AND`/`OR` gates to compute all 64 carries in $O(\\log_2 N)$ time!'
      ],
      keyFormulas: [
        {
          label: 'Ripple-Carry Recurrence & Critical-Path Gate Delay',
          latex: 'C_{i+1} = G_i + P_i C_i \\quad (i = 0, \\dots, N-1), \\qquad T_{\\text{RCA}}(N) = \\Theta(N) \\approx (2N + 1)\\,\\tau_{\\text{gate}}',
          explanation: 'Each stage adds 2 gate delays along the carry chain; Carry-Lookahead trees reduce this from O(N) to O(log2 N).'
        },
        {
          label: 'Hardware Unsigned Carry Flag (CF) vs. Signed Overflow Flag (OF)',
          latex: '\\text{CF} = C_N \\; (\\text{Unsigned Overflow}), \\qquad \\text{OF} = C_{N-1} \\oplus C_N \\; (\\text{Signed 2\'s Complement Overflow})',
          explanation: 'A single XOR gate comparing the carry into the MSB (C_{N-1}) and carry out of the MSB (C_N) detects signed overflow.'
        }
      ],
      realWorldCallout: {
        domain: 'x86-64 ALU Carry-Lookahead Trees (Kogge-Stone Parallel Prefix Adders)',
        headline: 'How a 64-Bit CPU Adds Two 64-Bit Registers in a Single Clock Cycle',
        body: 'If an AMD Zen 5 or Intel Core Ultra CPU used a naive 64-bit Ripple-Carry Adder, waiting for 64 sequential carry ripples would limit clock speeds to a fraction of a gigahertz. Instead, high-speed ALUs use parallel-prefix Carry-Lookahead trees (like Kogge-Stone adders) that precompute Generate/Propagate blocks across pairs, quads, bytes, and words in just log2(64) = 6 levels of logic!'
      },
      interactivePrompt: 'Select "3. 4-Bit Ripple-Carry" in the Combinational Circuit Lab above, set A = 0111 (+7) and B = 0001 (+1), and watch the carry ripple into bit 3 (C3=1, C4=0) to trigger the Signed Two\'s Complement Overflow alert (V = C3 ⊕ C4 = 1)!'
    },
    {
      id: 'ch10-sec04',
      title: '4. Routing Data in Hardware: Multiplexers (MUX) & Decoders',
      summary: 'How a CPU uses Multiplexers as hardware switch statements and Decoders as one-hot address selectors.',
      paragraphs: [
        'Adding numbers is only half of an ALU\'s job—a processor also needs traffic switches to route data between registers, immediate constants, and functional units. The universal hardware switch is the **Multiplexer (MUX)**, also called a Data Selector. A **$2^k$-to-1 MUX** takes $2^k$ data input wires ($D_0, D_1, \\dots, D_{2^k-1}$) and $k$ binary **Select wires** ($S_{k-1}, \\dots, S_0$), and routes the single data input whose index matches the binary number $(S_{k-1}\\dots S_0)_2$ out to the output wire $Y$.',
        'For a **2-to-1 MUX** with inputs $D_0, D_1$ and 1 select bit $S$, when $S = 0$ the output is $Y = D_0$, and when $S = 1$ the output is $Y = D_1$. Its Boolean equation is $Y = \\overline{S}\\,D_0 + S\\,D_1$. Scaling up to a **4-to-1 MUX** with 4 data inputs ($D_0, D_1, D_2, D_3$) and 2 select bits ($S_1, S_0$), each data input $D_i$ is ANDed with the minterm of its 2-bit address and summed through a 4-input `OR` gate: $Y = \\overline{S_1}\\,\\overline{S_0}D_0 + \\overline{S_1}S_0 D_1 + S_1\\overline{S_0}D_2 + S_1 S_0 D_3$.',
        'The mirror twin of a Multiplexer is a **$k$-to-$2^k$ Decoder**: it takes a $k$-bit binary address $(A_{k-1}\\dots A_0)_2$ and activates (`1`) **exactly one** of its $2^k$ output lines ($O_0, \\dots, O_{2^k-1}$) while holding all other $2^k - 1$ output lines at `0` (a **One-Hot** encoding). Whenever a CPU reads register `R5` out of 16 registers (`0101_2`) or selects row 4,096 in a RAM chip, a hardware Decoder converts that compact binary address into a single active enable wire!'
      ],
      keyFormulas: [
        {
          label: '2-to-1 and 4-to-1 Multiplexer (MUX) Boolean Equations',
          latex: 'Y_{2:1} = \\overline{S}\\,D_0 + S\\,D_1, \\qquad Y_{4:1} = \\overline{S_1}\\,\\overline{S_0}D_0 + \\overline{S_1}S_0 D_1 + S_1\\overline{S_0}D_2 + S_1 S_0 D_3',
          explanation: 'The k select bits enable exactly one AND gate corresponding to the chosen input channel D_i.'
        },
        {
          label: '2-to-4 One-Hot Decoder Equations',
          latex: 'O_0 = \\overline{A_1}\\,\\overline{A_0}, \\qquad O_1 = \\overline{A_1}A_0, \\qquad O_2 = A_1\\overline{A_0}, \\qquad O_3 = A_1 A_0',
          explanation: 'Exactly one output line O_i equals 1 for any 2-bit input address (A1, A0).'
        }
      ],
      realWorldCallout: {
        domain: 'CPU ALU Opcode Selection & FPGA Lookup Tables (LUTs)',
        headline: 'A Multiplexer with Hardwired 0/1 Data Inputs Is a Universal Logic Gate (FPGA LUT)!',
        body: 'In a Field-Programmable Gate Array (FPGA), there are no fixed AND or XOR gates—instead, an FPGA consists of millions of small Multiplexers called Lookup Tables (LUTs). By wiring the truth table outputs (0s and 1s) into the D0..D3 inputs of a 4-to-1 MUX and wiring variables (A, B) into the Select lines (S1, S0), a single 4-to-1 MUX can instantaneously become ANY 2-input logic gate!'
      },
      interactivePrompt: 'Switch to "4. 4-to-1 MUX" in the Combinational Circuit Lab above and toggle S1 and S0 at the bottom of the trapezoid to watch the yellow active datapath switch between D0, D1, D2, and D3.'
    }
  ],
  workedExamples: [
    {
      id: 'ch10-ex01',
      title: 'Deriving Full-Adder Sum and Carry-Out from Its 8-Row Truth Table',
      sourceStyle: 'MIT 6.004 / Digital Design Canonical SOP Derivation',
      problemStatement:
        'List the minterm rows $(A, B, C_{\\text{in}})$ of the 8-row Full-Adder truth table where $C_{\\text{out}} = 1$, write the Canonical Sum-of-Products (SOP) expression for $C_{\\text{out}}$, and simplify it algebraically to prove $C_{\\text{out}} = AB + C_{\\text{in}}(A \\oplus B)$.',
      givenData: [
        'Inputs: $A, B, C_{\\text{in}} \\in \\{0, 1\\}$',
        '$C_{\\text{out}} = 1$ whenever the integer sum $A + B + C_{\\text{in}} \\ge 2$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Identify the Four Truth-Table Rows Where A + B + Cin >= 2',
          explanation:
            'Out of the $2^3 = 8$ input rows, exactly 4 rows have at least two `1`s: $(0,1,1)$, $(1,0,1)$, $(1,1,0)$, and $(1,1,1)$.',
          latex: 'C_{\\text{out}} = \\overline{A}BC_{\\text{in}} + A\\overline{B}C_{\\text{in}} + AB\\overline{C_{\\text{in}}} + ABC_{\\text{in}}'
        },
        {
          stepTitle: 'Step 2 — Factor Cin Out of the First Two Terms and AB Out of the Last Two Terms',
          explanation:
            'Group the first two minterms by $C_{\\text{in}}$ and the last two minterms by $AB$.',
          latex: 'C_{\\text{out}} = C_{\\text{in}}(\\overline{A}B + A\\overline{B}) + AB(\\overline{C_{\\text{in}}} + C_{\\text{in}})'
        },
        {
          stepTitle: 'Step 3 — Apply Complement Law and XOR Definition',
          explanation:
            'Recognize that $\\overline{A}B + A\\overline{B} = A \\oplus B$ and $\\overline{C_{\\text{in}}} + C_{\\text{in}} = 1$.',
          latex: 'C_{\\text{out}} = AB + C_{\\text{in}}(A \\oplus B)'
        }
      ],
      finalAnswer: 'Cout = AB + Cin(A xor B) (or equivalently majority form AB + ACin + BCin).',
      takeaway: 'Factoring Cout as AB + Cin(A xor B) lets the hardware reuse the A xor B gate already computed by the first Half-Adder!'
    },
    {
      id: 'ch10-ex02',
      title: 'Tracing a 4-Bit Ripple-Carry Adder & Detecting Signed Overflow',
      sourceStyle: 'Computer Architecture ALU Datapath Trace',
      problemStatement:
        'Trace the addition of two 4-bit binary numbers $A = 0110_2$ ($+6$) and $B = 0101_2$ ($+5$) with initial carry $C_0 = 0$ through a 4-bit Ripple-Carry Adder. Find all internal carries $(C_1, C_2, C_3, C_4)$, the 4-bit Sum $S_3 S_2 S_1 S_0$, the unsigned Carry Flag $\\text{CF} = C_4$, and the signed Overflow Flag $\\text{OF} = C_3 \\oplus C_4$.',
      givenData: [
        '$A_3 A_2 A_1 A_0 = 0110_2$, $B_3 B_2 B_1 B_0 = 0101_2$, $C_0 = 0$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Trace Bit 0 (LSB) and Bit 1',
          explanation:
            'Bit 0: $A_0=0, B_0=1, C_0=0 \\implies S_0 = 1,\\; C_1 = 0$. Bit 1: $A_1=1, B_1=0, C_1=0 \\implies S_1 = 1,\\; C_2 = 0$.',
          latex: 'S_0 = 1,\\; C_1 = 0, \\qquad S_1 = 1,\\; C_2 = 0'
        },
        {
          stepTitle: 'Step 2 — Trace Bit 2 and Bit 3 (MSB Sign Bit)',
          explanation:
            'Bit 2: $A_2=1, B_2=1, C_2=0 \\implies S_2 = 0,\\; C_3 = 1$ (carry generated into the sign bit!). Bit 3: $A_3=0, B_3=0, C_3=1 \\implies S_3 = 1,\\; C_4 = 0$.',
          latex: 'S_2 = 0,\\; C_3 = 1, \\qquad S_3 = 1,\\; C_4 = 0 \\implies S_3 S_2 S_1 S_0 = 1011_2'
        },
        {
          stepTitle: 'Step 3 — Evaluate Unsigned CF and Signed OF Flags',
          explanation:
            'Unsigned: $6 + 5 = 11 \\le 15$, so $\\text{CF} = C_4 = 0$ (valid unsigned result). Signed 4-bit range is $[-8, +7]$: $1011_2 = -5$, and $\\text{OF} = C_3 \\oplus C_4 = 1 \\oplus 0 = 1$!',
          latex: '\\text{CF} = C_4 = 0, \\qquad \\text{OF} = C_3 \\oplus C_4 = 1 \\oplus 0 = 1 \\; (\\text{Signed Overflow!})'
        }
      ],
      finalAnswer: 'Sum = 1011_2 (11 unsigned, -5 signed), Carries (C1,C2,C3,C4) = (0,0,1,0), CF = 0, OF = 1.',
      takeaway: 'The exact same 4 Full-Adders simultaneously perform unsigned and signed addition—only the interpretation flag (CF vs. OF = C3 xor C4) differs!'
    },
    {
      id: 'ch10-ex03',
      title: 'Calculating Worst-Case Critical-Path Delay in a 32-Bit Ripple-Carry Adder',
      sourceStyle: 'VLSI Timing & Clock Frequency Analysis',
      problemStatement:
        'Suppose every primitive gate (`XOR`, `AND`, `OR`) in a 32-bit Ripple-Carry Adder has a propagation delay of $\\tau = 15\\text{ ps}$. At $t = 0$, all input bits $A_{31..0}, B_{31..0}$ are applied simultaneously, so every stage computes $P_i = A_i \\oplus B_i$ and $G_i = A_i \\cdot B_i$ in parallel during the first $1\\tau = 15\\text{ ps}$. Each Full-Adder carry stage $C_{i+1} = G_i + P_i C_i$ then takes $2\\tau$ (`AND` then `OR`) to ripple to the next stage. How many picoseconds does it take for the final carry $C_{32}$ to stabilize?',
      givenData: [
        'Number of bits $N = 32$',
        'Parallel setup time for all $P_i, G_i$: $1\\tau$',
        'Carry ripple delay per stage: $2\\tau$ across $32$ stages, where $\\tau = 15\\text{ ps}$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Count Total Gate Delays Along the Critical Carry Path',
          explanation:
            'After $1\\tau$ to form $P_i$ and $G_i$ across all 32 stages in parallel, the carry must ripple through $32$ sequential stages of $2\\tau$ each.',
          latex: 'N_{\\text{gates}} = 1 + 2(32) = 65\\text{ gate delays}'
        },
        {
          stepTitle: 'Step 2 — Multiply by 15 ps per Gate Delay',
          explanation:
            'Multiply $65$ gate delays by $\\tau = 15\\text{ ps}$.',
          latex: 't_{\\text{critical}} = 65 \\times 15\\text{ ps} = 975\\text{ ps} = 0.975\\text{ ns}'
        }
      ],
      finalAnswer: '65 gate delays = 975 picoseconds (limiting the adder alone to ~1.02 GHz).',
      takeaway: 'Notice that computing P_i and G_i happens in O(1) parallel time (1 gate delay); the entire 64-gate bottleneck comes from the sequential carry chain!'
    },
    {
      id: 'ch10-ex04',
      title: 'Implementing Any 2-Input Logic Gate Using a 4-to-1 Multiplexer (FPGA LUT)',
      sourceStyle: 'MIT 6.004 / FPGA Lookup Table Architecture',
      problemStatement:
        'A 4-to-1 Multiplexer has select inputs $(S_1, S_0)$ wired to Boolean variables $(A, B)$. What constant bits $(D_0, D_1, D_2, D_3) \\in \\{0, 1\\}^4$ should you wire into the 4 data channels so that the MUX output $Y$ computes the `XOR` function $Y = A \\oplus B$?',
      givenData: [
        'Select lines: $S_1 = A,\\; S_0 = B$',
        'Target truth table for $A \\oplus B$: $(0,0)\\to 0,\\; (0,1)\\to 1,\\; (1,0)\\to 1,\\; (1,1)\\to 0$'
      ],
      steps: [
        {
          stepTitle: 'Step 1 — Map Each (A, B) Row to Its Selected MUX Channel D_i',
          explanation:
            'When $(A,B) = (0,0)$, the MUX outputs $D_0$; when $(0,1)$, it outputs $D_1$; when $(1,0)$, it outputs $D_2$; when $(1,1)$, it outputs $D_3$.',
          latex: 'D_0 = 0 \\oplus 0 = 0, \\quad D_1 = 0 \\oplus 1 = 1, \\quad D_2 = 1 \\oplus 0 = 1, \\quad D_3 = 1 \\oplus 1 = 0'
        },
        {
          stepTitle: 'Step 2 — Verify the Resulting MUX Equation',
          explanation:
            'Substitute $(D_0, D_1, D_2, D_3) = (0, 1, 1, 0)$ into the 4-to-1 MUX formula.',
          latex: 'Y = \\overline{A}\\,\\overline{B}(0) + \\overline{A}B(1) + A\\overline{B}(1) + AB(0) = \\overline{A}B + A\\overline{B} = A \\oplus B'
        }
      ],
      finalAnswer: '(D0, D1, D2, D3) = (0, 1, 1, 0).',
      takeaway: 'Any 2-variable Boolean function can be programmed into a 4-to-1 MUX simply by loading its 4-bit truth-table column into (D0, D1, D2, D3)!'
    }
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Gate-Level 8-Bit Ripple-Carry Adder & 4-to-1 MUX Simulator (Zero + Operator!)',
      filename: 'combinational_alu.cpp',
      code: `#include <iostream>
#include <array>
#include <cstdint>

using Bit = uint8_t; // Strictly 0 or 1

// Primitive Logic Gates
constexpr Bit gateXOR(Bit a, Bit b) { return (a ^ b) & 1; }
constexpr Bit gateAND(Bit a, Bit b) { return (a & b) & 1; }
constexpr Bit gateOR (Bit a, Bit b) { return (a | b) & 1; }
constexpr Bit gateNOT(Bit a)        { return (~a) & 1; }

struct AdderBitOut { Bit sum; Bit cout; };

// 1-Bit Full-Adder built strictly from 2 XORs, 2 ANDs, and 1 OR gate
constexpr AdderBitOut fullAdder(Bit a, Bit b, Bit cin) {
    Bit p    = gateXOR(a, b);
    Bit g    = gateAND(a, b);
    Bit sum  = gateXOR(p, cin);
    Bit prop = gateAND(p, cin);
    Bit cout = gateOR(g, prop);
    return {sum, cout};
}

// 4-to-1 Multiplexer built strictly from NOT, AND, OR gates (no if/else or ternary!)
constexpr Bit mux4to1(Bit d0, Bit d1, Bit d2, Bit d3, Bit s1, Bit s0) {
    Bit ns1 = gateNOT(s1), ns0 = gateNOT(s0);
    Bit t0 = gateAND(gateAND(ns1, ns0), d0);
    Bit t1 = gateAND(gateAND(ns1, s0),  d1);
    Bit t2 = gateAND(gateAND(s1,  ns0), d2);
    Bit t3 = gateAND(gateAND(s1,  s0),  d3);
    return gateOR(gateOR(t0, t1), gateOR(t2, t3));
}

int main() {
    // Gate-level 8-bit Ripple-Carry Addition of 120 + 45 (without ever using '+')
    uint8_t A = 120, B = 45;
    Bit carry = 0, c6 = 0;
    uint8_t result = 0;

    for (int i = 0; i < 8; ++i) {
        Bit ai = (A >> i) & 1;
        Bit bi = (B >> i) & 1;
        auto [s, cout] = fullAdder(ai, bi, carry);
        result |= (s << i);
        if (i == 6) c6 = cout;
        carry = cout;
    }
    Bit signedOverflow = gateXOR(c6, carry);
    std::cout << "8-Bit Gate Adder: 120 + 45 = " << static_cast<int>(result)
              << " | CF=" << static_cast<int>(carry)
              << " | OF=" << static_cast<int>(signedOverflow) << "\\n";
    std::cout << "4-to-1 MUX (D=[1,0,1,1], S=10_2 -> D2): Y="
              << static_cast<int>(mux4to1(1, 0, 1, 1, 1, 0)) << "\\n";
    return 0;
}`,
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 combinational_alu.cpp -o combinational_alu',
      annotations: [
        {
          lines: '16-23',
          title: 'Gate-Level Full-Adder Construction',
          explanation: 'Computes Sum and Cout using only 5 primitive Boolean gates (2 XOR, 2 AND, 1 OR) without any arithmetic + operator.'
        },
        {
          lines: '26-33',
          title: 'Branchless Gate-Level 4-to-1 Multiplexer',
          explanation: 'Selects one of 4 inputs purely through Boolean minterm gating (ns1 & ns0 & d0) | ..., mirroring real silicon.'
        }
      ]
    },
    {
      language: 'python',
      label: 'Python 3.12 Gate-Level 8-Bit Adder-Subtractor, MUX & 2-to-4 Decoder',
      filename: 'combinational_alu.py',
      code: `def full_adder(a: int, b: int, cin: int) -> tuple[int, int]:
    """1-bit Full-Adder using only bitwise logic gates."""
    p = (a ^ b) & 1
    g = (a & b) & 1
    s = (p ^ cin) & 1
    cout = (g | (p & cin)) & 1
    return s, cout

def ripple_adder_8bit(a_byte: int, b_byte: int, sub_mode: int = 0) -> dict:
    """8-bit Adder/Subtractor: when sub_mode=1, computes A + (~B) + 1 = A - B."""
    carry = sub_mode & 1
    c6 = 0
    result = 0
    for i in range(8):
        ai = (a_byte >> i) & 1
        bi = ((b_byte >> i) & 1) ^ (sub_mode & 1)  # Invert B via XOR when sub_mode=1
        s, carry = full_adder(ai, bi, carry)
        result |= (s << i)
        if i == 6:
            c6 = carry
    return {
        "unsigned_result": result,
        "signed_result": result - 256 if result >= 128 else result,
        "CF": carry,
        "OF": c6 ^ carry,
    }

def decoder_2to4(a1: int, a0: int) -> tuple[int, int, int, int]:
    na1, na0 = (~a1) & 1, (~a0) & 1
    return (na1 & na0, na1 & a0, a1 & na0, a1 & a0)

if __name__ == "__main__":
    print("8-bit Add (100 + 50):", ripple_adder_8bit(100, 50, sub_mode=0))
    print("8-bit Sub (100 - 35):", ripple_adder_8bit(100, 35, sub_mode=1))
    print("2-to-4 Decoder (address 10_2 = 2):", decoder_2to4(1, 0))`,
      compilerNotes: 'Run with: python3 combinational_alu.py',
      annotations: [
        {
          lines: '9-26',
          title: 'Unified 8-Bit Adder-Subtractor via XOR Controlled Inversion',
          explanation: 'Feeding sub_mode into bi ^ sub_mode and initial carry = sub_mode turns the 8 Full-Adders into a two\'s complement subtractor.'
        },
        {
          lines: '28-30',
          title: 'One-Hot 2-to-4 Hardware Address Decoder',
          explanation: 'Outputs a 4-tuple with a single 1 at index 2*a1 + a0 and 0s everywhere else.'
        }
      ]
    }
  ],
  practiceQuestions: [
    {
      id: 'ch10-q01',
      number: 1,
      title: 'Full-Adder Sum and Carry-Out Evaluation',
      category: 'Half & Full Adders',
      prompt:
        'A 1-bit Full-Adder receives inputs $A = 1$, $B = 1$, and $C_{\\text{in}} = 1$. What are its output bits $(\\text{Sum},\\; C_{\\text{out}})$? Enter your answer as a pair like `(1, 1)`.',
      placeholder: 'e.g. (1, 1)',
      expectedKeywords: ['1', '1'],
      acceptedAnswers: ['(1, 1)', '(1,1)', '1, 1', '1,1', 'Sum=1, Cout=1'],
      hint1: {
        title: 'Hint 1 — Toggle A=1, B=1, Cin=1 in the Full-Adder Lab',
        nudge: 'Adding 1 + 1 + 1 in binary equals 3 in decimal, which is 11_2 in binary (Carry=1, Sum=1).',
        labActionLabel: 'Test Full-Adder in Lab'
      },
      hint2: {
        title: 'Hint 2 — Evaluate Sum = A xor B xor Cin and Cout = AB + Cin(A xor B)',
        skeleton: '$\\text{Sum} = 1 \\oplus 1 \\oplus 1 = ? \\quad C_{\\text{out}} = (1\\cdot 1) + 1(0) = ?$',
        latex: '\\text{Sum} = 1, \\qquad C_{\\text{out}} = 1'
      },
      fullSolution: {
        explanation:
          'When A = 1, B = 1, and Cin = 1, Sum = 1 xor 1 xor 1 = 1 and Cout = (1 & 1) | (1 & 0) = 1, representing binary 11_2 = 3.',
        latex: '\\text{Sum} = 1 \\oplus 1 \\oplus 1 = 1, \\qquad C_{\\text{out}} = 1',
        finalValue: '(1, 1)'
      }
    },
    {
      id: 'ch10-q02',
      number: 2,
      title: '4-to-1 Multiplexer Channel Routing',
      category: 'Multiplexers (MUX)',
      prompt:
        'A 4-to-1 Multiplexer has data inputs $(D_0, D_1, D_2, D_3) = (0, 1, 1, 0)$ and select inputs $(S_1, S_0) = (1, 0)$. What single bit ($0$ or $1$) appears on the MUX output wire $Y$?',
      placeholder: 'Enter 0 or 1',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', 'D2=1'],
      hint1: {
        title: 'Hint 1 — Decode the 2-Bit Binary Select Address (S1, S0)',
        nudge: 'What decimal channel index (0, 1, 2, or 3) does binary (S1 S0)_2 = 10_2 select?',
        labActionLabel: 'Inspect 4-to-1 MUX in Lab'
      },
      hint2: {
        title: 'Hint 2 — Look Up Channel D2',
        skeleton: '$(S_1 S_0)_2 = 10_2 = 2 \\implies Y = D_2 = ?$',
        latex: 'Y = D_2 = 1'
      },
      fullSolution: {
        explanation:
          'Select bits (S1, S0) = (1, 0) form binary 10_2 = 2, routing channel D2 = 1 to the output Y.',
        latex: '(S_1 S_0)_2 = 10_2 = 2 \\implies Y = D_2 = 1',
        finalValue: '1'
      }
    },
    {
      id: 'ch10-q03',
      number: 3,
      title: 'Ripple-Carry Critical Path Gate Delay Calculation',
      category: 'Propagation Delay',
      prompt:
        'In an 8-bit Ripple-Carry Adder, after $1$ initial gate delay to form all $P_i = A_i \\oplus B_i$ and $G_i = A_i \\cdot B_i$ signals in parallel, each of the $8$ Full-Adder stages adds $2$ gate delays along the carry chain ($C_{i+1} = G_i + P_i C_i$). How many total gate delays are required for the final carry-out $C_8$ to stabilize?',
      placeholder: 'e.g. 17',
      expectedKeywords: ['17'],
      acceptedAnswers: ['17', '17 gate delays', '17 delays'],
      hint1: {
        title: 'Hint 1 — Use the Formula 1 + 2N',
        nudge: 'There is 1 parallel setup gate delay plus 2 sequential carry gate delays per stage across N = 8 stages.'
      },
      hint2: {
        title: 'Hint 2 — Compute 1 + 2(8)',
        skeleton: '$N_{\\text{delays}} = 1 + 2(8) = ?$',
        latex: '1 + 16 = 17\\text{ gate delays}'
      },
      fullSolution: {
        explanation:
          'With 1 initial gate delay for P_i, G_i and 2 gate delays per stage across 8 stages, the critical path is 1 + 2(8) = 17 gate delays.',
        latex: '1 + 2(8) = 17',
        finalValue: '17'
      }
    },
    {
      id: 'ch10-q04',
      number: 4,
      title: 'Hardware Signed Overflow Detection via C3 xor C4',
      category: 'ALU Flags & Overflow',
      prompt:
        'In a 4-bit Ripple-Carry Adder, adding $A = 0111_2$ ($+7$) and $B = 0001_2$ ($+1$) produces a carry INTO the sign bit of $C_3 = 1$ and a carry OUT OF the sign bit of $C_4 = 0$. What is the value ($0$ or $1$) of the hardware Signed Overflow flag $V = C_3 \\oplus C_4$?',
      placeholder: 'Enter 0 or 1',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', 'V=1', 'OF=1'],
      hint1: {
        title: 'Hint 1 — Test 0111 + 0001 in Preset 3 of the Circuit Lab',
        nudge: 'Adding +7 and +1 in 4-bit signed two\'s complement wraps around to 1000_2 (-8). What is 1 xor 0?',
        labActionLabel: 'Check Overflow Flag in 4-Bit Adder Lab'
      },
      hint2: {
        title: 'Hint 2 — Evaluate C3 xor C4',
        skeleton: '$V = C_3 \\oplus C_4 = 1 \\oplus 0 = ?$',
        latex: 'V = 1 \\oplus 0 = 1'
      },
      fullSolution: {
        explanation:
          'Because the carry into the MSB (C3 = 1) differs from the carry out of the MSB (C4 = 0), V = C3 xor C4 = 1 xor 0 = 1, flagging signed overflow (+7 + 1 = -8 in 4-bit two\'s complement).',
        latex: 'V = C_3 \\oplus C_4 = 1 \\oplus 0 = 1',
        finalValue: '1'
      }
    },
    {
      id: 'ch10-q05',
      number: 5,
      title: '3-to-8 Hardware Address Decoder Output Count',
      category: 'Decoders',
      prompt:
        'A 3-to-8 binary address Decoder receives the 3-bit input $(A_2, A_1, A_0) = (1, 0, 1)$. Out of its $8$ output wires $O_0, O_1, \\dots, O_7$, exactly which output wire index ($0$ through $7$) is driven HIGH (`1`)?',
      placeholder: 'Enter wire index (0..7)',
      expectedKeywords: ['5'],
      acceptedAnswers: ['5', 'O5', 'O_5'],
      hint1: {
        title: 'Hint 1 — Convert Binary 101_2 to Decimal',
        nudge: 'A one-hot decoder activates the single output wire O_k whose index k equals the binary input value.'
      },
      hint2: {
        title: 'Hint 2 — Compute 4(1) + 2(0) + 1(1)',
        skeleton: '$(101)_2 = 1\\cdot 2^2 + 0\\cdot 2^1 + 1\\cdot 2^0 = ?$',
        latex: '(101)_2 = 4 + 0 + 1 = 5 \\implies O_5 = 1'
      },
      fullSolution: {
        explanation:
          'Binary 101_2 equals 5 in decimal, so a 3-to-8 one-hot decoder drives output wire O5 HIGH (1) and holds all other 7 output wires LOW (0).',
        latex: '(101)_2 = 5 \\implies O_5 = 1',
        finalValue: '5'
      }
    },
    {
      id: 'ch10-q06',
      number: 6,
      title: 'Minimum Select Bits Required for a 16-to-1 Register File MUX',
      category: 'CPU Register Routing',
      prompt:
        'An x86-64 CPU has $16$ general-purpose registers (`RAX` through `R15`). How many binary Select wires $k$ are required on a $16$-to-$1$ Multiplexer to choose any one of the $16$ registers?',
      placeholder: 'Enter number of select bits',
      expectedKeywords: ['4'],
      acceptedAnswers: ['4', '4 bits', '4 wires'],
      hint1: {
        title: 'Hint 1 — Relate Select Bits k to Data Channels 2^k',
        nudge: 'With k binary select bits, a MUX can address 2^k distinct channels.'
      },
      hint2: {
        title: 'Hint 2 — Solve 2^k = 16',
        skeleton: '$2^k = 16 \\implies k = \\log_2(16) = ?$',
        latex: 'k = \\log_2(16) = 4'
      },
      fullSolution: {
        explanation:
          'Selecting among 16 registers requires log2(16) = 4 select bits (0000_2 through 1111_2).',
        latex: 'k = \\log_2(16) = 4',
        finalValue: '4'
      }
    }
  ],
  miniProject: {
    title: 'Gate-Level 8-Bit Ripple-Carry Adder & 4-to-1 MUX Simulator',
    tagline: 'Build a zero-arithmetic C++20 & Python hardware simulator that performs 8-bit addition, subtraction, overflow detection, and 4-to-1 bus multiplexing using ONLY primitive Boolean gates.',
    overview:
      'To truly understand how a CPU executes arithmetic and routes registers without magic, you will build an 8-bit ALU datapath slice under one strict rule: you are FORBIDDEN from using `+`, `-`, or `if/else` for data selection! Every addition, two\'s complement subtraction, overflow check, and 4-to-1 MUX routing operation must be built strictly from primitive bitwise `AND`, `OR`, `NOT`, and `XOR` gate functions.',
    specifications: [
      'Implement primitive 1-bit gate functions (`AND`, `OR`, `NOT`, `XOR`) and compose them into a 1-bit `half_adder` and 1-bit `full_adder`.',
      'Chain 8 `full_adder` stages into an 8-bit Ripple-Carry Adder-Subtractor with a `SUB` control pin that XOR-inverts B and sets `C0 = SUB`.',
      'Output the 8-bit sum, Unsigned Carry Flag (`CF = C8`), and Signed Overflow Flag (`OF = C7 ^ C8`).',
      'Implement a gate-level 4-to-1 Multiplexer (`mux_4to1`) using minterm AND/OR logic with zero `if/else` or ternary branches.'
    ],
    cppStarterCode: `#include <iostream>
#include <cstdint>

using Bit = uint8_t;
constexpr Bit AND(Bit a, Bit b) { return (a & b) & 1; }
constexpr Bit OR (Bit a, Bit b) { return (a | b) & 1; }
constexpr Bit XOR(Bit a, Bit b) { return (a ^ b) & 1; }
constexpr Bit NOT(Bit a)        { return (~a) & 1; }

struct FAOut { Bit s; Bit cout; };

constexpr FAOut fullAdder(Bit a, Bit b, Bit cin) {
    Bit p = XOR(a, b);
    Bit g = AND(a, b);
    return { XOR(p, cin), OR(g, AND(p, cin)) };
}

void runGateLevelALU(uint8_t A, uint8_t B, Bit subMode) {
    Bit carry = subMode;
    Bit c7 = 0;
    uint8_t out = 0;

    for (int i = 0; i < 8; ++i) {
        Bit ai = (A >> i) & 1;
        Bit bi = XOR((B >> i) & 1, subMode);
        auto [s, cout] = fullAdder(ai, bi, carry);
        out |= (s << i);
        if (i == 6) c7 = cout;
        carry = cout;
    }
    Bit overflow = XOR(c7, carry);
    std::cout << (subMode ? "SUB: " : "ADD: ") << static_cast<int>(A)
              << (subMode ? " - " : " + ") << static_cast<int>(B)
              << " = " << static_cast<int>(out)
              << " (Signed: " << static_cast<int>(static_cast<int8_t>(out)) << ")"
              << " | CF=" << static_cast<int>(carry)
              << " | OF=" << static_cast<int>(overflow) << "\\n";
}

int main() {
    runGateLevelALU(70, 50, 0);   // 70 + 50 = 120 (No overflow)
    runGateLevelALU(100, 50, 0);  // 100 + 50 = 150 unsigned, -106 signed (OF = 1!)
    runGateLevelALU(90, 25, 1);   // 90 - 25 = 65 via XOR + Cin=1
    return 0;
}`,
    pythonStarterCode: `def full_adder(a: int, b: int, cin: int) -> tuple[int, int]:
    p = (a ^ b) & 1
    g = (a & b) & 1
    s = (p ^ cin) & 1
    cout = (g | (p & cin)) & 1
    return s, cout

def mux_4to1(d0: int, d1: int, d2: int, d3: int, s1: int, s0: int) -> int:
    ns1, ns0 = (~s1) & 1, (~s0) & 1
    return ((ns1 & ns0 & d0) | (ns1 & s0 & d1) | (s1 & ns0 & d2) | (s1 & s0 & d3)) & 1

def run_alu_8bit(a: int, b: int, sub: int = 0) -> None:
    carry = sub & 1
    c7 = 0
    out = 0
    for i in range(8):
        ai = (a >> i) & 1
        bi = ((b >> i) & 1) ^ (sub & 1)
        s, carry = full_adder(ai, bi, carry)
        out |= (s << i)
        if i == 6:
            c7 = carry
    signed_out = out - 256 if out >= 128 else out
    of = c7 ^ carry
    op = "-" if sub else "+"
    print(f"{a:3d} {op} {b:3d} => Unsigned={out:3d} | Signed={signed_out:4d} | CF={carry} | OF={of}")

if __name__ == "__main__":
    run_alu_8bit(70, 50, sub=0)
    run_alu_8bit(100, 50, sub=0)
    run_alu_8bit(90, 25, sub=1)
    print("Gate-level 4-to-1 MUX test (D=[0,1,1,0]):",
          [mux_4to1(0, 1, 1, 0, s1, s0) for s1 in (0, 1) for s0 in (0, 1)])`,
    testCases: [
      {
        id: 'ch10-tc01',
        input: 'Normal 8-Bit Addition: A = 70, B = 50, SUB = 0',
        expectedOutput: 'Unsigned = 120 | Signed = +120 | CF = 0 | OF = 0',
        rationale: '70 + 50 = 120 fits inside both unsigned [0, 255] and signed [-128, +127], so C7 = 0, C8 = 0.'
      },
      {
        id: 'ch10-tc02',
        input: 'Signed Positive Overflow: A = 100, B = 50, SUB = 0',
        expectedOutput: 'Unsigned = 150 | Signed = -106 | CF = 0 | OF = 1',
        rationale: '100 + 50 = 150 crosses the +127 signed boundary: carry into bit 7 (C7 = 1) and carry out of bit 7 (C8 = 0) yield OF = 1 xor 0 = 1.'
      },
      {
        id: 'ch10-tc03',
        input: 'Two\'s Complement Subtraction via XOR + Cin=1: A = 90, B = 25, SUB = 1',
        expectedOutput: 'Unsigned = 65 | Signed = +65 | CF = 1 (No borrow) | OF = 0',
        rationale: 'Inverting B via B ^ 1 and setting C0 = 1 computes 90 + (~25) + 1 = 65 using the exact same Full-Adder gates.'
      },
      {
        id: 'ch10-tc04',
        input: 'Branchless 4-to-1 MUX configured with D = [0, 1, 1, 0] across all (S1, S0)',
        expectedOutput: 'Outputs [0, 1, 1, 0] matching the XOR truth table',
        rationale: 'Confirms a 4-to-1 MUX acts as a programmable 2-input Lookup Table (FPGA LUT).'
      }
    ],
    verificationChecklist: [
      {
        id: 'ch10-ck01',
        label: 'Zero-Arithmetic Gate-Level Full-Adder',
        verificationDetail: 'Built 1-bit and 8-bit addition strictly from XOR, AND, OR gates without ever calling + or -.'
      },
      {
        id: 'ch10-ck02',
        label: 'XOR-Controlled Adder-Subtractor Unification',
        verificationDetail: 'Verified that setting SUB = 1 inverts B and sets C0 = 1 to perform exact two\'s complement subtraction.'
      },
      {
        id: 'ch10-ck03',
        label: 'Hardware CF and OF (C7 xor C8) Flag Verification',
        verificationDetail: 'Confirmed OF = C7 xor C8 catches signed two\'s complement overflow on 100 + 50 = -106.'
      },
      {
        id: 'ch10-ck04',
        label: 'Branchless 4-to-1 Multiplexer Verification',
        verificationDetail: 'Verified minterm-gated 4-to-1 MUX routes all 4 channels accurately with zero if/else statements.'
      }
    ]
  },
  bossGateConfig: {
    bossTitle: 'Chapter 10 Boss Gate: Silicon Logic Gates, Ripple-Carry Adders & Multiplexers',
    examinerPersona:
      'Professor R. K. Shen — Digital Logic & CPU Microarchitecture Examiner. Demands gate-level Boolean precision, exact carry-chain propagation tracing, and clear distinction between unsigned CF and signed OF.',
    syllabusTopics: [
      'CMOS transistor switch fundamentals, combinational circuit definition (memoryless), and gate propagation delay / critical path',
      'Half-Adder and Full-Adder Boolean equations (Sum = A xor B xor Cin, Cout = AB + Cin(A xor B))',
      'N-bit Ripple-Carry Adders, O(N) carry delay vs. Carry-Lookahead (Generate/Propagate), and hardware overflow flags (CF = C_N, OF = C_{N-1} xor C_N)',
      'Multiplexers (2-to-1, 4-to-1 MUX as hardware selectors and FPGA LUTs) and One-Hot Decoders'
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain why a Half-Adder alone cannot be used for bits 1..N-1 of a multi-bit adder, how two Half-Adders and an OR gate form a Full-Adder, and why an N-bit Ripple-Carry Adder creates an O(N) clock-frequency bottleneck.',
      q2CalculationFocus:
        'Give two concrete 4-bit binary numbers A and B (chosen to trigger either carry-out or signed overflow), and ask the student to trace all 4 carries (C1, C2, C3, C4), the 4-bit Sum, the unsigned Carry Flag CF, and the signed Overflow Flag OF = C3 xor C4.',
      q3AppliedScenarioFocus:
        'Present an ALU datapath scenario using a 4-to-1 MUX (either routing between ALU operations or acting as an FPGA LUT with fixed inputs D0..D3) or a unified Adder-Subtractor with a SUB control wire, and ask the student to write the Boolean equation and trace the output for given select/control bits.'
    },
    gradingRubric: [
      'Q1 must explicitly explain the 3-input requirement (A_i, B_i, C_in) of multi-bit columns and the sequential dependency of C_{i+1} on C_i.',
      'Q2 must show the exact bit-by-bit carry chain (C1..C4) and compute both CF = C4 and OF = C3 xor C4.',
      'Q3 must evaluate the exact MUX minterm or XOR-subtractor logic accurately.'
    ]
  }
};
