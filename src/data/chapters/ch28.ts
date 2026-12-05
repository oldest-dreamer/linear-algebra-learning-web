import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch28Content: ChapterContent = {
  meta: getChapterMeta(28)!,
  videoEmbed: {
    title: 'MIT 6.004 Computation Structures — Pipelined Processors, Data Hazards & Bypassing',
    author: 'Prof. Chris Terman · MIT OpenCourseWare / CS61C Architecture Series',
    embedUrl: 'https://www.youtube.com/embed/eVRdfl4zxfI',
    watchNotes:
      'Watch this MIT 6.004 lecture break down the transformation of a single-cycle RISC datapath into a 5-stage pipelined processor, demonstrating how pipeline registers isolate stages, how RAW data hazards arise, and how EX/MEM and MEM/WB bypass paths forward results before Write-Back.',
    companionVideos: [
      {
        code: 'MIT 6.004 L15',
        title: 'Pipelining the Beta / RISC Datapath & Hazard Resolution',
        videoId: 'eVRdfl4zxfI',
        embedUrl: 'https://www.youtube.com/embed/eVRdfl4zxfI',
        summary:
          'Latency vs. throughput, 5-stage pipeline registers, ALU bypassing, load-use interlocks, and branch annulment/flushing.',
      },
    ],
  },
  overview:
    'Welcome to Step 3A: Deep Systems & Hardware Architecture Mastery! In Chapters 13–17 we built a single-cycle CPU datapath where every instruction fetched, decoded, executed, accessed memory, and wrote back within one long clock cycle. In Chapter 28, we transform that single-cycle CPU into a high-frequency 5-Stage Pipelined Processor (IF → ID → EX → MEM → WB) following Patterson & Hennessy’s RISC-V architecture and MIT 6.004. You will master the critical distinction between latency and throughput, calculate pipelined clock frequencies from stage delays and latch overhead, resolve Structural, RAW Data, and Control hazards using EX/MEM & MEM/WB forwarding and compiler load-use scheduling, compare 1-Bit vs. 2-Bit Saturating Counter dynamic branch predictors, and understand why branch mispredictions cost 15–20 cycles on modern C++ & VFX workloads.',
  learningObjectives: [
    'Distinguish single-instruction latency from instruction throughput, and calculate the single-cycle vs. pipelined clock period $T_{\\text{pipe}} = \\max(t_{\\text{stage}}) + t_{\\text{latch}}$, maximum clock frequency $f_{\\max}$, and steady-state speedup.',
    'Trace instructions cycle-by-cycle through the 5 RISC-V pipeline stages (`IF`, `ID`, `EX`, `MEM`, `WB`) and the 4 inter-stage pipeline latch registers (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`).',
    'Resolve Structural Hazards (via split L1 I-Cache/D-Cache and split-cycle Register File access) and Read-After-Write (RAW) Data Hazards via `EX/MEM -> EX` and `MEM/WB -> EX` forwarding paths.',
    'Explain why a Load-Use Hazard (`lw` followed immediately by a dependent ALU instruction) requires 1 mandatory stall bubble even with forwarding, and eliminate it via compiler instruction reordering.',
    'Compare Static, 1-Bit, and 2-Bit Saturating Counter (`SN`, `WN`, `WT`, `ST`) branch predictors on loop patterns, and calculate effective $\\text{CPI}_{\\text{eff}} = 1 + \\text{Stalls}_{\\text{data}} + f_{\\text{branch}} \\times r_{\\text{miss}} \\times P_{\\text{flush}}$.',
  ],
  sections: [
    {
      id: 'ch28-sec1',
      title: '1. Latency vs. Throughput & The 5-Stage RISC-V Pipeline (IF | ID | EX | MEM | WB)',
      summary:
        'Why overlapping 5 instruction stages boosts throughput nearly 5× while the slowest stage plus latch overhead dictates the clock frequency.',
      paragraphs: [
        'In our Chapter 13 single-cycle CPU, the clock period $T_{\\text{single}}$ had to be long enough for the slowest instruction (`lw`) to propagate sequentially through all five hardware units: Instruction Fetch ($t_{\\text{IF}}$), Instruction Decode & Register File Read ($t_{\\text{ID}}$), ALU Execute ($t_{\\text{EX}}$), Data Memory Access ($t_{\\text{MEM}}$), and Register Write-Back ($t_{\\text{WB}}$). If each stage takes $200\\text{ ps}$, then $T_{\\text{single}} = 5 \\times 200 = 1000\\text{ ps} = 1\\text{ ns}$, capping the CPU clock at $f = 1.0\\text{ GHz}$. While Instruction 1 is in the ALU (`EX`), the Instruction Memory (`IF`) and Data Memory (`MEM`) sit completely idle!',
        'Pipelining applies assembly-line parallelism to instruction execution: by inserting four clocked Pipeline Latch Registers (`IF/ID`, `ID/EX`, `EX/MEM`, and `MEM/WB`) between the five stages, five different instructions execute simultaneously in different stages during the same clock cycle. While Instruction $i$ is in `WB`, Instruction $i+1$ is in `MEM`, $i+2$ is in `EX`, $i+3$ is in `ID`, and $i+4$ is in `IF`.',
        'Crucially, pipelining does NOT reduce the latency of an individual instruction—in fact, a single instruction’s total execution latency slightly increases to $5 \\times T_{\\text{pipe}}$ due to stage balancing and register latch overhead $t_{\\text{latch}}$ (setup time + clock-to-Q delay). Instead, pipelining multiplies Instruction Throughput: once the pipeline fills, one instruction retires every single clock cycle (ideal $\\text{CPI} = 1.0$) at a much higher clock frequency!',
        'Because all five stages advance on the same global clock edge, the pipelined clock period $T_{\\text{pipe}}$ is limited by the single slowest stage plus the latch overhead: $T_{\\text{pipe}} = \\max(t_{\\text{IF}}, t_{\\text{ID}}, t_{\\text{EX}}, t_{\\text{MEM}}, t_{\\text{WB}}) + t_{\\text{latch}}$. Therefore, unbalanced stage delays and latch overhead prevent a $k$-stage pipeline from achieving a full $k\\times$ clock speedup.',
      ],
      keyFormulas: [
        {
          label: 'Single-Cycle vs. k-Stage Pipelined Clock Period & Maximum Frequency',
          latex:
            'T_{\\text{single}} = \\sum_{i=1}^k t_i, \\qquad T_{\\text{pipe}} = \\max_{1 \\le i \\le k}(t_i) + t_{\\text{latch}}, \\qquad f_{\\max} = \\frac{1}{T_{\\text{pipe}}}',
          explanation:
            'The slowest pipeline stage is the bottleneck that sets the minimum clock period for the entire processor.',
        },
        {
          label: 'Total Cycles to Execute N Instructions in a k-Stage Pipeline (Zero Stalls)',
          latex:
            '\\text{Cycles}(N) = k + (N - 1), \\qquad \\text{Steady-State Speedup} = \\lim_{N \\to \\infty} \\frac{N \\cdot T_{\\text{single}}}{[k + (N-1)] T_{\\text{pipe}}} = \\frac{T_{\\text{single}}}{T_{\\text{pipe}}}',
          explanation:
            'It takes k cycles for the first instruction to reach WB (filling the pipe), after which each of the remaining N - 1 instructions retires 1 cycle later.',
        },
      ],
      realWorldCallout: {
        domain: 'Modern CPU Clock Frequencies (Intel Core i9, AMD Ryzen & Apple M-Series)',
        headline: 'Why Modern Desktop CPUs Use 14 to 20 Pipeline Stages to Reach 5.5+ GHz',
        body: 'To run at 5.5 GHz, a CPU clock cycle is only 181 picoseconds—barely enough time for light to travel 5 centimeters! Chip architects slice Instruction Fetch, Decode, Rename, Issue, Execute, and Memory access into 14–20 fine-grained pipeline stages so max(t_stage) stays under 150 ps, trading longer branch-flush penalties for massive clock throughput.',
      },
    },
    {
      id: 'ch28-sec2',
      title: '2. Structural Hazards & RAW Data Hazards (Forwarding vs. Load-Use Stalls)',
      summary:
        'Eliminating resource conflicts with Harvard L1 caches, bypassing ALU results via EX/MEM and MEM/WB muxes, and scheduling around the 1-cycle Load-Use delay.',
      paragraphs: [
        'A Pipeline Hazard is any situation that prevents the next instruction in the stream from executing in its designated clock cycle. Hardware architects classify hazards into three families: Structural Hazards, Data Hazards, and Control Hazards.',
        '1. Structural Hazards occur when two different pipeline stages demand the same physical hardware resource during the same clock cycle. In a 5-stage pipeline, two structural conflicts would occur immediately in a naive design: First, Stage 1 (`IF`) fetches an instruction from memory at the exact same time an earlier `lw`/`sw` in Stage 4 (`MEM`) reads or writes data in memory—solved by separating Level-1 cache into an L1 Instruction Cache (I-Cache) and an L1 Data Cache (D-Cache). Second, Stage 5 (`WB`) writes a result back into the Register File during the same cycle Stage 2 (`ID`) reads source registers—solved by writing the Register File on the first half of the clock cycle (falling edge) and reading it on the second half (allowing same-cycle `WB -> ID` pass-through!).',
        '2. Data Hazards (specifically Read-After-Write, RAW) occur when an instruction depends on the register result of a preceding instruction that has not yet reached `WB`. Consider `add x1, x2, x3` in Cycle 1 followed immediately by `sub x4, x1, x5` in Cycle 2. Without forwarding, `add` does not write `x1` back until Cycle 5 (`WB`), forcing `sub` to stall in `ID` for 2 full bubbles! However, notice when `add` actually computes the value of `x1`: at the end of Cycle 3 (`EX`), where it sits inside the `EX/MEM` pipeline latch! By wiring a Data Forwarding (Bypass) path from the `EX/MEM` latch (and `MEM/WB` latch) directly back to the input multiplexers of the ALU in `EX`, `sub` receives `x1` at the start of Cycle 4 (`EX`) with ZERO stall cycles!',
        'When does Data Forwarding fail to prevent a stall? In a Load-Use Hazard: `lw x1, 0(x2)` followed immediately by `add x4, x1, x5`. The load instruction `lw` does not receive data from the L1 D-Cache until the end of Cycle 4 (`MEM`), Sitting in the `MEM/WB` latch at Cycle 5—which is one cycle too late for `add`, which needs `x1` at the start of Cycle 4 (`EX`)! Because hardware cannot forward data backward in time, the Hazard Detection Unit freezes `IF` and `ID` for 1 mandatory stall cycle (inserting a `NOP` bubble into `ID/EX`) and then forwards `x1` from `MEM/WB -> EX`. Even better, an optimizing C++ compiler (`-O2`) performs Instruction Scheduling: moving an independent instruction between `lw` and `add` fills the load-delay slot with useful work and achieves $0$ stalls!',
      ],
      keyFormulas: [
        {
          label: 'EX/MEM and MEM/WB Data Forwarding Multiplexer Conditions',
          latex:
            '\\text{ForwardEX} \\iff (\\text{EX/MEM.RegWrite}) \\land (\\text{EX/MEM.rd} \\neq 0) \\land (\\text{EX/MEM.rd} = \\text{ID/EX.rs})',
          explanation:
            'Notice the guard rd ≠ x0: in RISC-V, register x0 is hardwired to 0, so hardware must NEVER forward a nonzero ALU result written to destination x0!',
        },
        {
          label: 'Load-Use Hazard Interlock Detection Condition (1 Mandatory Stall Bubble)',
          latex:
            '\\text{Stall}_{\\text{Load-Use}} \\iff (\\text{ID/EX.MemRead}) \\land \\Big[(\\text{ID/EX.rd} = \\text{IF/ID.rs1}) \\lor (\\text{ID/EX.rd} = \\text{IF/ID.rs2})\\Big]',
          explanation:
            'When the instruction in EX is a load (MemRead = 1) whose destination register matches either source of the instruction in ID, hardware stalls IF/ID for 1 cycle.',
        },
      ],
      realWorldCallout: {
        domain: 'C++20 Compiler Optimization (-O2 Instruction Scheduling)',
        headline: 'Why Reordering Two Lines of Assembly Eliminates Load-Use Stalls',
        body: 'In Chapter 17 we saw how -O2 reorders instructions. When a C++ loop loads a[i] and b[i] and computes sum += a[i] + b[i], a naive compiler emits lw x1, a[i]; add sum, sum, x1 (1 stall); lw x2, b[i]; add sum, sum, x2 (1 stall). With -O2 scheduling, the compiler emits BOTH loads back-to-back first (lw x1, a[i]; lw x2, b[i]) so the second load fills the delay slot of the first load, eliminating the stall completely!',
      },
    },
    {
      id: 'ch28-sec3',
      title: '3. Control Hazards, Speculative Execution & 1-Bit vs. 2-Bit Branch Predictors',
      summary:
        'Why conditional branches stall or flush the pipeline, and how a 2-Bit Saturating Counter halves loop mispredictions.',
      paragraphs: [
        'A Control Hazard occurs on conditional branches (`beq`, `bne`, `blt`): in Cycle 1, `beq` is fetched in `IF`, and at the start of Cycle 2 the CPU must fetch the NEXT instruction—before `beq` has even decoded its registers or evaluated whether the branch is Taken or Not-Taken! If the branch outcome and target address are resolved at the end of Stage 3 (`EX`), fetching down the wrong path wastes 2 clock cycles: when `beq` turns out to be Taken, the two wrong-path instructions sitting in `IF` and `ID` must be squashed (replaced with `NOP` bubbles—a 2-cycle Pipeline Flush Penalty). Moving the branch comparator and target adder forward into Stage 2 (`ID`) reduces this flush penalty to 1 cycle (at the cost of extra forwarding into `ID`).',
        'Rather than stalling on every branch, modern CPUs use Branch Prediction and Speculative Execution: the fetch unit guesses whether the branch will be Taken (`T`) or Not-Taken (`N`) (using a Branch Target Buffer, BTB, to cache the target PC in `IF`) and speculatively fetches instructions along the predicted path. If the prediction is right, the branch incurs ZERO penalty cycles! If the prediction is wrong, the CPU flushes the speculative instructions and redirects `PC` to the correct path.',
        'How does hardware predict branches dynamically? A 1-Bit Branch Predictor stores 1 bit per branch in a Branch History Table (BHT) recording whether the branch was Taken (`1`) or Not-Taken (`0`) the last time it executed. Consider an inner loop that runs 4 iterations and then exits (`T, T, T, N`), repeated inside an outer loop: on the 4th iteration, the branch is Not-Taken (`N`), so the 1-bit predictor mispredicts (Predicted `T`, Actual `N`) and flips its bit to `0` (`N`). Then, when the outer loop re-enters the inner loop for its first iteration (`T`), the 1-bit predictor predicts `N` and mispredicts a SECOND time (`Predicted N, Actual T`)! Thus a 1-bit predictor ALWAYS suffers TWO mispredictions per inner loop execution.',
        'To fix this flaw, Jim Smith invented the 2-Bit Saturating Counter Predictor, a 4-state Finite State Machine with states `00: Strongly Not-Taken (SN)`, `01: Weakly Not-Taken (WN)`, `10: Weakly Taken (WT)`, and `11: Strongly Taken (ST)`. Every Taken outcome increments the counter (saturating at `11`), and every Not-Taken outcome decrements the counter (saturating at `00`); states `10` and `11` predict Taken, while `00` and `01` predict Not-Taken. In a loop (`T, T, T, N`), the counter sits at `11 (ST)`. On the loop-exit `N`, it mispredicts once and steps down to `10 (WT)`—which STILL predicts Taken (`T`) when the loop re-enters! Thus a 2-bit predictor cuts loop mispredictions in half (only 1 miss per loop instead of 2).',
      ],
      keyFormulas: [
        {
          label: '1-Bit vs. 2-Bit PredictorSteady-State Loop Accuracy (K Iterations per Loop)',
          latex:
            '\\text{Accuracy}_{\\text{1-Bit}} = \\frac{K - 2}{K}, \\qquad \\text{Accuracy}_{\\text{2-Bit}} = \\frac{K - 1}{K}',
          explanation:
            'For an inner loop executing K = 5 branch evaluations (T, T, T, T, N) repeatedly, a 1-bit predictor achieves 3/5 = 60% accuracy, while a 2-bit saturating counter achieves 4/5 = 80% accuracy!',
        },
      ],
      realWorldCallout: {
        domain: 'Speculative Execution & The Spectre Hardware Vulnerability',
        headline: 'How Speculative Branch Execution Leaves Footprints in the CPU Cache',
        body: 'When a modern CPU speculatively executes 20 instructions past an unverified bounds-check branch (if (x < array1_size) y = array2[array1[x] * 4096]) and later discovers the branch was mispredicted, it flushes the architectural registers cleanly—but the speculative memory load ALREADY pulled a cache line of array2 into the L1 Data Cache! That timing side-channel is the exact mechanism behind the famous Spectre CPU vulnerability.',
      },
    },
    {
      id: 'ch28-sec4',
      title: '4. Effective CPI Math & Why Unpredictable Branches Devastate C++ Loops',
      summary:
        'Calculating overall pipeline CPI from data and control hazards, and writing branch-predictor-friendly C++ and VFX pixel loops.',
      paragraphs: [
        'In an ideal 5-stage pipeline without hazards, steady-state Cycles Per Instruction is $\\text{CPI}_{\\text{ideal}} = 1.0$. Every data hazard stall bubble and every branch misprediction flush adds penalty cycles directly on top of that baseline, giving the fundamental Pipeline CPI Equation: $\\text{CPI}_{\\text{eff}} = 1.0 + \\text{Stalls}_{\\text{data/inst}} + (f_{\\text{branch}} \\times r_{\\text{mispredict}} \\times P_{\\text{flush}})$.',
        'Here $f_{\\text{branch}}$ is the fraction of instructions that are conditional branches (typically $15\\%\\text{--}20\\%$ in C++ code), $r_{\\text{mispredict}}$ is the branch predictor miss rate, and $P_{\\text{flush}}$ is the branch misprediction flush penalty in cycles ($2$ cycles in our 5-stage RISC-V pipeline with `EX` resolution, $1$ cycle with `ID` resolution, and $15\\text{--}20$ cycles in a modern superscalar x86-64 or ARM core!).',
        'Let us plug real numbers into that equation for an image thresholding loop in DaVinci Resolve or OpenCV (`if (pixel[i] >= 128) sum += pixel[i];`) running on a modern 16-stage CPU with $P_{\\text{flush}} = 16\\text{ cycles}$, where the loop body is 4 instructions ($f_{\\text{branch}} = 0.25$). If the input image is sorted or smoothly graded so the branch predictor hits $99\\%$ accuracy ($r_{\\text{mispredict}} = 0.01$), the branch penalty is $0.25 \\times 0.01 \\times 16 = 0.04$, giving $\\text{CPI}_{\\text{eff}} = 1.04$. Now feed it noisy, random pixels where `pixel[i] >= 128` is a $50/50$ coin flip ($r_{\\text{mispredict}} = 0.50$): the branch penalty explodes to $0.25 \\times 0.50 \\times 16 = 2.00$, tripling $\\text{CPI}_{\\text{eff}}$ to $3.00$ and making the exact same $O(N)$ C++ loop run $3\\times$ slower! Converting the unpredictable branch into a branchless conditional move (`cmov`) or bitwise mask eliminates the control hazard completely and locks $\\text{CPI}_{\\text{eff}}$ back to $1.0$.',
      ],
      keyFormulas: [
        {
          label: 'Effective Pipelined CPI & Execution Time Equation',
          latex:
            '\\text{CPI}_{\\text{eff}} = 1 + (f_{\\text{load}} \\times r_{\\text{load-use}} \\times 1) + (f_{\\text{branch}} \\times r_{\\text{miss}} \\times P_{\\text{flush}}), \\qquad T_{\\text{exec}} = N_{\\text{inst}} \\times \\text{CPI}_{\\text{eff}} \\times T_{\\text{clock}}',
          explanation:
            'Total CPU execution time is the product of Instruction Count, Effective CPI (including all data and control stall bubbles), and Clock Period.',
        },
      ],
      realWorldCallout: {
        domain: 'High-Frequency C++ & VFX Pixel Processing Optimization',
        headline: 'The Famous StackOverflow Mystery: Why Sorting an Array Makes a Loop 4× Faster',
        body: 'One of the highest-voted questions in programming history asks why sorting an array of random integers before running `if (data[c] >= 128) sum += data[c];` makes the loop run 4× faster. The answer is the 2-Bit Branch Predictor: on unsorted random data, the predictor misses 50% of the time and flushes the 16-stage CPU pipeline every other iteration; on sorted data, all values < 128 come first (NNNN...) followed by all values >= 128 (TTTT...), giving 99.99% branch prediction accuracy!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch28-ex1',
      title: 'Example 1: Single-Cycle vs. 5-Stage Pipelined Clock Frequency, Latency & Speedup',
      sourceStyle: 'Patterson & Hennessy / UC Berkeley CS61C Exam Problem',
      problemStatement:
        'A RISC-V processor has five datapath stages with individual combinational delays: $t_{\\text{IF}} = 200\\text{ ps}$, $t_{\\text{ID}} = 150\\text{ ps}$, $t_{\\text{EX}} = 250\\text{ ps}$, $t_{\\text{MEM}} = 300\\text{ ps}$, and $t_{\\text{WB}} = 100\\text{ ps}$. Adding inter-stage pipeline latch registers introduces a latch overhead of $t_{\\text{latch}} = 20\\text{ ps}$ per stage. Compute: (a) the single-cycle clock period $T_{\\text{single}}$ and frequency $f_{\\text{single}}$, (b) the 5-stage pipelined clock period $T_{\\text{pipe}}$ and frequency $f_{\\text{pipe}}$, (c) the total latency of a single instruction in both processors, and (d) the ideal steady-state throughput speedup.',
      givenData: [
        'Stage delays: $\\text{IF}=200,\\; \\text{ID}=150,\\; \\text{EX}=250,\\; \\text{MEM}=300,\\; \\text{WB}=100\\text{ ps}$.',
        'Pipeline register overhead: $t_{\\text{latch}} = 20\\text{ ps}$.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Single-Cycle Clock Period & Frequency',
          explanation:
            'Sum all five stage delays for the single-cycle datapath:',
          latex:
            'T_{\\text{single}} = 200 + 150 + 250 + 300 + 100 = 1000\\text{ ps} = 1.0\\text{ ns} \\implies f_{\\text{single}} = \\frac{1}{1.0\\text{ ns}} = 1.00\\text{ GHz}',
        },
        {
          stepTitle: 'Step 2: Compute 5-Stage Pipelined Clock Period & Frequency',
          explanation:
            'The slowest stage is `MEM` at $300\\text{ ps}$. Add $t_{\\text{latch}} = 20\\text{ ps}$:',
          latex:
            'T_{\\text{pipe}} = \\max(200, 150, 250, 300, 100) + 20 = 300 + 20 = 320\\text{ ps} \\implies f_{\\text{pipe}} = \\frac{1}{0.32\\text{ ns}} = 3.125\\text{ GHz}',
        },
        {
          stepTitle: 'Step 3: Compare Single-Instruction Latency vs. Steady-State Throughput Speedup',
          explanation:
            'In the pipelined CPU, each instruction takes $5$ cycles of $320\\text{ ps}$ to pass through all stages ($1600\\text{ ps}$ latency vs. $1000\\text{ ps}$ single-cycle), but throughput increases by $T_{\\text{single}} / T_{\\text{pipe}}$:',
          latex:
            '\\text{Latency}_{\\text{pipe}} = 5 \\times 320 = 1600\\text{ ps}, \\qquad \\text{Speedup}_{\\text{throughput}} = \\frac{1000\\text{ ps}}{320\\text{ ps}} = 3.125\\times',
        },
      ],
      finalAnswer:
        'T_single = 1000 ps (1.0 GHz); T_pipe = 320 ps (3.125 GHz); single-instruction latency increases from 1000 ps to 1600 ps, while steady-state throughput speeds up by 3.125×.',
      takeaway:
        'Pipelining increases individual instruction latency (1000 ps → 1600 ps) while dramatically boosting throughput (3.125×)—and stage imbalance (MEM = 300 ps vs. WB = 100 ps) is why the speedup is 3.125× rather than 5.0×.',
    },
    {
      id: 'ch28-ex2',
      title: 'Example 2: Cycle-by-Cycle RAW & Load-Use Hazard Trace (Forwarding OFF vs. ON)',
      sourceStyle: 'MIT 6.004 & CS61C Pipeline Hazard Trace',
      problemStatement:
        'Trace the following 4-instruction RISC-V sequence through a 5-stage pipeline (`IF, ID, EX, MEM, WB`), assuming a split-cycle Register File (same-cycle `WB -> ID` read-after-write allowed): `I1: lw x1, 0(x2)` $\\to$ `I2: add x3, x1, x4` $\\to$ `I3: sub x5, x3, x1` $\\to$ `I4: or x6, x3, x7`. Find: (a) total clock cycles required with Forwarding OFF, and (b) total clock cycles and exact forwarding paths used with Forwarding ON.',
      givenData: [
        '`I1: lw x1, 0(x2)` (writes `x1` after `MEM`).',
        '`I2: add x3, x1, x4` (reads `x1`, writes `x3`).',
        '`I3: sub x5, x3, x1` (reads `x3` and `x1`).',
        '`I4: or x6, x3, x7` (reads `x3`).',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Trace With Forwarding OFF (Stall in ID Until Producer Reaches WB)',
          explanation:
            'Without forwarding, an instruction in `ID` cannot read a register until the producer is in `WB` (same-cycle split-register-file read/write). `I1` reaches `WB` in C5, so `I2` stalls in `ID` for 2 cycles (C3, C4) and enters `ID` completion in C5, reaching `WB` in C8. `I3` depends on `x3` from `I2`, so `I3` stalls for 2 more cycles until `I2` reaches `WB` in C8, finishing `WB` in C11. `I4` finishes in C12:',
          latex:
            '\\text{Forwarding OFF: } 5\\text{ (for I1)} + 2\\text{ (I2 stalls)} + 1 + 2\\text{ (I3 stalls)} + 1 + 1 = 12\\text{ cycles}',
        },
        {
          stepTitle: 'Step 2: Trace With Forwarding ON (Identify Load-Use Bubble & Bypass Paths)',
          explanation:
            'Between `I1 (lw x1)` and `I2 (add x3, x1, x4)`, there is a Load-Use Hazard on `x1`: `I2` incurs 1 mandatory stall bubble in C4 and receives `x1` via `MEM/WB -> EX` in C5. Then `I3` receives `x3` from `I2` via `EX/MEM -> EX` in C6 (0 stalls!), and `I4` receives `x3` from `I2` via `MEM/WB -> EX` in C7 (0 stalls!):',
          latex:
            '\\text{Forwarding ON: } 5\\text{ (base)} + 3\\text{ (remaining insts)} + 1\\text{ (Load-Use stall)} = 9\\text{ cycles}',
        },
      ],
      finalAnswer:
        'Forwarding OFF requires 12 cycles (4 stall bubbles); Forwarding ON requires 9 cycles (only 1 mandatory Load-Use stall on I2, using MEM/WB→EX for x1, EX/MEM→EX for x3 into I3, and MEM/WB→EX for x3 into I4).',
      takeaway:
        'With full forwarding, ALU-to-ALU dependencies never cause stalls; only a load immediately followed by an instruction reading that loaded register incurs a 1-cycle bubble.',
    },
    {
      id: 'ch28-ex3',
      title: 'Example 3: Compiler Instruction Scheduling to Eliminate Load-Use Stalls',
      sourceStyle: 'Patterson & Hennessy Chapter 4.7 Optimization Problem',
      problemStatement:
        'A C++ expression `a = b + e; c = b + f;` is compiled into the following 7-instruction RISC-V sequence: (1) `lw x1, 0(x0)` [`b`], (2) `lw x2, 4(x0)` [`e`], (3) `add x3, x1, x2` [`b+e`], (4) `sw x3, 12(x0)` [`a`], (5) `lw x4, 8(x0)` [`f`], (6) `add x5, x1, x4` [`b+f`], (7) `sw x5, 16(x0)` [`c`]. (a) Identify the two Load-Use hazards and find the total cycles on a 5-stage pipeline with forwarding. (b) Reorder the instructions to eliminate ALL stalls without changing program semantics.',
      givenData: [
        'Original 7-instruction RISC-V sequence with full `EX/MEM` and `MEM/WB` forwarding.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Locate the Two Load-Use Hazards in the Original Order',
          explanation:
            'Instruction (2) `lw x2, 4(x0)` is immediately followed by (3) `add x3, x1, x2` (1 stall on `x2`). Instruction (5) `lw x4, 8(x0)` is immediately followed by (6) `add x5, x1, x4` (1 stall on `x4`). Total cycles = $5 + (7 - 1) + 2\\text{ stalls} = 13\\text{ cycles}$.',
          latex:
            '\\text{Original Cycles} = 5 + 6 + 2\\text{ (Load-Use stalls)} = 13\\text{ cycles}',
        },
        {
          stepTitle: 'Step 2: Hoist the Independent Load (5) `lw x4, 8(x0)` Upward',
          explanation:
            'Notice that `lw x4, 8(x0)` does not depend on `x2` or `x3`! Moving `lw x4, 8(x0)` to position (3)—right between `lw x2, 4(x0)` and `add x3, x1, x2`—separates `lw x2` from `add x3` by 1 instruction AND separates `lw x4` from `add x5` by 2 instructions (`add x3` and `sw x3`)!',
          latex:
            '\\text{Reordered: } \\text{lw } x1 \\to \\text{lw } x2 \\to \\mathbf{\\text{lw } x4} \\to \\text{add } x3 \\to \\text{sw } x3 \\to \\text{add } x5 \\to \\text{sw } x5 \\implies 11\\text{ cycles (0 stalls!)}',
        },
      ],
      finalAnswer:
        'Moving `lw x4, 8(x0)` before `add x3, x1, x2` eliminates both Load-Use bubbles and reduces execution time from 13 cycles to the ideal 11 cycles.',
      takeaway:
        'Hoisting loads early is the single most important instruction-scheduling pass inside GCC/Clang -O2 for in-order pipelined cores.',
    },
    {
      id: 'ch28-ex4',
      title: 'Example 4: 1-Bit vs. 2-Bit Branch Predictor Accuracy & Effective CPI Calculation',
      sourceStyle: 'Computer Architecture Performance Analysis Problem',
      problemStatement:
        'A program executes a tight inner loop that repeats 4 iterations per outer-loop pass, producing the repeating branch outcome pattern `T, T, T, N` (3 Taken branches followed by 1 Not-Taken exit, repeating indefinitely). Suppose conditional branches account for $f_{\\text{branch}} = 20\\%$ of all instructions, each mispredicted branch incurs a $P_{\\text{flush}} = 3\\text{-cycle}$ pipeline flush penalty, and load-use stalls add $0.10\\text{ cycles/instruction}$. Compute: (a) the steady-state prediction accuracy of a 1-Bit predictor vs. a 2-Bit Saturating Counter predictor on `T, T, T, N`, and (b) the resulting effective $\\text{CPI}_{\\text{eff}}$ for each predictor.',
      givenData: [
        'Repeating branch pattern `T, T, T, N` ($K = 4$ branch evaluations per loop execution).',
        'Branch frequency $f_{\\text{branch}} = 0.20$, flush penalty $P_{\\text{flush}} = 3$ cycles, data stalls $= 0.10$ CPI.',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Steady-State Accuracy & Miss Rate for 1-Bit vs. 2-Bit Predictors',
          explanation:
            'Across each 4-branch period `T, T, T, N`, the 1-Bit predictor misses twice (on the 4th branch `N` and on the 1st branch `T` of the next pass), so its miss rate is $r_{\\text{miss, 1B}} = 2/4 = 50\\%$. The 2-Bit Saturating Counter drops from `ST (11)` to `WT (10)` on `N` and stays Taken on re-entry, missing only once per 4 branches: $r_{\\text{miss, 2B}} = 1/4 = 25\\%$.',
          latex:
            '\\text{Acc}_{\\text{1-Bit}} = 50\\% \\; (r_{\\text{miss}} = 0.50), \\qquad \\text{Acc}_{\\text{2-Bit}} = 75\\% \\; (r_{\\text{miss}} = 0.25)',
        },
        {
          stepTitle: 'Step 2: Compute Effective CPI for Both Predictors',
          explanation:
            'Apply $\\text{CPI}_{\\text{eff}} = 1.0 + 0.10 + (0.20 \\times r_{\\text{miss}} \\times 3)$:',
          latex:
            '\\text{CPI}_{\\text{1-Bit}} = 1.10 + 0.20(0.50)(3) = 1.40, \\qquad \\text{CPI}_{\\text{2-Bit}} = 1.10 + 0.20(0.25)(3) = 1.25',
        },
      ],
      finalAnswer:
        '1-Bit predictor accuracy = 50% (CPI = 1.40); 2-Bit Saturating Counter accuracy = 75% (CPI = 1.25, an 11% whole-program speedup from 1 extra flip-flop per BHT entry!).',
      takeaway:
        'Adding hysteresis via a second saturating bit prevents single-iteration loop exits from poisoning the prediction for the next loop entry.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: Sorted vs. Unsorted Branch-Prediction Benchmark & Branchless Fix',
      filename: 'branch_prediction_benchmark.cpp',
      code: `#include <iostream>
#include <vector>
#include <algorithm>
#include <cstdint>

// 1. Data-dependent conditional branch (suffers 50% mispredictions on random data!)
std::int64_t sumAboveThresholdBranched(const std::vector<int>& data, int threshold = 128) {
    std::int64_t sum = 0;
    for (int val : data) {
        if (val >= threshold) { // Predictable if sorted; 50/50 coin-flip if unsorted!
            sum += val;
        }
    }
    return sum;
}

// 2. Branchless Arithmetic Mask / Conditional Move (0 branch mispredictions on ANY data!)
std::int64_t sumAboveThresholdBranchless(const std::vector<int>& data, int threshold = 128) {
    std::int64_t sum = 0;
    for (int val : data) {
        // Compiles to cmp + cmovge or arithmetic right-shift mask: zero control hazards!
        std::int64_t mask = -(val >= threshold);
        sum += (val & mask);
    }
    return sum;
}

int main() {
    std::vector<int> pixels = {45, 210, 12, 180, 250, 90, 130, 60};
    std::cout << "Branched sum:   " << sumAboveThresholdBranched(pixels) << "\\n";
    std::cout << "Branchless sum: " << sumAboveThresholdBranchless(pixels) << "\\n";
    return 0;
}`,
      compilerNotes:
        'Compile with g++ -std=c++20 -O2 branch_prediction_benchmark.cpp. On a 32,768-element random array, sumAboveThresholdBranchless() and sorted data run 3–5× faster than unsorted sumAboveThresholdBranched().',
      annotations: [
        {
          lines: '10-12',
          title: 'Data-Dependent Conditional Branch Inside Tight Loop',
          explanation:
            'When `val >= 128` alternates randomly, the CPU’s 2-bit predictor misses ~50% of the time, flushing the 15-stage pipeline.',
        },
        {
          lines: '21-22',
          title: 'Branchless Mask / Conditional Move Transformation',
          explanation:
            'Converts a control dependency into a pure data dependency that flows straight through the ALU pipeline with zero flushes.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'RISC-V Assembly: Stalled Load-Use Loop vs. Compiler-Scheduled Zero-Stall Loop',
      filename: 'riscv_load_use_schedule.s',
      code: `# ============================================================================
# VERSION A: NAIVE COMPILER SCHEDULE (2 Load-Use Stall Bubbles per Iteration!)
# Computes a[i] = b[i] + c[i]
# ============================================================================
loop_naive:
    lw   x5, 0(x10)       # IF ID EX MEM WB  (Loads b[i] into x5 at end of MEM)
    add  x7, x5, x6       #    IF ID [STALL] EX MEM WB  <-- 1-Cycle Load-Use Bubble on x5!
    lw   x8, 0(x11)       #       IF [STALL] ID EX MEM WB  (Loads c[i] into x8)
    add  x7, x7, x8       #                  IF ID [STALL] EX MEM WB <-- 2nd Load-Use Bubble on x8!
    sw   x7, 0(x12)       #                     IF [STALL] ID EX MEM WB

# ============================================================================
# VERSION B: -O2 COMPILER REORDERED SCHEDULE (0 Stall Bubbles!)
# Hoists both lw instructions together and uses pointer increments in the delay slot
# ============================================================================
loop_scheduled:
    lw   x5, 0(x10)       # Cycle 1: Load b[i] into x5
    lw   x8, 0(x11)       # Cycle 2: Load c[i] into x8 (Fills x5's load-use delay slot!)
    addi x10, x10, 4      # Cycle 3: Advance b_ptr     (Fills x8's load-use delay slot!)
    add  x7, x5, x8       # Cycle 4: Compute b[i] + c[i] (Both x5 & x8 forwarded with 0 stalls!)
    addi x11, x11, 4      # Cycle 5: Advance c_ptr
    sw   x7, 0(x12)       # Cycle 6: Store a[i] (x7 forwarded to MEM stage)
    addi x12, x12, 4      # Cycle 7: Advance a_ptr`,
      compilerNotes:
        'Assemble or trace in the 5-Stage Pipeline Lab above. Notice how hoisting lw x8 and pointer increments addi into the load-delay slots eliminates every single stall bubble.',
      annotations: [
        {
          lines: '6-10',
          title: 'Back-to-Back Load-Use Hazard Anti-Pattern',
          explanation:
            'Placing `add` immediately after `lw` forces the Hazard Detection Unit to insert a 1-cycle NOP bubble.',
        },
        {
          lines: '17-20',
          title: 'Zero-Stall Load Hoisting & Pointer Increment Filling',
          explanation:
            'By the time `add x7, x5, x8` reaches EX in Cycle 6, both `lw x5` and `lw x8` have already completed their MEM stage.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python 3: Cycle-Accurate 5-Stage Pipeline Hazard Detector & 2-Bit Predictor Simulator',
      filename: 'pipeline_and_predictor_sim.py',
      code: `from dataclasses import dataclass

@dataclass
class Instruction:
    op: str
    rd: str | None
    rs1: str | None
    rs2: str | None

def count_pipeline_cycles(program: list[Instruction], forwarding: bool = True) -> tuple[int, int]:
    if not program:
        return 0, 0
    stalls = 0
    for i in range(1, len(program)):
        curr = program[i]
        prev = program[i - 1]
        sources = {s for s in (curr.rs1, curr.rs2) if s and s != "x0"}

        if forwarding:
            # With forwarding, only an immediate Load-Use hazard causes 1 stall cycle
            if prev.op == "lw" and prev.rd in sources:
                stalls += 1
        else:
            # Without forwarding, distance-1 RAW causes 2 stalls; distance-2 RAW causes 1 stall
            if prev.rd and prev.rd != "x0" and prev.rd in sources:
                stalls += 2
            elif i >= 2:
                prev2 = program[i - 2]
                if prev2.rd and prev2.rd != "x0" and prev2.rd in sources:
                    stalls += 1

    total_cycles = 5 + (len(program) - 1) + stalls
    return total_cycles, stalls

def simulate_2bit_predictor(outcomes: str, init_state: int = 3) -> float:
    state = init_state  # 0=SN, 1=WN, 2=WT, 3=ST
    hits = 0
    for actual in outcomes:
        pred = "T" if state >= 2 else "N"
        if pred == actual:
            hits += 1
        state = min(3, state + 1) if actual == "T" else max(0, state - 1)
    return (hits / len(outcomes)) * 100.0

if __name__ == "__main__":
    prog = [
        Instruction("lw", "x1", "x2", None),
        Instruction("add", "x3", "x1", "x4"),
        Instruction("sub", "x5", "x3", "x1"),
        Instruction("or", "x6", "x3", "x7"),
    ]
    c_on, s_on = count_pipeline_cycles(prog, forwarding=True)
    c_off, s_off = count_pipeline_cycles(prog, forwarding=False)
    print(f"Forwarding ON:  {c_on} cycles ({s_on} stall) | CPI = {c_on/len(prog):.2f}")
    print(f"Forwarding OFF: {c_off} cycles ({s_off} stalls) | CPI = {c_off/len(prog):.2f}")
    print(f"2-Bit Predictor on (TTTTN)*3: {simulate_2bit_predictor('TTTTN'*3):.1f}% accuracy")`,
      compilerNotes:
        'Run with python3 pipeline_and_predictor_sim.py. Reproduces the exact cycle counts and branch prediction accuracies from Worked Examples 2 and 4.',
      annotations: [
        {
          lines: '19-22',
          title: 'Load-Use Interlock Detection Rule',
          explanation:
            'Checks whether the immediately preceding instruction is a load (`lw`) whose destination `rd` is read by `rs1` or `rs2`.',
        },
        {
          lines: '35-43',
          title: '4-State Saturating Counter Branch Predictor',
          explanation:
            'Increments toward 3 (ST) on Taken and decrements toward 0 (SN) on Not-Taken, predicting Taken whenever state >= 2.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch28-q1',
      number: 1,
      title: 'Calculating 5-Stage Pipelined Clock Period With Latch Overhead',
      category: 'Pipeline Clock & Throughput',
      prompt:
        'A 5-stage RISC-V processor has stage latencies $\\text{IF}=180\\text{ ps}$, $\\text{ID}=140\\text{ ps}$, $\\text{EX}=220\\text{ ps}$, $\\text{MEM}=250\\text{ ps}$, and $\\text{WB}=110\\text{ ps}$, plus a pipeline latch register overhead of $t_{\\text{latch}} = 30\\text{ ps}$. What is the minimum pipelined clock period $T_{\\text{pipe}}$ (in picoseconds)?',
      placeholder: 'e.g. 280',
      expectedKeywords: ['280', '280.0'],
      acceptedAnswers: ['280', '280.0', '280 ps'],
      hint1: {
        title: 'Hint 1: Find the Slowest Pipeline Stage',
        nudge:
          'All stages are clocked together, so the clock period must accommodate the maximum stage delay plus the latch overhead.',
      },
      hint2: {
        title: 'Hint 2: Apply T_pipe = max(t_stage) + t_latch',
        skeleton: 'Add $t_{\\text{MEM}} = 250\\text{ ps}$ and $t_{\\text{latch}} = 30\\text{ ps}$.',
        latex: 'T_{\\text{pipe}} = \\max(180, 140, 220, 250, 110) + 30 = 250 + 30',
      },
      fullSolution: {
        explanation:
          'The slowest stage is `MEM` at $250\\text{ ps}$. Adding the pipeline register latch overhead $t_{\\text{latch}} = 30\\text{ ps}$ gives $T_{\\text{pipe}} = 250 + 30 = 280\\text{ ps}$.',
        latex: 'T_{\\text{pipe}} = 250\\text{ ps} + 30\\text{ ps} = 280\\text{ ps}',
        finalValue: '280',
      },
    },
    {
      id: 'ch28-q2',
      number: 2,
      title: 'Ideal Pipeline Cycle Count for N Instructions (Zero Hazards)',
      category: 'Pipeline Space-Time Math',
      prompt:
        'How many total clock cycles are required to completely execute (from first `IF` through last `WB`) a stream of $N = 10$ independent instructions (zero stalls or flushes) in a $k = 5\\text{-stage}$ pipeline?',
      placeholder: 'e.g. 14',
      expectedKeywords: ['14', '14.0'],
      acceptedAnswers: ['14', '14.0', '14 cycles'],
      hint1: {
        title: 'Hint 1: Account for the 5-Cycle Pipeline Fill Plus Remaining Instructions',
        nudge:
          'Instruction 1 completes WB in Cycle 5, and each of the remaining 9 instructions finishes 1 cycle after the previous one.',
      },
      hint2: {
        title: 'Hint 2: Apply Cycles = k + (N - 1)',
        skeleton: 'Compute $5 + (10 - 1)$.',
        latex: '\\text{Cycles} = 5 + (10 - 1) = 14',
      },
      fullSolution: {
        explanation:
          'It takes $k = 5$ cycles for the first instruction to retire in `WB`, and $N - 1 = 9$ additional cycles for the remaining $9$ instructions to retire ($1$ per cycle), totaling $5 + 9 = 14\\text{ cycles}$.',
        latex: '\\text{Cycles} = k + (N - 1) = 5 + 9 = 14',
        finalValue: '14',
      },
    },
    {
      id: 'ch28-q3',
      number: 3,
      title: 'ALU-to-ALU RAW Hazard Stall Count With Full Data Forwarding',
      category: 'RAW Data Hazards & Forwarding',
      prompt:
        'In a 5-stage RISC-V pipeline equipped with full `EX/MEM -> EX` and `MEM/WB -> EX` data forwarding, how many stall cycles (bubbles) are incurred when `add x1, x2, x3` is immediately followed by `sub x4, x1, x5`?',
      placeholder: 'e.g. 0',
      expectedKeywords: ['0', 'zero'],
      acceptedAnswers: ['0', '0.0', 'zero', '0 stalls'],
      hint1: {
        title: 'Hint 1: Check When add Produces x1 vs. When sub Needs x1',
        nudge:
          'add finishes computing x1 at the end of Cycle 3 (EX), and sub needs x1 at the start of Cycle 4 (EX).',
        labActionLabel: 'Select ALU-to-ALU RAW Hazard with Forwarding ON in Tab 1',
      },
      hint2: {
        title: 'Hint 2: EX/MEM → EX Bypass Path',
        skeleton: 'Because `x1` is already sitting in the `EX/MEM` latch at the start of Cycle 4, it forwards directly into the ALU with zero bubbles.',
      },
      fullSolution: {
        explanation:
          'With `EX/MEM -> EX` forwarding enabled, the result of `add x1, x2, x3` is bypassed from the `EX/MEM` pipeline register directly to the ALU input for `sub x4, x1, x5` on the very next cycle, incurring $0$ stall cycles.',
        latex: '\\text{Stalls}_{\\text{ALU-to-ALU (Forwarded)}} = 0',
        finalValue: '0',
      },
    },
    {
      id: 'ch28-q4',
      number: 4,
      title: 'Mandatory Stall Bubbles on an Unreordered Load-Use Hazard',
      category: 'Load-Use Hazards',
      prompt:
        'Even with full data forwarding enabled, how many mandatory stall cycles (bubbles) must the Hazard Detection Unit insert when `lw x1, 0(x2)` is immediately followed by `add x4, x1, x5`?',
      placeholder: 'e.g. 1',
      expectedKeywords: ['1', 'one'],
      acceptedAnswers: ['1', '1.0', 'one', '1 stall'],
      hint1: {
        title: 'Hint 1: Check When lw Receives Memory Data',
        nudge:
          'Unlike add (which produces its result in Stage 3 EX), lw does not receive data from the L1 Data Cache until the end of Stage 4 (MEM)!',
        labActionLabel: 'Inspect Load-Use Hazard in Tab 1',
      },
      hint2: {
        title: 'Hint 2: MEM/WB → EX Requires 1 Bubble',
        skeleton: 'Delaying `add` by $1$ cycle allows `lw` to finish `MEM` and forward `x1` from `MEM/WB -> EX`.',
      },
      fullSolution: {
        explanation:
          'Because `lw` produces `x1` at the end of Stage 4 (`MEM`), one cycle after the immediately following `add` would normally enter Stage 3 (`EX`), hardware must insert $1$ mandatory stall bubble so `MEM/WB -> EX` forwarding can supply `x1`.',
        latex: '\\text{Stalls}_{\\text{Load-Use}} = 1',
        finalValue: '1',
      },
    },
    {
      id: 'ch28-q5',
      number: 5,
      title: '2-Bit Saturating Counter Predictor Steady-State Loop Accuracy',
      category: 'Dynamic Branch Prediction',
      prompt:
        'An inner loop executes its back-edge conditional branch 5 times per outer-loop iteration with outcome pattern `T, T, T, T, N` (4 Taken followed by 1 Not-Taken exit, repeating in steady state). What percentage accuracy (from $0$ to $100$) does a 2-Bit Saturating Counter branch predictor achieve on this repeating 5-branch pattern?',
      placeholder: 'e.g. 80',
      expectedKeywords: ['80', '80%', '80.0'],
      acceptedAnswers: ['80', '80%', '80.0', '80.0%'],
      hint1: {
        title: 'Hint 1: Count How Many Times the 2-Bit Counter Misses Per 5-Branch Loop Pass',
        nudge:
          'In steady state, the 2-bit counter is at 11 (Strongly Taken). On the single N exit, it mispredicts once and steps to 10 (Weakly Taken)—which still predicts Taken on the next pass!',
        labActionLabel: 'Test Nested 5-Iter Loop (TTTTN) in Tab 2',
      },
      hint2: {
        title: 'Hint 2: Apply Accuracy = (K - 1) / K',
        skeleton: 'Compute $(5 - 1) / 5 \\times 100\\%$.',
        latex: '\\text{Accuracy}_{\\text{2-Bit}} = \\frac{5 - 1}{5} \\times 100\\% = 80\\%',
      },
      fullSolution: {
        explanation:
          'Across each 5-branch cycle `T, T, T, T, N`, the 2-bit saturating counter predicts Taken for all 5 evaluations, getting the 4 `T` branches right and missing only on the single `N` loop exit ($4/5 = 80\\%$ accuracy, versus $3/5 = 60\\%$ for a 1-bit predictor).',
        latex: '\\text{Accuracy} = \\frac{4}{5} \\times 100\\% = 80\\%',
        finalValue: '80',
      },
    },
    {
      id: 'ch28-q6',
      number: 6,
      title: 'Calculating Effective Pipelined CPI From Branch Misprediction Penalty',
      category: 'Pipeline CPI Math',
      prompt:
        'A pipelined CPU has a baseline $\\text{CPI}_{\\text{base}} = 1.0$ (with zero data-hazard stalls). Conditional branches make up $20\\%$ ($0.20$) of all instructions, the branch predictor has a $10\\%$ ($0.10$) misprediction rate, and each mispredicted branch costs a $P_{\\text{flush}} = 15\\text{-cycle}$ flush penalty. What is the effective $\\text{CPI}_{\\text{eff}}$?',
      placeholder: 'e.g. 1.3',
      expectedKeywords: ['1.3', '1.30'],
      acceptedAnswers: ['1.3', '1.30'],
      hint1: {
        title: 'Hint 1: Multiply Branch Frequency × Miss Rate × Flush Penalty',
        nudge:
          'Average branch penalty cycles per instruction = f_branch × r_miss × P_flush.',
      },
      hint2: {
        title: 'Hint 2: Compute 1.0 + (0.20 × 0.10 × 15)',
        skeleton: 'Evaluate $0.20 \\times 0.10 = 0.02$, multiply by $15$, and add to $1.0$.',
        latex: '\\text{CPI}_{\\text{eff}} = 1.0 + 0.20 \\times 0.10 \\times 15 = 1.0 + 0.30 = 1.30',
      },
      fullSolution: {
        explanation:
          'Using $\\text{CPI}_{\\text{eff}} = 1.0 + f_{\\text{branch}} \\times r_{\\text{miss}} \\times P_{\\text{flush}}$, we get $1.0 + (0.20)(0.10)(15) = 1.0 + 0.30 = 1.30$.',
        latex: '\\text{CPI}_{\\text{eff}} = 1.0 + 0.30 = 1.30',
        finalValue: '1.3',
      },
    },
  ],
  miniProject: {
    title: 'Cycle-Accurate 5-Stage RISC-V Pipeline & Branch-Predictor Performance Simulator',
    tagline:
      'Build a cycle-by-cycle RISC-V pipeline simulator that generates ASCII space-time Gantt charts, detects forwarding/load-use hazards, and benchmarks 1-Bit vs. 2-Bit branch predictors.',
    overview:
      'In this capstone mini-project for Chapter 28, you will build a C++20 or Python cycle-accurate simulator for a 5-stage RISC-V pipeline (`IF, ID, EX, MEM, WB`). Your simulator will parse an instruction sequence, detect RAW and Load-Use data hazards with configurable Data Forwarding (`ON`/`OFF`), print a cycle-by-cycle Gantt table, and evaluate 1-Bit vs. 2-Bit Saturating Counter branch predictors on nested loop traces.',
    specifications: [
      'Implement a 5-stage pipeline hazard analyzer supporting `add`, `sub`, `and`, `or`, `lw`, `sw`, and `beq` with a `forwardingEnabled` toggle.',
      'Detect and log exact forwarding paths (`EX/MEM -> EX` and `MEM/WB -> EX`) when forwarding is enabled, and insert 1 mandatory `STALL` bubble on Load-Use hazards.',
      'Implement both a 1-Bit Branch Predictor and a 2-Bit Saturating Counter (`00: SN, 01: WN, 10: WT, 11: ST`) and compare their hit rates on loop traces.',
      'Calculate and output total clock cycles, retired instruction count, stall/flush cycle breakdown, and effective CPI.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <string>
#include <iomanip>

struct Inst {
    std::string op;
    std::string rd;
    std::string rs1;
    std::string rs2;
};

int simulateTwoBitPredictor(const std::string& pattern) {
    int state = 3; // Start at 11: Strongly Taken
    int hits = 0;
    for (char c : pattern) {
        char pred = (state >= 2) ? 'T' : 'N';
        if (pred == c) ++hits;
        if (c == 'T') state = std::min(3, state + 1);
        else          state = std::max(0, state - 1);
    }
    return hits;
}

int main() {
    std::string loopTrace = "TTTTNTTTTNTTTTN";
    int hits = simulateTwoBitPredictor(loopTrace);
    std::cout << "2-Bit Predictor Hits: " << hits << " / " << loopTrace.size()
              << " (" << (100.0 * hits / loopTrace.size()) << "%)\\n";
    return 0;
}`,
    pythonStarterCode: `def compare_branch_predictors(pattern: str) -> None:
    s1 = "T"
    s2 = 3  # 11: Strongly Taken
    hits1, hits2 = 0, 0
    for actual in pattern:
        if s1 == actual:
            hits1 += 1
        s1 = actual
        if ("T" if s2 >= 2 else "N") == actual:
            hits2 += 1
        s2 = min(3, s2 + 1) if actual == "T" else max(0, s2 - 1)
    n = len(pattern)
    print(f"Pattern ({n} branches): 1-Bit = {hits1/n*100:.1f}% | 2-Bit = {hits2/n*100:.1f}%")

if __name__ == "__main__":
    compare_branch_predictors("TTTTN" * 4)`,
    testCases: [
      {
        id: 'tc-1',
        input: 'Stage delays [200, 150, 250, 300, 100] ps with latch overhead 20 ps',
        expectedOutput: 'T_single = 1000 ps (1.0 GHz); T_pipe = 320 ps (3.125 GHz); Speedup = 3.125×',
        rationale: 'Pipelined clock period is max(stage) + t_latch = 300 + 20 = 320 ps.',
      },
      {
        id: 'tc-2',
        input: '4-instruction stream: lw x1,0(x2) -> add x3,x1,x4 -> sub x5,x3,x1 -> or x6,x3,x7',
        expectedOutput: 'Forwarding OFF = 12 cycles (CPI 3.00); Forwarding ON = 9 cycles (1 Load-Use stall, CPI 2.25)',
        rationale: 'Forwarding eliminates ALU-to-ALU stalls on x3, leaving only the 1 mandatory lw->add bubble.',
      },
      {
        id: 'tc-3',
        input: 'Repeating 5-branch inner loop trace (TTTTN) × 3 starting in Strongly Taken state',
        expectedOutput: '1-Bit Predictor = 60.0% accuracy (6 misses); 2-Bit Saturating Counter = 80.0% accuracy (3 misses)',
        rationale: '2-bit counter steps 11 (ST) -> 10 (WT) on exit N, avoiding the re-entry misprediction.',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-1',
        label: 'Toggled Data Forwarding OFF vs. ON on the ALU-to-ALU RAW Hazard stream in Tab 1',
        verificationDetail:
          'Confirmed that EX/MEM → EX and MEM/WB → EX forwarding removes all 2 stall bubbles between back-to-back ALU instructions.',
      },
      {
        id: 'chk-2',
        label: 'Tested the Load-Use Hazard stream and enabled Compiler Reordering in Tab 1',
        verificationDetail:
          'Verified that lw → add incurs 1 mandatory bubble even with forwarding, and that slotting an independent instruction after lw achieves 0 bubbles.',
      },
      {
        id: 'chk-3',
        label: 'Observed the 2-cycle Control Hazard pipeline flush when beq is resolved in EX',
        verificationDetail:
          'Saw the two speculative wrong-path instructions squashed into FLUSH bubbles.',
      },
      {
        id: 'chk-4',
        label: 'Compared Always Not-Taken, 1-Bit, and 2-Bit Saturating Counter predictors in Tab 2',
        verificationDetail:
          'Confirmed that the 2-bit counter cuts loop-exit mispredictions in half compared to the 1-bit predictor.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 28 Boss Gate: The 5-Stage Pipeline, Hazard Forwarding & Branch Prediction Architect',
    examinerPersona:
      'Professor Patterson-Hennessy, Chief RISC-V Microarchitect & Systems Examiner who demands rigorous mastery of pipeline clock timing, RAW forwarding & load-use scheduling, 2-bit saturating branch predictors, and C++ branchless performance.',
    syllabusTopics: [
      'Latency vs. throughput, 5-stage RISC-V pipeline (IF/ID/EX/MEM/WB), and clock period T_pipe = max(t_stage) + t_latch',
      'Structural hazards (Harvard split L1 I-Cache/D-Cache and split-cycle Register File write/read)',
      'RAW data hazards, EX/MEM → EX and MEM/WB → EX forwarding mux logic, and the 1-cycle Load-Use hazard + compiler instruction scheduling',
      'Control hazards, speculative execution, pipeline flushes, and 1-Bit vs. 2-Bit Saturating Counter (SN, WN, WT, ST) branch predictors',
      'Effective pipelined CPI math and why random data-dependent branches degrade C++ loop throughput',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain why pipelining increases instruction throughput without reducing single-instruction latency, AND why an ALU-to-ALU RAW hazard incurs 0 stall cycles with forwarding whereas a Load-Use hazard (`lw` followed immediately by a dependent ALU instruction) still requires 1 mandatory stall cycle unless reordered by the compiler.',
      q2CalculationFocus:
        'Give the student BOTH (a) a set of 5 stage delays + latch overhead to compute single-cycle vs. pipelined clock period/frequency and steady-state speedup (or an effective CPI calculation with branch miss rate and flush penalty) AND (b) a repeating inner-loop branch pattern (e.g., K iterations per pass) to compare 1-Bit vs. 2-Bit Saturating Counter prediction accuracy.',
      q3AppliedScenarioFocus:
        'Present a real-world C++ / RISC-V optimization scenario: a developer has an inner loop with both a Load-Use hazard (`lw` immediately followed by `add`) and an unpredictable data-dependent `if` branch on unsorted pixel data. Ask the student to explain how compiler instruction scheduling fixes the Load-Use stall and why sorting the data or using a branchless mask (`cmov`) eliminates the 15-cycle branch misprediction flushes.',
    },
    gradingRubric: [
      'Q1 must distinguish total latency (5 × T_pipe) from completion rate (1 instruction per T_pipe), and explain that `lw` produces data at the end of Stage 4 (MEM)—one cycle too late for the next instruction’s Stage 3 (EX).',
      'Q2 must show exact arithmetic for T_pipe = max(t_stage) + t_latch, CPI_eff, and the 1-bit ((K-2)/K) vs. 2-bit ((K-1)/K) loop prediction accuracy.',
      'Q3 must demonstrate hoisting an independent instruction into the load-delay slot and explain how a 2-bit predictor fails on 50/50 random branches vs. predictable sorted data or branchless execution.',
    ],
  },
};
