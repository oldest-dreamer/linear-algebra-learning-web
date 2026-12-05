import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch12Content: ChapterContent = {
  meta: getChapterMeta(12)!,
  overview:
    'Up to Chapter 11, every circuit we built was purely combinational: its outputs depended only on the current inputs, and the moment an input voltage disappeared, the circuit forgot everything. To build a computer that executes a program step-by-step, hardware needs memory and a sense of time. In Chapter 12, we introduce feedback loops to trap bits inside bistable SR and D Latches, construct rising-edge D Flip-Flops that synchronize state updates to a global CPU clock, derive the picosecond timing laws (t_clk-q, t_comb, t_setup, t_hold) that govern maximum clock frequency (f_max) and overclocking stability, and assemble multi-port CPU Register Files, synchronous counters, and Finite State Machines (FSMs).',
  learningObjectives: [
    'Analyze how cross-coupled NOR/NAND feedback loops create bistable 1-bit memory in an SR Latch and explain why S=1, R=1 is a forbidden state that causes metastability.',
    'Contrast level-sensitive Gated D-Latches (transparent whenever CLK=1) against Master-Slave Rising-Edge D Flip-Flops (sampling D strictly on the 0 -> 1 clock transition).',
    'Prove why a CPU datapath with feedback (such as R1 <- R1 + R2) requires edge-triggered flip-flops rather than level-sensitive latches to prevent multi-cycle race-through within a single clock pulse.',
    'Calculate the minimum clock period T_min = t_clk-q + t_comb + t_setup, maximum safe clock frequency f_max = 1 / T_min, and hold-time constraint t_clk-q + t_comb,short >= t_hold.',
    'Construct an n-bit synchronous CPU Register using a Write-Enable (WE) feedback Multiplexer without gating the clock wire, and assemble a multi-port CPU Register File.',
    'Design synchronous binary counters and Moore/Mealy Finite State Machines (FSMs) from state transition tables and next-state Boolean equations.',
  ],
  sections: [
    {
      id: 'ch12-sec1',
      title: '1. Bistable Feedback Loops: Cross-Coupled SR Latches & Gated D-Latches',
      summary:
        'Memory in silicon begins when the output of a logic gate is wired back into the input of a partner gate, creating a bistable circuit with two stable voltage states.',
      paragraphs: [
        'In combinational logic, cyclic feedback loops are forbidden because an odd number of inverters wired in a ring (a ring oscillator) oscillates uncontrollably. However, if we cross-couple **two** NOR gates (an even loop of inversions) so that the output of Gate 1 drives an input of Gate 2 and the output of Gate 2 drives an input of Gate 1, we create a **bistable element**: the **SR (Set-Reset) Latch**. Recall that a NOR gate outputs $0$ as soon as *any* input is $1$, and outputs $1$ only when *all* inputs are $0$.',
        'When both inputs are idle ($S = 0, R = 0$), each NOR gate simply inverts the other: if $Q = 1$, it forces $\\overline{Q} = 0$, which in turn keeps $Q = 1$ indefinitely! Pulsing **Set ($S = 1, R = 0$)** forces $\\overline{Q} = 0$, which drives $Q = 1$. Pulsing **Reset ($S = 0, R = 1$)** forces $Q = 0$, which drives $\\overline{Q} = 1$. Even after $S$ or $R$ returns to $0$, the feedback loop remembers its state ($Q_{\\text{next}} = Q$). However, if both **$S = 1$ and $R = 1$** are asserted simultaneously, both NOR gates are forced to $0$ ($Q = 0, \\overline{Q} = 0$), violating the complement contract. Worse, if $S$ and $R$ then drop from $1 \\to 0$ at the same instant, the latch enters an unstable equilibrium called **metastability**—teetering at a half-voltage ($\\approx 0.5\\text{ V}$) until random thermal noise tips it unpredictably to $0$ or $1$.',
        'To eliminate the forbidden $S = 1, R = 1$ state, we build the **Gated D-Latch** (Data Latch). A single data input $D$ is routed directly to the Set path and through an inverter ($\\overline{D}$) to the Reset path, gated by two AND gates controlled by an Enable/Clock wire (`CLK`). Because $D$ and $\\overline{D}$ are always opposite, $S$ and $R$ can never both be $1$! When `CLK = 0`, both AND gates output $0$, locking the latch in its Hold state ($Q_{\\text{next}} = Q$). When `CLK = 1`, the D-Latch is **transparent**: $Q$ immediately follows every change or glitch on $D$.',
      ],
      keyFormulas: [
        {
          label: 'Cross-Coupled NOR SR Latch Characteristic Equations',
          latex: 'Q_{\\text{next}} = \\overline{R + \\overline{Q}}, \\qquad \\overline{Q}_{\\text{next}} = \\overline{S + Q} \\quad (\\text{Forbidden: } S = 1,\\; R = 1)',
          explanation:
            'When S=0 and R=0, the equations reduce to Q_next = Q, storing 1 bit of state indefinitely so long as power is applied.',
        },
        {
          label: 'Level-Sensitive Gated D-Latch Equation',
          latex: 'Q_{\\text{latch}} = \\begin{cases} D & \\text{if } \\text{CLK} = 1 \\text{ (Transparent Mode)} \\\\ Q_{\\text{prev}} & \\text{if } \\text{CLK} = 0 \\text{ (Latched / Hold Mode)} \\end{cases}',
          explanation:
            'A Gated D-Latch acts like an open window whenever CLK = 1: any noise or ripple on D passes straight through to Q.',
        },
      ],
      realWorldCallout: {
        domain: 'SRAM Cache Cells vs. Clock Domain Crossing',
        headline: 'Why L1 CPU Caches Use 6-Transistor Cross-Coupled Latches',
        body: 'Every bit of L1/L2/L3 Static RAM (SRAM) inside a modern processor is a pair of cross-coupled CMOS inverters (4 transistors) plus 2 access transistors controlled by a wordline. Because SRAM relies on positive feedback rather than a leaking capacitor (like DRAM), it retains data at multi-gigahertz speeds without refresh cycles.',
      },
      interactivePrompt:
        'Select Preset 1 ("SR Latch vs. Gated D-Latch") in the Interactive Lab above. Toggle both S = 1 and R = 1 to trigger the red Metastability Hazard warning, then toggle Input D while CLK = 1 to observe transparent level-sensitive behavior.',
    },
    {
      id: 'ch12-sec2',
      title: '2. Rising-Edge D Flip-Flops: Why CPU Pipelines Need Edge Triggering',
      summary:
        'If a register stayed transparent for the entire high half of a clock cycle, an instruction like R1 = R1 + 1 would race around the ALU loop multiple times in a single clock tick.',
      paragraphs: [
        'Why can\'t we build a CPU register out of level-sensitive Gated D-Latches? Imagine executing `ADD R1, 1` (`R1 <- R1 + 1`). The output $Q$ of register `R1` feeds into the ALU, which adds $1$ and sends the sum back to the input $D$ of `R1`. If `R1` were a transparent D-Latch, then for the entire duration that `CLK = 1` (say, $500\\text{ ps}$), the new sum would pass right through the transparent latch to $Q$, enter the ALU again, add $1$ again, and race around the loop dozens of times in a single clock period!',
        'To prevent this runaway feedback race, synchronous digital circuits must sample their inputs at an **instantaneous point in time** rather than over a wide voltage level. This device is the **Rising-Edge D Flip-Flop (D-FF)**, denoted in schematics by a small triangle (`>`) on its clock input. Regardless of how many times input $D$ changes while `CLK = 0` or while `CLK = 1`, the D Flip-Flop output $Q$ updates **only** at the rising edge ($\\uparrow$, when `CLK` transitions from $0 \\to 1$).',
        'How do we construct an edge-triggered device out of level-sensitive latches? We wire two Gated D-Latches in series with opposite clocks—a **Master-Slave D Flip-Flop**. The first latch (**Master**) is enabled by the inverted clock $\\overline{\\text{CLK}}$, and its output $Q_m$ feeds the second latch (**Slave**), which is enabled by $\\text{CLK}$. While $\\text{CLK} = 0$, the Master latch is transparent and tracks input $D$, while the Slave latch is locked (holding the old output $Q$ steady). The exact instant $\\text{CLK}$ rises from $0 \\to 1$ ($\\uparrow$), the Master latch slams shut (freezing the value of $D$ that was present just before the rising edge) and the Slave latch opens, transferring that frozen bit $Q_m$ to the external output $Q$! While $\\text{CLK}$ remains $1$, any further changes on $D$ are blocked by the closed Master latch.',
      ],
      keyFormulas: [
        {
          label: 'Rising-Edge D Flip-Flop State Update Law',
          latex: 'Q(t^+) = D(t_{\\uparrow}) \\quad \\text{only at the rising edge } \\text{CLK}: 0 \\to 1',
          explanation:
            'Between rising clock edges, output Q is completely isolated from input D, breaking combinational feedback loops into discrete step-by-step clock cycles.',
        },
        {
          label: 'Master-Slave Enable Complementarity',
          latex: '\\text{En}_{\\text{Master}} = \\overline{\\text{CLK}}, \\qquad \\text{En}_{\\text{Slave}} = \\text{CLK} \\implies \\text{En}_{\\text{Master}} \\cdot \\text{En}_{\\text{Slave}} = 0',
          explanation:
            'Because the Master and Slave latches are enabled by complementary clocks, both latches are never transparent simultaneously—Acting like a two-door airlock.',
        },
      ],
      realWorldCallout: {
        domain: 'CPU Instruction Pipelining (5-Stage RISC / Superscalar)',
        headline: 'Pipeline Registers Act as Airlocks Between Fetch, Decode, Execute, and Writeback',
        body: 'In a pipelined CPU, five different instructions occupy the Fetch, Decode, Execute (ALU), Memory, and Writeback stages simultaneously. Edge-triggered pipeline registers sit between each stage like spacecraft airlocks: while the clock is low or high, each stage computes in isolation; on the rising clock edge (↑), every stage advances one step forward in lockstep.',
      },
      interactivePrompt:
        'Select Preset 2 ("Rising-Edge D Flip-Flop (↑)") in the lab above. Toggle Data Input D several times while CLK = 1 or CLK = 0 and look at the Oscilloscope trace: Q (Latch) follows D while CLK = 1, whereas Q (Edge FF) remains rock-solid until you click "Pulse Rising Edge (CLK ↑)".',
    },
    {
      id: 'ch12-sec3',
      title: '3. Clock Timing Physics: Setup Time, Hold Time, f_max & Overclocking',
      summary:
        'Physical transistors cannot switch in zero picoseconds. The critical path between two registers determines the maximum clock speed in GHz before a CPU crashes.',
      paragraphs: [
        'In a synchronous datapath, a launching D Flip-Flop `R_launch` sends its output $Q_1$ through a block of combinational logic (such as our Chapter 11 ALU) into the input $D_2$ of a capturing D Flip-Flop `R_capture`. Both flip-flops share the same global clock wire `CLK`. How fast can we tick `CLK` before `R_capture` latches corrupted data?',
        'Four physical timing parameters govern every flip-flop-to-flip-flop path:\n1. **Clock-to-Q Delay ($t_{\\text{clk-q}}$):** After the rising clock edge ($\\uparrow$) hits `R_launch`, it takes $t_{\\text{clk-q}}$ picoseconds for the internal Master-Slave gates to switch and produce the new stable voltage on output $Q_1$.\n2. **Combinational Propagation Delay ($t_{\\text{comb}}$):** The maximum worst-case time (the **critical path**) required for signals to ripple through the ALU or logic gates between $Q_1$ and $D_2$.\n3. **Setup Time ($t_{\\text{setup}}$):** Input $D_2$ must arrive and remain completely stable for at least $t_{\\text{setup}}$ picoseconds **before** the next rising clock edge hits `R_capture` so the Master latch can cleanly store the voltage.\n4. **Hold Time ($t_{\\text{hold}}$):** Input $D_2$ must remain unchanged for at least $t_{\\text{hold}}$ picoseconds **after** the rising clock edge while the Master latch finishes closing its transmission gate.',
        'Summing the first three delays gives the **Setup Time Constraint (Minimum Clock Period)**: the clock period $T_{\\text{clk}}$ must satisfy $T_{\\text{clk}} \\ge t_{\\text{clk-q}} + t_{\\text{comb}} + t_{\\text{setup}}$. The **maximum safe clock frequency** is $f_{\\max} = \\frac{1}{T_{\\min}}$. When PC enthusiasts overclock a CPU from $5.0\\text{ GHz}$ ($T = 200\\text{ ps}$) to $6.0\\text{ GHz}$ ($T = 166.7\\text{ ps}$), the rising clock edge arrives before the slowest 64-bit ALU carry path finishes settling within the $t_{\\text{setup}}$ window! `R_capture` samples a half-transitioned bit or enters metastability, crashing the OS (or requiring higher core voltage $V_{\\text{DD}}$ to shrink $t_{\\text{comb}}$).',
        'What about the **Hold Time Constraint**? At the *same* rising clock edge, `R_launch` begins outputting its *new* value after $t_{\\text{clk-q}}$ and pushes it through the fastest (shortest) combinational path $t_{\\text{comb,short}}$ (contamination delay $t_{\\text{cd}}$). To prevent that brand-new signal from overwriting `R_capture`\'s input before `R_capture` finishes closing its door ($t_{\\text{hold}}$), hardware must satisfy $t_{\\text{clk-q}} + t_{\\text{comb,short}} \\ge t_{\\text{hold}}$. Crucially, notice that $T_{\\text{clk}}$ does not appear in the hold-time inequality—**slowing down the clock frequency cannot fix a hold-time violation!**',
      ],
      keyFormulas: [
        {
          label: 'Minimum Clock Period (T_min) & Maximum Clock Frequency (f_max)',
          latex: 'T_{\\text{clk}} \\ge T_{\\min} = t_{\\text{clk-q}} + t_{\\text{comb}} + t_{\\text{setup}}, \\qquad f_{\\max} = \\frac{1}{t_{\\text{clk-q}} + t_{\\text{comb}} + t_{\\text{setup}}}',
          explanation:
            'If delays are in picoseconds (10^-12 s) or nanoseconds (10^-9 s), f_max in GHz equals 1 / T_min(ns) = 1000 / T_min(ps).',
        },
        {
          label: 'Setup Timing Slack',
          latex: '\\text{Slack}_{\\text{setup}} = T_{\\text{clk}} - (t_{\\text{clk-q}} + t_{\\text{comb}} + t_{\\text{setup}}) \\ge 0',
          explanation:
            'Positive slack means the signal arrives early with safety margin to spare; negative slack (< 0) is a Setup Violation that causes overclocking crashes.',
        },
        {
          label: 'Hold Time Safety Constraint (Frequency-Independent)',
          latex: 't_{\\text{clk-q}} + t_{\\text{comb,short}} \\ge t_{\\text{hold}}',
          explanation:
            'The fastest path from the launching flip-flop must not contaminate the capturing flip-flop before its hold window t_hold expires.',
        },
      ],
      realWorldCallout: {
        domain: 'PC Overclocking, Voltage Scaling (Vcore) & Silicon Lottery',
        headline: 'Why Raising Vcore Stabilizes an Overclocked CPU',
        body: 'When you raise the clock multiplier in BIOS, you shrink $T_{\\text{clk}}$, eating away at setup slack until the slowest critical path violates $t_{\\text{setup}}$. Raising CPU core voltage ($V_{\\text{core}}$) increases the electric field across MOSFET channels, driving higher current to charge gate capacitances faster—which physically shrinks $t_{\\text{comb}}$ and $t_{\\text{clk-q}}$ at the cost of quadratic thermal power ($P = C V^2 f$).',
      },
      interactivePrompt:
        'In the Clock Timing & Overclocking Analyzer on the right side of the lab, drag the "Target CPU Clock (GHz)" slider above f_max (or increase ALU Comb Delay t_comb) and watch the Setup Slack turn negative and trigger a SETUP VIOLATION!',
    },
    {
      id: 'ch12-sec4',
      title: '4. Multi-Bit Registers, Multi-Port Register Files, Counters & FSMs',
      summary:
        'Combining parallel D Flip-Flops with Multiplexers, decoders, and feedback logic builds CPU Register Files, Program Counters, and Finite State Machines.',
      paragraphs: [
        'Grouping 64 rising-edge D Flip-Flops in parallel on a common clock wire creates a 64-bit hardware **Register**. However, a CPU does not want to overwrite every register (`RAX`, `RBX`, `RCX`, ...) on every single clock tick! How do we selectively update a register only when an instruction specifies `Write Enable (WE = 1)`? A common beginner mistake is to put an AND gate on the clock wire (`CLK & WE`). **Never gate the clock wire directly in synchronous design**—adding an AND gate on `CLK` delays the clock edge (clock skew) and allows glitches on `WE` to trigger false rising edges! Instead, every flip-flop receives the clean global `CLK`, and we place a $2\\text{-to-}1$ Multiplexer in front of the $D$ input controlled by `WE`: when `WE = 1`, the MUX feeds `D_in` into the flip-flop; when `WE = 0`, the MUX recycles the flip-flop\'s own output $Q$ back into $D$ ($D_{\\text{ff}} = \\overline{\\text{WE}} \\cdot Q + \\text{WE} \\cdot D_{\\text{in}}$).',
        'To build a complete **Multi-Port CPU Register File** (such as a $32 \\times 64\\text{-bit}$ RISC-V/ARM register file or $16 \\times 64\\text{-bit}$ x86-64 register bank) that executes `ADD R3, R1, R2` in one cycle, we need **two asynchronous combinational read ports** and **one synchronous clocked write port**. Each read port is simply a wide Multiplexer indexed by the 5-bit source register number (`rs1` or `rs2`) that continuously routes the selected register\'s $Q$ outputs to ALU operands `A` and `B`. The write port uses a Decoder controlled by the destination register index (`rd`) and global `RegWrite` enable to assert `WE = 1` on the single target register prior to the rising clock edge.',
        'Finally, wiring a register\'s output $Q$ through combinational next-state logic back into its own $D$ input produces two fundamental sequential engines:\n- **Synchronous Binary Counter / Program Counter (`PC`):** Wiring an $n$-bit register through an incrementer (`+1` or `+4` bytes) back into $D$ steps through sequential instruction addresses on every rising clock edge.\n- **Finite State Machine (FSM):** A register storing the current k-bit state $S(t)$ paired with combinational Next-State Logic $S(t+1) = F(S(t), \\text{Inputs})$ and Output Logic. In a **Moore FSM**, outputs depend solely on the current register state $S(t)$ (making outputs glitch-free and synchronized to the clock). In a **Mealy FSM**, outputs depend on both current state $S(t)$ and live external inputs (allowing 1-cycle faster reaction at the risk of input glitches propagating to outputs).',
      ],
      keyFormulas: [
        {
          label: 'Glitch-Free Register Write-Enable (WE) MUX Equation',
          latex: 'D_{\\text{ff}} = (\\overline{\\text{WE}} \\cdot Q) + (\\text{WE} \\cdot D_{\\text{in}})',
          explanation:
            'Instead of gating the clock wire, a 2-to-1 MUX recycles Q back into D when WE=0 and loads D_in when WE=1 on the rising clock edge.',
        },
        {
          label: 'Synchronous Binary Counter Next-State Logic',
          latex: 'D_0 = \\overline{Q_0}, \\qquad D_1 = Q_1 \\oplus Q_0, \\qquad D_2 = Q_2 \\oplus (Q_1 \\cdot Q_0), \\qquad D_k = Q_k \\oplus \\prod_{j=0}^{k-1} Q_j',
          explanation:
            'In a synchronous binary counter, bit k toggles on the next rising clock edge if and only if all lower bits 0..k-1 are currently 1.',
        },
        {
          label: 'Moore vs. Mealy Finite State Machine (FSM) Output Equations',
          latex: '\\text{Next State: } S(t+1) = \\delta(S(t), X(t)), \\qquad Y_{\\text{Moore}}(t) = \\lambda(S(t)), \\qquad Y_{\\text{Mealy}}(t) = \\lambda(S(t), X(t))',
          explanation:
            'Moore outputs depend strictly on the registered state S(t), whereas Mealy outputs also depend directly on current inputs X(t).',
        },
      ],
      realWorldCallout: {
        domain: 'CPU Control Units & Game Engine Animation State Machines',
        headline: 'From Multi-Cycle CPU Decoders to Unreal/After Effects State Graphs',
        body: 'The exact same Moore/Mealy Finite State Machine architecture that sequences cache controllers (`INVALID -> SHARED -> MODIFIED` in MESI cache coherency) and PCIe link training in hardware also powers character animation state machines and procedural timeline triggers in game engines and interactive motion design.',
      },
      interactivePrompt:
        'Switch to Preset 3 ("4-Bit CPU Register & Counter") in the Interactive Lab. First test Parallel Load Mode with Write Enable (WE) = 0 vs. WE = 1, then switch to "4-Bit Binary Counter (+1)" and hit Auto-CLK to watch the 4-bit register count 0x0 -> 0xF synchronously.',
    },
  ],
  workedExamples: [
    {
      id: 'ch12-ex1',
      title: 'Timing Waveform Trace: Gated D-Latch vs. Rising-Edge D Flip-Flop',
      sourceStyle: 'Harris & Harris — Digital Design and Computer Architecture',
      problemStatement:
        'Both a level-sensitive Gated D-Latch (`Q_latch`) and a Rising-Edge D Flip-Flop (`Q_ff`) start at initial state `0`. Over four half-cycles of `CLK` (`t = 0, 1, 2, 3`), the clock and input `D` follow this sequence:\n- At `t = 0`: `CLK = 0`, `D = 1`\n- At `t = 1` (Rising Edge ↑): `CLK = 1`, `D = 1`; then mid-phase while `CLK` is still `1` (`t = 1.5`), input `D` glitches down to `0`!\n- At `t = 2` (Falling Edge ↓): `CLK = 0`, `D = 0`; then while `CLK = 0` (`t = 2.5`), `D` rises to `1`.\n- At `t = 3` (Rising Edge ↑): `CLK = 1`, `D = 1`.\nTrace `Q_latch` and `Q_ff` at `t = 0, 1, 1.5, 2, 2.5, 3`.',
      givenData: [
        'Initial state prior to t = 0: Q_latch = 0, Q_ff = 0',
        'Q_latch is transparent whenever CLK = 1 and holds whenever CLK = 0',
        'Q_ff updates ONLY at rising edges (t = 1 and t = 3) using the value of D at that edge',
      ],
      steps: [
        {
          stepTitle: '1. Evaluate t = 0 (CLK = 0, D = 1)',
          explanation:
            'Because CLK = 0, the Gated D-Latch is closed (latched) and no rising edge has occurred. Both outputs hold their initial 0.',
          latex: 't = 0: \\quad Q_{\\text{latch}} = 0, \\quad Q_{\\text{ff}} = 0',
        },
        {
          stepTitle: '2. Evaluate t = 1 (Rising Edge ↑: CLK 0 -> 1 with D = 1) and Glitch at t = 1.5 (CLK = 1, D = 0)',
          explanation:
            'At t = 1 (rising edge), both Q_latch and Q_ff become 1. However, at t = 1.5 while CLK is still 1, D drops to 0. Because the D-Latch is transparent while CLK = 1, Q_latch immediately drops to 0! The edge-triggered D Flip-Flop ignores the mid-cycle glitch and stays locked at 1.',
          latex: 't = 1: Q_{\\text{latch}} = 1, Q_{\\text{ff}} = 1 \\quad \\longrightarrow \\quad t = 1.5: Q_{\\text{latch}} = 0, Q_{\\text{ff}} = 1',
        },
        {
          stepTitle: '3. Evaluate t = 2 and t = 2.5 (CLK = 0, D changes 0 -> 1)',
          explanation:
            'While CLK = 0, both the D-Latch and D Flip-Flop are locked. Thus Q_latch holds 0 and Q_ff holds 1 even when D rises to 1 at t = 2.5.',
          latex: 't = 2, 2.5: \\quad Q_{\\text{latch}} = 0, \\quad Q_{\\text{ff}} = 1',
        },
        {
          stepTitle: '4. Evaluate t = 3 (Rising Edge ↑: CLK 0 -> 1 with D = 1)',
          explanation:
            'At the second rising clock edge, D = 1, so Q_latch becomes 1 and Q_ff samples D = 1.',
          latex: 't = 3: \\quad Q_{\\text{latch}} = 1, \\quad Q_{\\text{ff}} = 1',
        },
      ],
      finalAnswer: 'At t = [0, 1, 1.5, 2, 2.5, 3]: Q_latch = [0, 1, 0, 0, 0, 1] vs. Q_ff = [0, 1, 1, 1, 1, 1]',
      takeaway:
        'Mid-cycle glitches while CLK = 1 corrupt a transparent Gated D-Latch (t = 1.5) but are completely filtered out by a Rising-Edge D Flip-Flop.',
    },
    {
      id: 'ch12-ex2',
      title: 'CPU Clock Frequency Limit (f_max) & Hold-Time Verification',
      sourceStyle: 'MIT 6.004 / Patterson & Hennessy Pipeline Timing',
      problemStatement:
        'A 64-bit register-to-ALU-to-register datapath has the following transistor timing specifications:\n- Flip-Flop Clock-to-Q delay: `t_clk-q = 35 ps`\n- Flip-Flop Setup time: `t_setup = 25 ps`\n- Flip-Flop Hold time: `t_hold = 45 ps`\n- Combinational ALU longest critical path: `t_comb = 190 ps`\n- Combinational ALU shortest path (contamination delay): `t_comb,short = 20 ps`\n1. Compute the minimum clock period `T_min` (in ps) and maximum safe clock frequency `f_max` (in GHz).\n2. Verify whether the circuit satisfies the Hold Time constraint (`t_clk-q + t_comb,short >= t_hold`).\n3. If an overclocker pushes the CPU to `4.5 GHz`, does the CPU pass or crash? By how many picoseconds?',
      givenData: [
        't_clk-q = 35 ps, t_setup = 25 ps, t_hold = 45 ps',
        't_comb = 190 ps (longest path), t_comb,short = 20 ps (shortest path)',
        '1 GHz = 1 cycle per nanosecond (1000 ps)',
      ],
      steps: [
        {
          stepTitle: '1. Compute Minimum Clock Period T_min and Maximum Clock Frequency f_max',
          explanation:
            'Sum the launching flip-flop Clock-to-Q delay, worst-case combinational ALU delay, and capturing flip-flop Setup time.',
          latex: 'T_{\\min} = t_{\\text{clk-q}} + t_{\\text{comb}} + t_{\\text{setup}} = 35 + 190 + 25 = 250\\text{ ps} = 0.25\\text{ ns}',
        },
        {
          stepTitle: '2. Convert T_min = 250 ps into Gigahertz (f_max)',
          explanation:
            'Divide 1000 ps/ns by 250 ps to obtain the maximum clock frequency in GHz.',
          latex: 'f_{\\max} = \\frac{1}{0.25\\text{ ns}} = \\frac{1000\\text{ ps}}{250\\text{ ps}} = 4.00\\text{ GHz}',
        },
        {
          stepTitle: '3. Verify the Hold Time Safety Inequality',
          explanation:
            'Check if the fastest signal change after a rising clock edge arrives after the hold window t_hold = 45 ps expires.',
          latex: 't_{\\text{clk-q}} + t_{\\text{comb,short}} = 35 + 20 = 55\\text{ ps} \\ge t_{\\text{hold}} (45\\text{ ps}) \\implies \\text{Hold Safe (+10 ps margin)}',
        },
        {
          stepTitle: '4. Evaluate Overclocking to 4.5 GHz',
          explanation:
            'At 4.5 GHz, the clock period shrinks to T_clk = 1000 / 4.5 = 222.2 ps. Subtracting T_min = 250 ps gives a negative setup slack of -27.8 ps (Setup Violation -> Crash!).',
          latex: 'T_{4.5\\text{GHz}} = 222.2\\text{ ps} < 250\\text{ ps} \\implies \\text{Slack}_{\\text{setup}} = -27.8\\text{ ps (Setup Violation!)}',
        },
      ],
      finalAnswer: 'T_min = 250 ps, f_max = 4.00 GHz; Hold time is safe (55 ps >= 45 ps); 4.5 GHz crashes with -27.8 ps setup violation.',
      takeaway:
        'Setup time limits the maximum clock frequency (f_max = 4.00 GHz), whereas hold time depends only on the shortest path and cannot be fixed by lowering the clock rate.',
    },
    {
      id: 'ch12-ex3',
      title: 'Designing a 2-Bit Synchronous Counter from Next-State Equations',
      sourceStyle: 'MIT 6.004 Computation Structures',
      problemStatement:
        'Design a 2-bit synchronous binary counter `(Q_1, Q_0)` that cycles `00 -> 01 -> 10 -> 11 -> 00` on every rising clock edge using two Rising-Edge D Flip-Flops. Construct the State Transition Table and derive minimal Boolean equations for the flip-flop inputs `D_1` and `D_0`.',
      givenData: [
        'Current State bits: Q_1 (MSB), Q_0 (LSB)',
        'Next State bits (fed into D Flip-Flops): D_1 = Q_1(t+1), D_0 = Q_0(t+1)',
      ],
      steps: [
        {
          stepTitle: '1. Construct the 4-Row State Transition Table',
          explanation:
            'List each current 2-bit state (Q_1, Q_0) and the desired next state (D_1, D_0) after the rising clock edge.',
          latex: '\\begin{array}{cc|cc} Q_1 & Q_0 & D_1 & D_0 \\\\ \\hline 0 & 0 & 0 & 1 \\\\ 0 & 1 & 1 & 0 \\\\ 1 & 0 & 1 & 1 \\\\ 1 & 1 & 0 & 0 \\end{array}',
        },
        {
          stepTitle: '2. Derive Next-State Equation for LSB (D_0)',
          explanation:
            'Inspect column D_0: when Q_0 = 0, D_0 = 1; when Q_0 = 1, D_0 = 0. Therefore, D_0 is simply an inverter on Q_0.',
          latex: 'D_0 = \\overline{Q_0}',
        },
        {
          stepTitle: '3. Derive Next-State Equation for MSB (D_1)',
          explanation:
            'Inspect column D_1: D_1 = 1 when (Q_1, Q_0) is (0, 1) or (1, 0). This is the exact truth table of an XOR gate!',
          latex: 'D_1 = (\\overline{Q_1} \\cdot Q_0) + (Q_1 \\cdot \\overline{Q_0}) = Q_1 \\oplus Q_0',
        },
      ],
      finalAnswer: 'D_0 = ~Q_0 and D_1 = Q_1 ^ Q_0',
      takeaway:
        'Every synchronous counter or state machine is simply a register whose D inputs are driven by combinational logic computed from its current Q outputs.',
    },
    {
      id: 'ch12-ex4',
      title: 'Moore Finite State Machine (FSM) for a "101" Bit-Stream Detector',
      sourceStyle: 'Katz & Borriello — Contemporary Logic Design',
      problemStatement:
        'Design a Moore FSM that inspects a serial input bit `X` on each rising clock edge and outputs `Y = 1` whenever the last three bits received were `101` (with overlapping sequences allowed, e.g., `10101` triggers twice). Define the states and trace the state transitions for the input sequence `X = 1, 0, 1, 0, 1` starting from `S0`.',
      givenData: [
        'S0 (Reset / No prefix matched): Output Y = 0',
        'S1 (Matched prefix "1"): Output Y = 0',
        'S2 (Matched prefix "10"): Output Y = 0',
        'S3 (Matched full "101"): Output Y = 1',
      ],
      steps: [
        {
          stepTitle: '1. Define State Transitions δ(State, X) for S0, S1, S2, S3',
          explanation:
            'From S0: X=1 -> S1, X=0 -> S0. From S1 ("1"): X=0 -> S2 ("10"), X=1 -> S1 ("1"). From S2 ("10"): X=1 -> S3 ("101"), X=0 -> S0. From S3 ("101"): if X=0, the trailing "10" forms a valid 2-bit prefix -> S2! If X=1, the trailing "1" forms a 1-bit prefix -> S1.',
          latex: '\\delta(S_3, 0) = S_2 \\text{ (overlap "10")}, \\qquad \\delta(S_3, 1) = S_1 \\text{ (overlap "1")}',
        },
        {
          stepTitle: '2. Trace Clock Cycles 1 to 3 on Input X = 1, 0, 1',
          explanation:
            'Start in S0 (Y=0). Cycle 1 (X=1): S0 -> S1 (Y=0). Cycle 2 (X=0): S1 -> S2 (Y=0). Cycle 3 (X=1): S2 -> S3 (Y=1, first "101" detected!).',
          latex: 'S_0 \\xrightarrow{X=1} S_1 \\xrightarrow{X=0} S_2 \\xrightarrow{X=1} S_3 \\;(Y=1)',
        },
        {
          stepTitle: '3. Trace Clock Cycles 4 to 5 on Overlapping Input X = 0, 1',
          explanation:
            'Cycle 4 (X=0): From S3, X=0 transitions to S2 (Y=0) because the previous "1" + new "0" forms prefix "10". Cycle 5 (X=1): From S2, X=1 transitions to S3 (Y=1, second overlapping "101" detected!).',
          latex: 'S_3 \\xrightarrow{X=0} S_2 \\;(Y=0) \\xrightarrow{X=1} S_3 \\;(Y=1)',
        },
      ],
      finalAnswer: 'State sequence: S0 -> S1 -> S2 -> S3 (Y=1) -> S2 -> S3 (Y=1)',
      takeaway:
        'In a Moore FSM, output Y is purely a function of the registered state (Y = 1 iff state == S3), guaranteeing that Y only changes synchronously after a rising clock edge.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'Two-Phase Cycle-Accurate Register File & FSM Simulator (C++20)',
      filename: 'sequential_regfile_sim.cpp',
      code: `#include <iostream>
#include <array>
#include <cstdint>

// Cycle-Accurate Rising-Edge D Flip-Flop / Register Modeling:
// Real hardware updates all flip-flops simultaneously on the rising edge.
// In software, we separate combinational evaluation (prepare_next) from the clock edge (tick_rising_edge).
class Register8Bit {
    uint8_t q_curr = 0;
    uint8_t d_next = 0;
public:
    uint8_t read() const { return q_curr; }

    // Glitch-free Write-Enable MUX: D_ff = WE ? D_in : Q_curr
    void prepare_next(uint8_t d_in, bool write_enable, bool sync_reset = false) {
        if (sync_reset) {
            d_next = 0;
        } else {
            d_next = write_enable ? d_in : q_curr;
        }
    }

    // Rising Clock Edge (CLK: 0 -> 1)
    void tick_rising_edge() {
        q_curr = d_next;
    }
};

// 4-Register x 8-Bit Multi-Port CPU Register File (2 Async Read Ports, 1 Clocked Write Port)
class CpuRegisterFile {
    std::array<Register8Bit, 4> regs{};
public:
    // Asynchronous combinational read ports (MUXes indexed by rs1, rs2)
    uint8_t read_port_a(size_t rs1) const { return regs[rs1 & 3].read(); }
    uint8_t read_port_b(size_t rs2) const { return regs[rs2 & 3].read(); }

    // Synchronous write port setup (Decoder enables WE only on destination register rd)
    void setup_write_port(size_t rd, uint8_t write_data, bool reg_write_en) {
        for (size_t i = 0; i < 4; ++i) {
            bool we_i = reg_write_en && (i == (rd & 3));
            regs[i].prepare_next(write_data, we_i);
        }
    }

    void clock_rising_edge() {
        for (auto& r : regs) r.tick_rising_edge();
    }
};

int main() {
    CpuRegisterFile rf;
    // Cycle 1: Load R1 <- 10
    rf.setup_write_port(1, 10, true);
    rf.clock_rising_edge();

    // Cycle 2: Load R2 <- 25
    rf.setup_write_port(2, 25, true);
    rf.clock_rising_edge();

    // Cycle 3: Execute ADD R1, R1, R2 (R1 <- R1 + R2) safely on a single rising edge!
    uint8_t alu_sum = rf.read_port_a(1) + rf.read_port_b(2);
    rf.setup_write_port(1, alu_sum, true);
    std::cout << "Before Rising Edge: R1=" << (int)rf.read_port_a(1) << "\\n";
    rf.clock_rising_edge();
    std::cout << "After Rising Edge:  R1=" << (int)rf.read_port_a(1) << " (10 + 25 = 35)\\n";
    return 0;
}`,
      compilerNotes:
        'Compile with `g++ -std=c++20 -O2 sequential_regfile_sim.cpp`. The two-phase `prepare_next()` + `tick_rising_edge()` pattern is the gold standard in cycle-accurate hardware emulators (like Verilator) so registers reading from each other on the same clock tick never overwrite each other mid-evaluation.',
      annotations: [
        {
          lines: '14-20',
          title: 'Write-Enable Feedback MUX (D_ff = WE ? D_in : Q_curr)',
          explanation:
            'Models the hardware 2-to-1 MUX in front of the D Flip-Flop so every register receives the global clock edge cleanly.',
        },
        {
          lines: '36-41',
          title: 'Write Port Decoder (we_i = RegWrite & (i == rd))',
          explanation:
            'A 2-to-4 decoder asserts Write Enable exclusively on the target register `rd` while all other registers recycle their current `Q` value.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Clock Timing Analyzer & Moore "101" FSM Simulator (Python 3)',
      filename: 'clock_fsm_simulator.py',
      code: `from dataclasses import dataclass

@dataclass
class TimingSpec:
    t_clk_q_ps: float
    t_comb_ps: float
    t_comb_short_ps: float
    t_setup_ps: float
    t_hold_ps: float

    def analyze(self, target_ghz: float) -> dict:
        t_min_ps = self.t_clk_q_ps + self.t_comb_ps + self.t_setup_ps
        f_max_ghz = 1000.0 / t_min_ps
        target_period_ps = 1000.0 / target_ghz
        setup_slack_ps = target_period_ps - t_min_ps
        hold_slack_ps = (self.t_clk_q_ps + self.t_comb_short_ps) - self.t_hold_ps
        return {
            "T_min_ps": round(t_min_ps, 2),
            "f_max_GHz": round(f_max_ghz, 2),
            "setup_slack_ps": round(setup_slack_ps, 2),
            "hold_slack_ps": round(hold_slack_ps, 2),
            "stable": setup_slack_ps >= 0 and hold_slack_ps >= 0,
        }

class Moore101DetectorFSM:
    """Synchronous Moore FSM detecting overlapping '101' bit streams."""
    def __init__(self):
        self.state = "S0"  # Registered Flip-Flop state

    @property
    def output_y(self) -> int:
        # Moore output depends ONLY on current state
        return 1 if self.state == "S3" else 0

    def clock_rising_edge(self, x_bit: int) -> tuple[str, int]:
        transitions = {
            "S0": ("S0", "S1"),
            "S1": ("S2", "S1"),
            "S2": ("S0", "S3"),
            "S3": ("S2", "S1"),
        }
        self.state = transitions[self.state][x_bit & 1]
        return self.state, self.output_y

if __name__ == "__main__":
    spec = TimingSpec(t_clk_q_ps=35, t_comb_ps=190, t_comb_short_ps=20, t_setup_ps=25, t_hold_ps=45)
    print("Timing @ 4.0 GHz:", spec.analyze(4.0))

    fsm = Moore101DetectorFSM()
    stream = [1, 0, 1, 0, 1]
    print("Moore 101 Stream Trace:", [fsm.clock_rising_edge(b) for b in stream])`,
      compilerNotes:
        'Notice that in `Moore101DetectorFSM`, `output_y` is a pure function of `self.state` (`1 if self.state == "S3" else 0`), demonstrating why Moore outputs are immune to mid-cycle glitches on `x_bit`.',
      annotations: [
        {
          lines: '12-23',
          title: 'Static Timing Analysis (STA) Equations',
          explanation:
            'Computes `T_min`, `f_max` in GHz, Setup Slack (`T_target - T_min`), and Hold Slack (`t_clk_q + t_comb_short - t_hold`).',
        },
        {
          lines: '34-43',
          title: 'Synchronous Rising-Edge State Transition',
          explanation:
            'Advances `self.state` strictly on `clock_rising_edge(x_bit)` using the state transition table.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch12-q1',
      number: 1,
      title: 'Maximum Safe Clock Frequency (f_max in GHz)',
      category: 'Clock Timing Physics',
      prompt:
        'A pipelined CPU stage has flip-flop Clock-to-Q delay `t_clk-q = 30 ps`, combinational ALU critical-path delay `t_comb = 140 ps`, setup time `t_setup = 30 ps`, and hold time `t_hold = 20 ps`. What is the maximum safe clock frequency `f_max` in GHz?',
      placeholder: 'e.g., 5.0 or 5',
      expectedKeywords: ['5'],
      acceptedAnswers: ['5', '5.0', '5.00', '5 GHz', '5.0 GHz'],
      hint1: {
        title: 'Compute Minimum Clock Period T_min First (Ignore t_hold for f_max!)',
        nudge:
          'Does hold time t_hold affect the minimum clock period T_min? No! T_min is the sum of t_clk-q, t_comb, and t_setup.',
        labActionLabel: 'Set t_clk-q=30, t_comb=140, t_setup=30 in the Timing Analyzer',
      },
      hint2: {
        title: 'Convert Picoseconds to Gigahertz',
        skeleton: 'T_min = 30 + 140 + 30 = 200 ps = 0.2 ns. Now compute f_max = 1000 / T_min(ps).',
        latex: 'T_{\\min} = 30 + 140 + 30 = 200\\text{ ps} \\implies f_{\\max} = \\frac{1000\\text{ ps}}{200\\text{ ps}} = 5.0\\text{ GHz}',
      },
      fullSolution: {
        explanation:
          'The minimum clock period is T_min = t_clk-q + t_comb + t_setup = 30 + 140 + 30 = 200 ps (0.20 ns). Converting to Gigahertz yields f_max = 1000 ps / 200 ps = 5.0 GHz.',
        latex: 'T_{\\min} = 200\\text{ ps}, \\qquad f_{\\max} = \\frac{1}{0.20\\text{ ns}} = 5.0\\text{ GHz}',
        finalValue: '5',
      },
    },
    {
      id: 'ch12-q2',
      number: 2,
      title: 'Hold-Time Violation Diagnosis',
      category: 'Clock Timing Physics',
      prompt:
        'Suppose two back-to-back D Flip-Flops (`Q_1` wired directly to `D_2` with `t_comb,short = 0 ps`) have `t_clk-q = 25 ps` and `t_hold = 40 ps`. To prevent a Hold-Time Violation (`t_clk-q + t_comb,short >= t_hold`), what is the minimum delay (in picoseconds) of buffer gates that must be inserted between `Q_1` and `D_2`?',
      placeholder: 'Enter an integer in ps',
      expectedKeywords: ['15'],
      acceptedAnswers: ['15', '15 ps', '15ps'],
      hint1: {
        title: 'Check the Hold-Time Inequality',
        nudge:
          'We need t_clk-q + t_buffer >= t_hold. Right now, the new signal arrives at 25 ps, while the capturing flip-flop needs the old input held steady for 40 ps.',
      },
      hint2: {
        title: 'Solve for t_buffer',
        skeleton: '25 + t_buffer >= 40 -> t_buffer >= 40 - 25.',
        latex: 't_{\\text{buffer}} \\ge t_{\\text{hold}} - t_{\\text{clk-q}} = 40 - 25 = 15\\text{ ps}',
      },
      fullSolution: {
        explanation:
          'To satisfy the hold-time constraint t_clk-q + t_comb,short >= t_hold, the shortest path between the flip-flops must be at least 40 ps. Since t_clk-q = 25 ps, inserting a buffer with at least 40 - 25 = 15 ps of propagation delay resolves the hold-time violation.',
        latex: 't_{\\text{buffer}} \\ge 40\\text{ ps} - 25\\text{ ps} = 15\\text{ ps}',
        finalValue: '15',
      },
    },
    {
      id: 'ch12-q3',
      number: 3,
      title: 'Gated D-Latch vs. Rising-Edge D Flip-Flop Output',
      category: 'Latches vs. Flip-Flops',
      prompt:
        'A Rising-Edge D Flip-Flop currently holds `Q = 0`. At the rising clock edge (`CLK: 0 -> 1`), input `D = 1`. Halfway through the high clock phase (while `CLK` is still `1`), `D` drops to `0`. What is the flip-flop output `Q` at the end of the high clock phase (`0` or `1`)?',
      placeholder: 'Enter 0 or 1',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', 'Q=1'],
      hint1: {
        title: 'When Does a Rising-Edge D Flip-Flop Sample D?',
        nudge:
          'Unlike a level-sensitive D-Latch (which stays transparent while CLK=1), a Master-Slave Rising-Edge D Flip-Flop locks its Master latch the instant CLK rises from 0 to 1.',
        labActionLabel: 'Verify in Preset 2 (Rising-Edge D Flip-Flop) by toggling D while CLK=1',
      },
      hint2: {
        title: 'Evaluate Q at the Rising Edge',
        skeleton:
          'At the 0 -> 1 rising edge, D was 1, so Q became 1. Changes to D while CLK remains 1 are ignored until the NEXT rising edge.',
        latex: 'Q(t^+) = D(t_{\\uparrow}) = 1',
      },
      fullSolution: {
        explanation:
          'A Rising-Edge D Flip-Flop samples input D strictly on the 0 -> 1 transition of CLK. Because D = 1 at the rising edge, Q latches 1 and completely ignores D dropping to 0 while CLK = 1.',
        latex: 'Q = D(t_{\\uparrow}) = 1',
        finalValue: '1',
      },
    },
    {
      id: 'ch12-q4',
      number: 4,
      title: '4-Bit Register with Write-Enable (WE) MUX',
      category: 'Registers & Register Files',
      prompt:
        'A 4-bit synchronous CPU register currently stores `Q = 1010_2` (`10`). Prior to the next rising clock edge, the input bus is driven to `D_in = 1111_2` (`15`), `SyncReset = 0`, and `WriteEnable (WE) = 0`. When the rising clock edge (`CLK ↑`) arrives, what 4-bit binary value does the register store afterward?',
      placeholder: 'e.g., 1010',
      expectedKeywords: ['1010'],
      acceptedAnswers: ['1010', '0b1010', '1010_2'],
      hint1: {
        title: 'Inspect the Write-Enable MUX Equation',
        nudge:
          'When WE = 0, which channel does the 2-to-1 MUX in front of the flip-flops select: D_in or the recycled output Q?',
        labActionLabel: 'Set WE=0 in Preset 3 (4-Bit CPU Register) and pulse CLK ↑',
      },
      hint2: {
        title: 'Evaluate D_ff = (~WE & Q) | (WE & D_in)',
        skeleton: 'With WE = 0, D_ff = Q = 1010_2. On the rising clock edge, the flip-flops re-latch 1010_2.',
        latex: 'D_{\\text{ff}} = (1 \\cdot 1010_2) + (0 \\cdot 1111_2) = 1010_2',
      },
      fullSolution: {
        explanation:
          'When Write Enable (WE) is 0, the register\'s input multiplexer routes the current output Q (1010_2) back into the D Flip-Flops, ignoring D_in (1111_2). Thus, on the rising clock edge, the register retains 1010.',
        latex: 'Q_{\\text{next}} = Q_{\\text{curr}} = 1010_2',
        finalValue: '1010',
      },
    },
    {
      id: 'ch12-q5',
      number: 5,
      title: 'Synchronous 4-Bit Binary Counter Next-State',
      category: 'Counters & State Machines',
      prompt:
        'In a 4-bit synchronous binary counter (`Q_3 Q_2 Q_1 Q_0`), the next-state logic is `D_k = Q_k ^ (Q_{k-1} & ... & Q_0)`. If the counter currently holds `0111_2` (`7`), what 4-bit binary value is presented on the flip-flop inputs `D[3:0]` just before the next rising clock edge?',
      placeholder: 'e.g., 1000',
      expectedKeywords: ['1000'],
      acceptedAnswers: ['1000', '0b1000', '1000_2'],
      hint1: {
        title: 'Which Bits Toggle When Going from 7 (0111_2) to 8?',
        nudge:
          'Because Q_2 = 1, Q_1 = 1, and Q_0 = 1 are all 1, their carry product is 1, causing bit 3 to toggle from 0 to 1 while bits 2, 1, 0 toggle from 1 to 0.',
      },
      hint2: {
        title: 'Compute D_3, D_2, D_1, D_0',
        skeleton: 'D_0 = ~1 = 0; D_1 = 1 ^ 1 = 0; D_2 = 1 ^ (1&1) = 0; D_3 = 0 ^ (1&1&1) = 1.',
        latex: 'D_{3..0} = 0111_2 + 1 = 1000_2',
      },
      fullSolution: {
        explanation:
          'In a synchronous binary counter holding 0111_2 (7), the combinational next-state logic computes Q + 1 = 1000_2 (8) on D[3:0] so that all four flip-flops transition simultaneously to 1000_2 on the next rising clock edge.',
        latex: 'D_{3..0} = 1000_2',
        finalValue: '1000',
      },
    },
    {
      id: 'ch12-q6',
      number: 6,
      title: 'SR Latch Forbidden Input Combination',
      category: 'Bistable Latches',
      prompt:
        'In a cross-coupled NOR gate SR Latch, which 2-bit input combination `(S, R)` forces both `Q = 0` and `Q_bar = 0` and creates a metastability race condition if both inputs simultaneously drop to `0`? Enter the two bits as `SR` (e.g., `00`, `01`, `10`, or `11`).',
      placeholder: 'e.g., 11',
      expectedKeywords: ['11'],
      acceptedAnswers: ['11', 'S=1, R=1', '1, 1'],
      hint1: {
        title: 'When Do Both NOR Gates Output 0 Simultaneously?',
        nudge:
          'A NOR gate outputs 0 whenever at least one of its inputs is 1. Test S=1 and R=1 in Preset 1 of the lab.',
        labActionLabel: 'Toggle S=1 and R=1 in Preset 1 (SR Latch)',
      },
      hint2: {
        title: 'Evaluate Q and Q_bar for S=1, R=1',
        skeleton: 'Q = ~(R | Q_bar) = ~(1 | Q_bar) = 0, and Q_bar = ~(S | Q) = ~(1 | Q) = 0.',
        latex: 'S = 1,\\; R = 1 \\implies Q = 0,\\; \\overline{Q} = 0 \\text{ (Forbidden State } 11\\text{)}',
      },
      fullSolution: {
        explanation:
          'Asserting both Set and Reset simultaneously (SR = 11) forces both cross-coupled NOR gates to output 0, violating Q_bar = ~Q and causing a metastable race if S and R return to 00 together.',
        latex: '(S, R) = (1, 1) \\implies 11',
        finalValue: '11',
      },
    },
  ],
  miniProject: {
    title: 'Cycle-Accurate CPU Register File, Static Timing Analyzer & FSM Engine',
    tagline:
      'Build a two-phase cycle-accurate sequential simulator that enforces edge-triggered register updates, checks picosecond setup/hold slack, and runs a synchronous Moore FSM.',
    overview:
      'In software, writing `R1 = R2; R2 = R1;` executes sequentially, overwriting `R1` before `R2` reads it. In synchronous hardware, two flip-flops wired to swap values (`D1 = Q2, D2 = Q1`) swap cleanly on the same rising clock edge! In this mini-project, you will build a two-phase (`prepare_next` + `tick_rising_edge`) 4-register CPU Register File, a picosecond Static Timing Analyzer (`T_min`, `f_max`, Setup/Hold check), and a synchronous Moore sequence detector.',
    specifications: [
      'Implement a two-phase `Register8Bit` class with `prepare_next(d_in, we, reset)` and `tick_rising_edge()` so simultaneous swaps (`R1 <-> R2`) and self-accumulations (`R1 <- R1 + R2`) behave identically to edge-triggered silicon.',
      'Implement a 4-register `RegisterFile` with 2 combinational read ports (`read_a`, `read_b`) and 1 decoded synchronous write port.',
      'Implement `check_timing(t_clk_q, t_comb, t_comb_short, t_setup, t_hold, target_ghz)` returning `T_min_ps`, `f_max_ghz`, `setup_ok`, and `hold_ok`.',
      'Verify that slow clock speeds NEVER fix a hold-time violation while lowering `target_ghz` below `f_max_ghz` resolves a setup-time violation.',
    ],
    cppStarterCode: `#include <iostream>
#include <array>
#include <cstdint>

struct Reg8 {
    uint8_t q = 0;
    uint8_t d_next = 0;
    void prepare(uint8_t d_in, bool we, bool reset = false) {
        d_next = reset ? 0 : (we ? d_in : q);
    }
    void tick() { q = d_next; }
};

int main() {
    // Simultaneous hardware swap test: R0 (10) <-> R1 (99) on a SINGLE rising clock edge
    Reg8 r0{10, 10}, r1{99, 99};
    r0.prepare(r1.q, true);
    r1.prepare(r0.q, true);
    r0.tick();
    r1.tick();
    std::cout << "After 1 Clock Edge Swap: R0=" << (int)r0.q << " R1=" << (int)r1.q << "\\n";
    return 0;
}`,
    pythonStarterCode: `class Reg8:
    def __init__(self, initial: int = 0):
        self.q = initial & 0xFF
        self.d_next = self.q

    def prepare(self, d_in: int, we: bool, reset: bool = False):
        if reset:
            self.d_next = 0
        else:
            self.d_next = (d_in & 0xFF) if we else self.q

    def tick(self):
        self.q = self.d_next

# Test simultaneous register swap on a single rising clock edge
r0, r1 = Reg8(10), Reg8(99)
r0.prepare(r1.q, we=True)
r1.prepare(r0.q, we=True)
r0.tick()
r1.tick()
print(f"After 1 Rising Edge Swap: R0={r0.q}, R1={r1.q}")`,
    testCases: [
      {
        id: 'ch12-tc1',
        input: 'Single-cycle synchronous swap: R0 = 10, R1 = 99; D0 = Q1, D1 = Q0; 1 Rising Edge ↑',
        expectedOutput: 'R0 = 99, R1 = 10 after 1 clock edge',
        rationale:
          'Verifies that separating combinational D setup from the rising-edge Q update prevents sequential software overwrite bugs.',
      },
      {
        id: 'ch12-tc2',
        input: 'Write-Enable MUX Hold: R0 = 42, D_in = 255, WE = 0; 1 Rising Edge ↑',
        expectedOutput: 'R0 = 42 (unchanged)',
        rationale:
          'Verifies that when WE = 0, the feedback MUX recycles Q back into D without gating the clock.',
      },
      {
        id: 'ch12-tc3',
        input: 'Timing Check: t_clk-q = 35 ps, t_comb = 190 ps, t_setup = 25 ps, t_comb,short = 20 ps, t_hold = 45 ps',
        expectedOutput: 'T_min = 250 ps, f_max = 4.00 GHz, Hold Slack = +10 ps (SAFE)',
        rationale:
          'Verifies accurate critical-path setup and shortest-path hold-time static timing equations.',
      },
      {
        id: 'ch12-tc4',
        input: 'Moore "101" FSM with overlapping serial bit stream X = [1, 0, 1, 0, 1]',
        expectedOutput: 'States = [S1, S2, S3, S2, S3], Outputs Y = [0, 0, 1, 0, 1]',
        rationale:
          'Verifies synchronous state transitions and overlapping sequence detection.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch12-chk1',
        label: 'Two-Phase Rising-Edge Isolation',
        verificationDetail:
          'Confirm all registers sample their D inputs during `prepare()` before any `q` output changes during `tick()`.',
      },
      {
        id: 'ch12-chk2',
        label: 'Ungated Clock with Write-Enable MUX',
        verificationDetail:
          'Confirm `WE` selects between `d_in` and `q` inside `prepare()` while `tick()` fires unconditionally on every rising clock edge.',
      },
      {
        id: 'ch12-chk3',
        label: 'Setup vs. Hold Constraint Independence',
        verificationDetail:
          'Confirm `f_max` depends on `t_clk-q + t_comb + t_setup`, whereas `hold_ok` depends strictly on `t_clk-q + t_comb_short >= t_hold`.',
      },
      {
        id: 'ch12-chk4',
        label: 'Glitch-Free Moore Output',
        verificationDetail:
          'Confirm the Moore FSM output is computed purely from the current state register without direct combinational dependency on `X`.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 12 Boss Gate: The Clock & Sequential Timing Master',
    examinerPersona:
      'You are Principal Silicon Timing Architect Dr. Chronos. You test whether the student truly understands bistable feedback latches vs. rising-edge master-slave flip-flops, why level-sensitive latches race in CPU feedback loops, how to calculate picosecond setup/hold margins and maximum GHz clock frequencies, and how write-enable registers and FSMs work.',
    syllabusTopics: [
      'Cross-coupled NOR SR Latches, bistable feedback, and why S=1, R=1 causes metastability',
      'Level-sensitive Gated D-Latches (transparent when CLK=1) vs. Master-Slave Rising-Edge D Flip-Flops (sampling strictly on CLK 0 -> 1)',
      'Why CPU datapaths with feedback loops (`R1 <- R1 + R2`) fail with level-sensitive latches and require edge-triggered flip-flops',
      'Static Timing Analysis: $T_{\\min} = t_{\\text{clk-q}} + t_{\\text{comb}} + t_{\\text{setup}}$, $f_{\\max} = 1 / T_{\\min}$, and hold-time constraint $t_{\\text{clk-q}} + t_{\\text{comb,short}} \\ge t_{\\text{hold}}$',
      'Glitch-free Register Write-Enable (`WE`) MUX design (and why gating the clock wire with an AND gate is dangerous)',
      'Multi-port CPU Register Files, synchronous binary counters, and Moore vs. Mealy Finite State Machines',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask a deep conceptual question explaining WHY a CPU feedback path like `R1 <- R1 + 1` fails if built with level-sensitive Gated D-Latches instead of Rising-Edge D Flip-Flops, OR why lowering the clock frequency can fix a Setup Time violation but can NEVER fix a Hold Time violation.',
      q2CalculationFocus:
        'Give an unseen set of picosecond delays (`t_clk-q`, `t_comb`, `t_comb,short`, `t_setup`, `t_hold` — different from 35/190/25 and 30/140/30) and ask the student to calculate `T_min` in ps, `f_max` in GHz, and check whether a Hold Time violation occurs.',
      q3AppliedScenarioFocus:
        'Present a real-world sequential hardware scenario—such as explaining why putting an AND gate on the clock wire (`CLK & WE`) causes false clock edges and how the Write-Enable feedback MUX solves it, or tracing a 2-bit synchronous counter / Moore FSM across a short unseen input sequence.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly explains transparent race-through during the high half-cycle (`CLK=1`) or proves that the clock period $T_{\\text{clk}}$ does not appear in $t_{\\text{clk-q}} + t_{\\text{comb,short}} \\ge t_{\\text{hold}}$.',
      'Award full credit on Q2 if `T_min`, `f_max` in GHz, and the hold-time margin are computed accurately.',
      'Award full credit on Q3 if the student correctly describes the Write-Enable feedback MUX (`D = WE ? D_in : Q`) or accurately traces the synchronous state transitions.',
    ],
  },
};
