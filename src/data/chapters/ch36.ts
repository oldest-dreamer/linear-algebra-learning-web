import { ChapterContent } from '../../types/curriculum';

export const ch36Content: ChapterContent = {
  meta: {
    id: 36,
    code: 'CH-36',
    title: 'Final CoreForge Capstone: Unifying Silicon, Assembly, Linear Algebra & Visual Math',
    subtitle:
      'The Complete 6-Layer Vertical Stack (Math/Physics -> Algorithms -> C++20/SSA -> ISA/Assembly -> Pipeline/Cache/OS/GPU -> CMOS Silicon Gates) & Roofline/AMAT Bottleneck Diagnosis',
    track: 'B',
    step: 3,
    prerequisites: [32, 35],
    labType: 'capstone_full_stack',
    estimatedHours: 8.5,
    tags: [
      '6-Layer Vertical Stack',
      'Pixel-to-Transistor Trace',
      'Roofline + AMAT + Amdahl',
      'Grand CoreForge Synthesis',
    ],
    realWorldAnchor:
      'End-to-End 60 FPS 4K VFX/3D/AI Engine Architecture from Mathematical Equations Down to Silicon Transistors',
    waveAvailable: 18,
  },
  overview:
    'Welcome to the Grand Finale of CoreForge. Having conquered Track A through Chapter 32 (Silicon Gates -> ALU -> 5-Stage Pipelined CPU -> RISC-V/x86-64 Assembly -> Caches -> SIMD/GPU Tensor Cores -> OS Virtual Memory -> Optimizing Compilers) and Track B through Chapter 35 (3Blue1Brown Visual Linear Algebra -> MIT 18.06 SVD & Color Science -> Calculus & Bezier Curves -> Symplectic Physics & Ray Optics -> 3D Camera Homography -> Cooley-Tukey FFT), you will now unite both tracks into a single vertical mental model. You will trace a single 60 FPS 4K frame from pure mathematical equations all the way down to CMOS transistor switching, and master the cross-domain Roofline + AMAT + Amdahl bottleneck diagnosis playbook.',
  videoEmbed: {
    title: 'How Do Graphics Cards Work? Exploring GPU Architecture & The Rendering Pipeline',
    author: 'Branch Education — Hardware & Visual Computing Synthesis',
    embedUrl: 'https://www.youtube.com/embed/h9Z4oGN89MU',
    watchNotes:
      'Watch how 3D homogeneous matrix math, dot-product lighting shaders, SIMD/SIMT warp execution, cache hierarchies, and billions of CMOS floating-point transistors converge inside a modern GPU to render a single frame in under 16.67 milliseconds.',
    companionVideos: [
      {
        code: '3B1B-FINALE',
        title: 'Abstract Vector Spaces | Essence of Linear Algebra Chapter 16',
        videoId: 'TgKwz5Ikpc8',
        embedUrl: 'https://www.youtube.com/embed/TgKwz5Ikpc8',
        summary:
          'Review how linear transformations, eigenbases, and orthogonal projections unify geometry, matrices, differential equations, and Fourier analysis.',
      },
    ],
  },
  learningObjectives: [
    'Trace any real-time computation vertically across all 6 layers of the computing stack: (1) Visual Math & Physics -> (2) Linear Algebra & Algorithmic Complexity -> (3) C++20 & Compiler SSA IR -> (4) ISA Assembly & Machine Code -> (5) Pipeline, Cache, OS Virtual Memory & GPU SIMT -> (6) IEEE-754 Bits & CMOS Silicon Gates.',
    'Apply the unified Cross-Domain Bottleneck Diagnosis Playbook (Roofline Arithmetic Intensity + Amdahl’s Law + Multi-Level Cache/TLB AMAT + Pipeline CPI) to determine whether slow code is Algorithm-Bound, Memory/Cache-Bound, Branch/Divergence-Bound, OS/Swap-Bound, or Compute-Bound.',
    'Combine Track B mathematical reductions (Rank-1 SVD separable kernels, 4×4 homogeneous MVP fusion, O(N log N) FFT convolution, symplectic Semi-Implicit Euler) with Track A hardware optimizations (SoA cache tiling, branchless CMOV/MINMAX, AVX2 FMA vectorization).',
    'Audit and architect production 60+ FPS systems across 3D/VFX rendering, DaVinci/After Effects image processing, systems compilers, and AI tensor inference.',
  ],
  sections: [
    {
      id: 'ch36-sec1',
      title: '1. The Complete 6-Layer Vertical Stack of a Single 16.67 ms Frame (Chapters 1–35 Unified)',
      summary:
        'How a single line of visual math traverses 6 layers of abstraction to flip CMOS transistors and light up a 4K pixel in under 16.67 milliseconds.',
      paragraphs: [
        'Most programmers see either the top of the computing stack (high-level math, shaders, and APIs) or the bottom (bits, assembly, and hardware registers)—rarely both at once. Having completed Chapters 1 through 35, you now possess complete **vertical visibility** across all **6 Layers of Modern Computing**. Let us trace what happens when a 3D engine or DaVinci Resolve compositor renders a single 4K frame ($3840 \\times 2160 = 8,294,400\\text{ pixels}$) inside a $16.67\\text{ ms}$ ($60\\text{ FPS}$) budget:',
        '**Layer 1 (Visual Math, Calculus & Physics — Ch. 5–9, 25–27, 33):** Every vertex $\\vec{p}_m = [X, Y, Z, 1]^T$ is animated along a $C^2$-continuous Cubic Bezier curve or damped symplectic spring ($v_{n+1} = v_n + a\\Delta t,\\; x_{n+1} = x_n + v_{n+1}\\Delta t$), projected through the $4\\times 4$ Homogeneous Camera $\\text{MVP}$ matrix followed by the $1/w_c$ perspective divide ( or an 8-DOF planar homography $H^{-1}$), and shaded via Lambertian dot-product lighting $I = \\max(0, \\hat{n}\\cdot\\hat{l})$, Snell/Fresnel optics, and a $3\\times 3$ DaVinci color-space transformation matrix.',
        '**Layer 2 (Linear Algebra & Algorithmic Complexity — Ch. 3–4, 18–24, 34–35):** Before touching a single line of C++, we optimize the **mathematical complexity** in Layer 2. Instead of inverting a matrix per vertex, we factor $PA = LU$ or $A = QR$ once; instead of a naive $K \\times K$ 2D blur costing $K^2$ multiplies per pixel, we check if the kernel matrix has **Rank 1 in SVD** ($A = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T$) to factor it into two 1D passes costing $2K$ ops—or use the **Cooley-Tukey Radix-2 FFT Convolution Theorem** $\\mathcal{O}(N \\log_2 N)$ for wide bokeh kernels!',
        '**Layer 3 (C++20 Layout & Compiler SSA IR — Ch. 17, 32) $\\to$ Layer 4 (ISA Assembly & SIMD — Ch. 13–16, 30):** In C++20, we organize pixel/vertex buffers in contiguous **Structure-of-Arrays (SoA)** layout with zero struct padding gaps. The compiler parses our code into an AST, lowers it into **Static Single Assignment (SSA) IR** with $\\phi$-nodes, runs Constant Folding, Strength Reduction, Loop-Invariant Code Motion, and converts `std::clamp(x, 0.0f, 1.0f)` into **branchless** `vmaxps`/`vminps` instructions. With `-O3 -mavx2`, the auto-vectorizer emits 256-bit x86-64 AVX2 Fused Multiply-Add (`vfmadd231ps ymm2, ymm0, ymm1`) or RISC-V RVV / GPU PTX machine code.',
        '**Layer 5 (Pipeline, Cache, OS Virtual Memory & GPU SIMT — Ch. 12, 28–31) $\\to$ Layer 6 (IEEE-754 Bits & CMOS Silicon — Ch. 1–2, 9–11):** As the CPU/GPU fetches each instruction, the hardware **MMU** slices the Virtual Address into `[VPN | 12-bit Offset]`, hits in the **TLB** in $1\\text{ cycle}$ to find the Physical Frame Number (with the video file mapped zero-copy via OS **`mmap`**), and pulls a $64\\text{-byte}$ cache line into the **L1 Data Cache** ($99\\%$ hit rate thanks to Row-Major cache tiling!). The 5-stage pipeline forwards results across `EX/MEM` and `MEM/WB` hazard paths with zero branch-mispredict flushes. Finally, inside Layer 6, 32-bit **IEEE-754** sign, 8-bit biased exponent, and 23-bit mantissa wires switch **CMOS P-type and N-type transistors** through a Carry-Lookahead FMA tree, latching the final pixel bits into edge-triggered **D Flip-Flops** before the clock period $T_{\\text{clk}} \\ge t_{\\text{pcq}} + t_{\\text{pd}} + t_{\\text{setup}}$ expires!',
      ],
      keyFormulas: [
        {
          label: 'The 6-Layer End-to-End Frame Execution Time Equation',
          latex:
            'T_{\\text{frame}} = \\underbrace{\\left(\\frac{\\text{Total Algorithmic Operations (Layer 2)}}{\\text{SIMD/SIMT Lanes Executed per Instruction (Layer 4)}}\\right)}_{\\text{Instruction Count } \\text{IC}} \\times \\underbrace{\\text{CPI}_{\\text{pipeline + cache + TLB (Layer 5)}}}_{\\text{Cycles per Instruction}} \\times \\underbrace{T_{\\text{clk (Layer 6)}}}_{\\text{Silicon Clock Period}}',
          explanation:
            'Every single chapter in CoreForge attacks one of the three factors in the Iron Law of Performance: Layer 2 + Layer 4 shrink Instruction Count (IC); Layer 3 + Layer 5 shrink CPI; Layer 6 shrinks T_clk!',
        },
      ],
      realWorldCallout: {
        domain: 'Full-Stack Engine Architecture (Unreal Engine 5, DaVinci Resolve, PyTorch C++ Core)',
        headline: 'Why a 1,000× Speedup Requires Combining Track B Math With Track A Hardware',
        body: 'In Python, a naive 2D convolution loop runs ~40,000× slower than peak hardware. Factoring the kernel via SVD/FFT (Track B Layer 2) gives a 25× algorithmic speedup; rewriting in C++20 with cache tiling (Track A Layer 3/5) gives a 40× memory speedup; and emitting branchless 8-lane AVX2 or 64-lane GPU SIMT FMA instructions (Track A Layer 4/6) adds another 16–50× speedup—multiplying together to turn a 10-second render into an 8-millisecond real-time 120 FPS effect!',
      },
    },
    {
      id: 'ch36-sec2',
      title: '2. The Cross-Domain Bottleneck Diagnosis Playbook (Roofline + AMAT + Amdahl + CPI)',
      summary:
        'A systematic engineering decision tree to diagnose why any program is slow and pick the exact right mathematical or hardware cure.',
      paragraphs: [
        'When a real-world system misses its 60 FPS target, guessing optimizations at random wastes weeks of engineering time. Instead, use the **CoreForge 5-Step Diagnostic Decision Tree** combining **Roofline Arithmetic Intensity (Ch. 30)**, **Multi-Level AMAT & EMAT (Ch. 29, 31)**, **Pipeline CPI (Ch. 28)**, and **Amdahl’s Law (Ch. 28)**:',
        '1. **Is It Algorithm / Complexity-Bound (Layer 1–2)?** Check asymptotic scaling first! If an algorithm is doing $\\mathcal{O}(N^2)$ direct convolution, $\\mathcal{O}(K^2)$ non-separable 2D filtering, repeated $\\mathcal{O}(n^3)$ matrix inversions inside a loop instead of reusing a cached $PA = LU$ factorization, or exploding numerically because of Explicit Euler instead of Semi-Implicit Symplectic Euler (Ch. 26), fix the **math in Layer 2** before touching assembly!',
        '2. **Is It Memory-Bandwidth or Cache/TLB-Bound (Layer 5)?** Compute **Arithmetic Intensity** $\\text{AI} = \\text{FLOPs} / \\text{Bytes}_{\\text{DRAM}}$ and compare against the hardware’s **Roofline Ridge Point** $\\text{AI}_{\\text{ridge}} = \\text{Peak GFLOPS} / \\text{Peak GB/s}$. If $\\text{AI} < \\text{AI}_{\\text{ridge}}$—or if hardware counters show high L1/L2 cache misses ($\\text{AMAT} = t_{\\text{hit}} + \\text{MR}\\cdot\\text{MP}$) or TLB thrashing—your ALUs are starving for data! Cure: switch Column-Major strides to **Row-Major / Cache-Blocked $B \\times B$ Tiles**, convert Array-of-Structs (`AoS`) to **Structure-of-Arrays (`SoA`)**, eliminate struct padding gaps, and fuse multiple memory passes into one.',
        '3. **Is It OS Virtual-Memory Swap or Syscall-Bound (Layer 5)?** If wall-clock time drops by $100\\times\\text{–}1,000\\times$ when working set exceeds physical RAM ($16\\text{ GB}$), inspect Page Fault rates in $\\text{EMAT}$: SSD swap thrashing ($t_{\\text{fault}} \\approx 10^7\\text{ cycles}$) or millions of unbuffered `read()`/`write()` Ring-3 $\\to$ Ring-0 syscall traps are freezing the CPU. Cure: cap cache working sets, buffer I/O, or use memory-mapped files (`mmap`).',
        '4. **Is It Control-Flow Branch / GPU Warp-Divergence-Bound (Layer 3–5)?** If data is warm in L1 cache yet $\\text{CPI} > 1.5$ on CPU or Warp Execution Efficiency $< 50\\%$ on GPU, random data-dependent `if/else` branches inside the hot loop are flushing the CPU pipeline (~15 cycles per mispredict) or serializing 32-thread GPU SIMT warps. Cure: rewrite using **branchless arithmetic**, conditional moves (`cmov`), or SIMD `vminps`/`vmaxps` masks.',
        '5. **Is It Compute-Bound ($\text{AI} > \text{AI}_{\text{ridge}}$ with $99\\%$ Cache Hits)?** Only when data is unit-stride in L1 cache and loops are branchless is the code truly **Compute-Bound**! Cure: unroll loops to hide FMA latency hazards, vectorize across 8-lane **AVX2** / 16-lane **AVX-512**, or offload to **GPU SIMT Warps & $4\\times 4$ Matrix Tensor Cores**.',
      ],
      keyFormulas: [
        {
          label: 'Unified Roofline, AMAT & Amdahl Master Equations',
          latex:
            '\\text{Perf} = \\min(\\text{Peak FLOPS},\\; \\text{AI}\\times \\text{BW}), \\quad \\text{AMAT} = t_{\\text{L1}} + \\text{MR}_{\\text{L1}}(t_{\\text{L2}} + \\text{MR}_{\\text{L2}} t_{\\text{RAM}}), \\quad S_{\\text{total}} = \\frac{1}{(1-f) + \\frac{f}{S_p}}',
          explanation:
            'These three equations quantify the exact ceiling of any hardware optimization before you write a single line of code.',
        },
      ],
      realWorldCallout: {
        domain: 'Systems Engineering Interviews & Production Performance Tuning',
        headline: 'The Golden Rule of CoreForge: Never Vectorize a Cache Miss!',
        body: 'Replacing scalar instructions with 8-wide AVX2 SIMD on an un-tiled column-major matrix loop yields 1.00× speedup because all 8 SIMD lanes simply stall waiting on the same 200-cycle DRAM cache miss. Always fix Layer 2 math and Layer 5 cache locality FIRST, then unleash Layer 4 SIMD/GPU vectorization!',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch36-ex1',
      title: 'Case Study 1: Taking a 4K DaVinci Color-Grade & Gaussian Blur Pipeline from 8 FPS to 125 FPS',
      sourceStyle: 'Full-Stack VFX Engine Optimization Case Study (Ch. 17, 23, 28, 29, 30)',
      problemStatement:
        'A video plugin applies a $3\\times 3$ linear color matrix followed by a $15\\times 15$ Gaussian blur ($K = 15$) and $[0, 1]$ HDR clamping to a $1920 \\times 1080$ RGBA float frame ($N_{\\text{px}} \\approx 2\\times 10^6\\text{ pixels}$). Initially, it runs at a sluggish **$8\\text{ FPS}$ ($125\\text{ ms/frame}$)**. Trace the exact quantitative speedup across three cross-track engineering upgrades: (a) **Track B Layer 2 (SVD Separability):** Factoring the Rank-1 $15\\times 15$ 2D blur kernel into two 1D passes ($15\\times 1$ horizontal then $1\\times 15$ vertical). (b) **Track A Layer 5 (Cache Tiling & Branchless Clamp):** Transposing the vertical pass in $32\\times 32$ L1-resident tiles and replacing `if (c < 0) ... else if (c > 1)` with branchless `vmaxps`/`vminps`, dropping effective $\\text{CPI}$ from $4.2$ down to $1.05$. (c) **Track A Layer 4 (8-Wide AVX2 Vectorization):** Packing 8 pixels per instruction across $80\\%$ of the remaining runtime.',
      givenData: [
        'Initial frame time T_0 = 125.0 ms (8.0 FPS); Blur kernel radius K = 15 (15×15 = 225 taps)',
        'CPI before cache tiling & branchless clamp = 4.20; CPI after = 1.05',
        'AVX2 8-lane vectorization covers f = 0.80 of final execution time with S_p = 8',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Layer 2 Mathematical Reduction via Rank-1 SVD Separable Blur',
          explanation:
            'Because a 2D Gaussian matrix $G_{15\\times 15} = \\vec{g}\\vec{g}^T$ has **Rank 1** ($\sigma_2 = \\dots = \\sigma_{15} = 0$), we replace $K^2 = 225$ multiply-adds per pixel with $2K = 30$ multiply-adds per pixel:',
          latex:
            'S_{\\text{math}} = \\frac{K^2}{2K} = \\frac{225}{30} = \\mathbf{7.5\\times\\text{ fewer FLOPs}} \\implies T_1 = \\frac{125.0\\text{ ms}}{7.5} = \\mathbf{16.67\\text{ ms}}',
        },
        {
          stepTitle: 'Step 2: Layer 5 Cache Tiling + Layer 3 Branchless Clamp CPI Improvement',
          explanation:
            'Eliminating column-stride L1 cache misses on the vertical blur pass via $32\\times 32$ tiles and removing branch mispredicts reduces $\\text{CPI}$ from $4.20$ to $1.05$ ($4.0\\times$ speedup):',
          latex:
            'S_{\\text{cache+branch}} = \\frac{4.20}{1.05} = \\mathbf{4.0\\times} \\implies T_2 = \\frac{16.67\\text{ ms}}{4.0} = \\mathbf{4.17\\text{ ms}}',
        },
        {
          stepTitle: 'Step 3: Layer 4 AVX2 8-Lane SIMD Speedup via Amdahl’s Law',
          explanation:
            'With $f = 0.80$ vectorized by $S_p = 8$, Amdahl’s Law gives $S_{\\text{SIMD}} = 1 / ((1 - 0.80) + 0.80/8) = 1 / 0.30 = 3.33\\times$:',
          latex:
            'T_{\\text{final}} = \\frac{4.17\\text{ ms}}{3.333} = \\mathbf{1.25\\text{ ms/frame}} \\; (\\mathbf{800\\text{ FPS — } 100\\times\\text{ total speedup!}})',
        },
      ],
      finalAnswer:
        'Combined speedup = 7.5× (Rank-1 SVD math) × 4.0× (Cache Tiling + Branchless CPI) × 3.33× (AVX2 SIMD) = 100.0× faster (from 125 ms / 8 FPS down to 1.25 ms / 800 FPS)!',
      takeaway:
        'Neither pure math alone (7.5×) nor pure SIMD alone (3.33×) could deliver 100×; uniting Track B Linear Algebra with Track A Cache + SIMD architecture multiplies their gains together!',
    },
    {
      id: 'ch36-ex2',
      title: 'Case Study 2: End-to-End 3D Vertex Pipeline & Roofline Bandwidth Budget',
      sourceStyle: 'GPU Graphics & Compute Roofline Analysis (Ch. 8, 30, 33)',
      problemStatement:
        'A 3D scene contains $10,000,000$ vertices. Each vertex stores a 3D position and 3D surface normal ($6$ floats $= 24\\text{ bytes}$ input) and writes out a projected 4D clip-space coordinate plus 1 lighting float ($5$ floats $= 20\\text{ bytes}$ output, totaling $44\\text{ bytes}$ of memory traffic per vertex, padded to $48\\text{ bytes}$ vs. $64\\text{ bytes}$). transforming each vertex by the $4\\times 4$ $\\text{MVP}$ matrix ($28$ FLOPs), performing the $1/w$ perspective divide ($3$ FLOPs), and evaluating Lambertian dot-product lighting $\\max(0, \\hat{n}\\cdot\\hat{l})$ ($6$ FLOPs) plus color matrix ($15$ FLOPs) totals $52\\text{ FLOPs/vertex}$ (padded to $55\\text{ FLOPs}$). If a GPU has Peak Compute $= 12,000\\text{ GFLOPS}$ and Peak VRAM Bandwidth $= 600\\text{ GB/s}$: (a) Compute the GPU’s Roofline Ridge Point $\\text{AI}_{\\text{ridge}}$ and the kernel’s Arithmetic Intensity $\\text{AI}$ (using $44\\text{ bytes/vertex}$ and $55\\text{ FLOPs/vertex}$). (b) Determine whether the vertex shader is Memory-Bound or Compute-Bound and calculate its exact execution time per frame.',
      givenData: [
        'Total vertices N_v = 10^7; Work per vertex = 55 FLOPs; Memory traffic = 44 Bytes/vertex',
        'GPU Peak Compute = 12,000 GFLOPS; GPU Peak VRAM Bandwidth = 600 GB/s',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Roofline Ridge Point AI_ridge and Kernel Arithmetic Intensity AI',
          explanation:
            'Divide Peak GFLOPS by Peak GB/s for the hardware ridge point, and divide FLOPs/vertex by Bytes/vertex for the kernel:',
          latex:
            '\\text{AI}_{\\text{ridge}} = \\frac{12,000}{600} = \\mathbf{20.0\\text{ FLOPs/Byte}}, \\qquad \\text{AI}_{\\text{kernel}} = \\frac{55\\text{ FLOPs}}{44\\text{ Bytes}} = \\mathbf{1.25\\text{ FLOPs/Byte}}',
        },
        {
          stepTitle: 'Step 2: Diagnose Bottleneck & Compute Roofline GFLOPS and Frame Time',
          explanation:
            'Because $\\text{AI}_{\\text{kernel}} = 1.25 < 20.0$, the vertex pass is strictly **Memory-Bandwidth-Bound**! Its attainable throughput is $\\text{AI} \\times \\text{BW}$:',
          latex:
            '\\text{Perf} = 1.25 \\times 600\\text{ GB/s} = \\mathbf{750\\text{ GFLOPS}} \\implies T = \\frac{10^7 \\times 55\\text{ FLOPs}}{750 \\times 10^9\\text{ FLOPs/s}} = \\mathbf{0.733\\text{ ms}}',
        },
      ],
      finalAnswer:
        '(a) AI_ridge = 20.0 FLOPs/B, Kernel AI = 1.25 FLOPs/B; (b) Strictly Memory-Bandwidth-Bound at 750 GFLOPS, completing 10 million vertices in 0.733 ms!',
      takeaway:
        'Because the vertex pass is memory-bound (AI = 1.25), packing normals into 16-bit half-floats (halving bytes per vertex) immediately doubles frame rate!',
    },
    {
      id: 'ch36-ex3',
      title: 'Case Study 3: Debugging Three Look-Alike Production Bugs Across the Stack',
      sourceStyle: 'Systems & Scientific Computing Post-Mortem Triage (Ch. 26, 29, 31)',
      problemStatement:
        'Diagnose the exact root cause and single-line fix for three classic production failures: (Bug A) A matrix transpose runs in $2\\text{ ms}$ for a $1000\\times 1000$ float matrix, jumps to $28\\text{ ms}$ at exactly $1024\\times 1024$, and drops back to $2.1\\text{ ms}$ at $1028\\times 1028$. (Bug B) A 4K video scrubber runs at $60\\text{ FPS}$ for the first $90$ frames, then suddenly drops to $0.4\\text{ FPS}$ while the laptop SSD LED stays solid lit. (Bug C) A 60 FPS UI spring animation oscillates smoothly when stiffness $k = 50$, but explodes to `NaN` / infinity within $0.5\\text{ seconds}$ when $k$ is increased or when a background tab drops frame rate to $10\\text{ FPS}$ ($\\Delta t = 0.1\\text{ s}$).',
      givenData: [
        'Bug A: Severe slowdown ONLY when row stride is an exact power of two (1024 floats = 4096 bytes)',
        'Bug B: 150× slowdown after accumulating ~12 GB of uncompressed 4K frames in RAM',
        'Bug C: Spring position x -> infinity when time step dt grows large',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Diagnose Bug A — Power-of-Two Cache Set Conflict & TLB Stride Thrashing (Ch. 29 & 31)',
          explanation:
            'A $1024\\text{-float}$ row is exactly $4096\\text{ bytes}$—a power of two that maps every single column element $A[0][j], A[1][j], A[2][j]$ to the **exact same L1 cache set index** (causing conflict thrashing in a 4-way or 8-way cache) AND jumps across a new $4\\text{ KB}$ Virtual Page on every step (thrashing the 64-entry TLB)!',
          latex:
            '\\text{Fix A: Pad leading dimension to } 1024 + 16 = 1040\\text{ floats AND transpose inside } 32\\times 32\\text{ cache tiles.}',
        },
        {
          stepTitle: 'Step 2: Diagnose Bug B — Virtual Memory Page-Fault Swap Thrashing (Ch. 31)',
          explanation:
            'Once buffered 4K frames exceed physical DRAM frames, every subsequent access triggers a `Valid = 0` Page Fault ($\sim 200\\,\\mu\\text{s} = 10^7\\text{ cycles}$ per 4 KB page swap on the SSD).',
          latex:
            '\\text{Fix B: Cap the application LRU frame cache below physical RAM capacity and stream via } \\texttt{mmap}.',
        },
        {
          stepTitle: 'Step 3: Diagnose Bug C — Explicit Euler Symplectic Energy Gain (Ch. 26)',
          explanation:
            'Explicit Forward Euler updates $x_{n+1} = x_n + v_n\\Delta t$ using the *old* velocity $v_n$, amplifying phase-space area by $1 + \\omega_0^2 \\Delta t^2 > 1$ on every frame untilIEEE-754 exponent overflows to `Inf`/`NaN`!',
          latex:
            '\\text{Fix C: Swap two lines to Semi-Implicit Euler } (v_{n+1} = v_n + a_n\\Delta t;\\; x_{n+1} = x_n + v_{n+1}\\Delta t)\\text{ or Analytical Decay.}',
        },
      ],
      finalAnswer:
        'Bug A = Power-of-2 L1 Cache Conflict + 4 KB Page TLB Stride Thrashing (fix: tile 32×32 + pad stride); Bug B = OS Virtual Memory Swap Thrashing (fix: cap RAM working set / mmap); Bug C = Explicit Euler symplectic instability (fix: Semi-Implicit Euler).',
      takeaway:
        'A full-stack CoreForge engineer immediately distinguishes a cache-set conflict (Bug A) from an OS swap cliff (Bug B) and a numerical ODE instability (Bug C)!',
    },
    {
      id: 'ch36-ex4',
      title: 'Case Study 4: Pixel-to-Transistor Vertical Trace of a Rec.709 Luminance Shader',
      sourceStyle: 'Compiler IR -> AVX2 Assembly -> IEEE-754 Silicon Trace (Ch. 1, 9, 17, 30, 32)',
      problemStatement:
        'Trace the single C++20 expression `float Y = std::clamp(0.2126f * R + 0.7152f * G + 0.0722f * B, 0.0f, 1.0f);` evaluated at $(R, G, B) = (0.5f,\\; 0.5f,\\; 0.5f)$ across: (a) **Layer 1 & 2:** Exact mathematical output $Y$. (b) **Layer 3 & 4:** Compiler SSA IR and x86-64 AVX2 FMA + branchless min/max assembly sequence. (c) **Layer 6:** The exact 32-bit IEEE-754 binary (`Sign | 8-bit Biased Exponent | 23-bit Mantissa`) and hexadecimal representation of $Y = 0.5f$ latched into the FPU output register.',
      givenData: [
        'Rec.709 weights: w_R = 0.2126, w_G = 0.7152, w_B = 0.0722 (note: 0.2126 + 0.7152 + 0.0722 = 1.0000)',
        'Input pixel: R = 0.5, G = 0.5, B = 0.5',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Layer 1–2 Inner Product Evaluation',
          explanation:
            'Because the Rec.709 luminance weights sum to $1.0000$, a neutral gray pixel $(0.5, 0.5, 0.5)$ dots to $Y = 0.5(0.2126 + 0.7152 + 0.0722) = 0.5000$.',
          latex:
            'Y = \\vec{w}_{\\text{Rec709}} \\cdot \\vec{c}_{\\text{RGB}} = 0.5000 \\in [0, 1]',
        },
        {
          stepTitle: 'Step 2: Layer 3–4 SSA IR to Branchless AVX2 FMA Instruction Sequence',
          explanation:
            'The compiler lowers the dot product and `std::clamp` into two Fused Multiply-Adds (`vfmadd231ps`) and two branchless vector clamps (`vmaxps`, `vminps`)—processing 8 pixels simultaneously with zero conditional jumps:',
          latex:
            '\\texttt{vmulps} \\to \\texttt{vfmadd231ps} \\to \\texttt{vfmadd231ps} \\to \\texttt{vmaxps (0.0)} \\to \\texttt{vminps (1.0)} \\quad (\\mathbf{5\\text{ instructions for 8 pixels!}})',
        },
        {
          stepTitle: 'Step 3: Layer 6 IEEE-754 Encoding of Y = 0.5f = 1.0 × 2⁻¹',
          explanation:
            'For $+0.5 = (-1)^0 \\times 1.0_2 \\times 2^{-1}$: Sign $S = 0$; Biased Exponent $E = -1 + 127 = 126 = \\texttt{01111110}_2$; Fractional Mantissa $M = \\texttt{000...0}_2$ (23 zeros):',
          latex:
            '0.5f = \\texttt{0}_{S}\\;\\texttt{01111110}_{E}\\;\\texttt{00000000000000000000000}_{M} = \\mathbf{\\texttt{0x3F000000}}',
        },
      ],
      finalAnswer:
        '(a) Y = 0.5000; (b) 5 branchless AVX2 instructions (vmulps, 2× vfmadd231ps, vmaxps, vminps); (c) IEEE-754 32-bit word = 0x3F000000 (S=0, E=126=01111110₂, M=0).',
      takeaway:
        'You just traced a visual color-science equation from inner-product linear algebra through SSA compiler lowering and AVX2 vector instructions down to its exact 32-bit IEEE-754 transistor bit pattern 0x3F000000!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20: Unified CoreForge 3D MVP + Lambert + DaVinci Color + Cache-Tiled Engine',
      filename: 'coreforge_unified_engine.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O3 -mavx2 -mfma coreforge_unified_engine.cpp -o coreforge_engine',
      code: `#include <iostream>
#include <vector>
#include <array>
#include <cmath>
#include <algorithm>
#include <iomanip>
#include <cstdint>
#include <cstring>

// Layer 3: Structure-of-Arrays (SoA) for unit-stride 64-byte L1 cache lines & AVX2 loads
struct PixelBufferSoA {
    int width, height;
    std::vector<float> r, g, b, luma;
    PixelBufferSoA(int w, int h)
        : width(w), height(h), r(w * h, 0.5f), g(w * h, 0.5f), b(w * h, 0.5f), luma(w * h, 0.0f) {}
};

// Layer 1-5: Cache-Blocked 32x32 Tiled + Branchless Rec.709 Color & Exposure Shader
void runTiledColorShader(PixelBufferSoA& buf, float exposureGain) {
    constexpr int TILE = 32;
    const int W = buf.width, H = buf.height;

    for (int r0 = 0; r0 < H; r0 += TILE) {
        for (int c0 = 0; c0 < W; c0 += TILE) {
            int rMax = std::min(H, r0 + TILE);
            int cMax = std::min(W, c0 + TILE);
            for (int r = r0; r < rMax; ++r) {
                int rowOffset = r * W;
                // Unit-stride +1 inner loop -> auto-vectorizes to AVX2 vfmadd231ps + vmaxps/vminps
                for (int c = c0; c < cMax; ++c) {
                    int idx = rowOffset + c;
                    float y = (0.2126f * buf.r[idx] + 0.7152f * buf.g[idx] + 0.0722f * buf.b[idx]) * exposureGain;
                    buf.luma[idx] = std::clamp(y, 0.0f, 1.0f); // Branchless min/max
                }
            }
        }
    }
}

// Layer 6: Inspect exact 32-bit IEEE-754 hex word entering silicon FPU register
uint32_t floatToRawBits(float f) {
    uint32_t bits = 0;
    std::memcpy(&bits, &f, sizeof(float));
    return bits;
}

int main() {
    PixelBufferSoA frame(64, 64);
    runTiledColorShader(frame, 1.0f);

    float sampleY = frame.luma[0];
    uint32_t ieeeBits = floatToRawBits(sampleY);

    double totalFlops = 64.0 * 64.0 * 7.0; // 3 muls + 2 adds + 2 clamp ops per pixel
    double totalBytes = 64.0 * 64.0 * 16.0; // 3 float reads + 1 float write = 16 B/px

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "Sample Luma Y = " << sampleY
              << " | IEEE-754 Hex = 0x" << std::hex << std::uppercase << ieeeBits << std::dec << "\\n";
    std::cout << "Arithmetic Intensity = " << (totalFlops / totalBytes) << " FLOPs/Byte\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '10-15',
          title: 'Layer 3 & 5: Structure-of-Arrays (SoA) Contiguous Memory Layout',
          explanation:
            'Storing R, G, B, and Luma in separate contiguous float vectors guarantees that an 8-float (32-byte) AVX2 load pulls 8 adjacent pixels with 100% cache-line utilization.',
        },
        {
          lines: '18-37',
          title: 'Layer 1–5: 32×32 Cache-Blocked Tiling & Branchless Clamping',
          explanation:
            'Iterating inside 32×32 tiles keeps the active working set inside the 32 KB L1 data cache while std::clamp compiles to branchless vmaxps/vminps instructions.',
        },
        {
          lines: '40-44',
          title: 'Layer 6: Safe Bit-Cast to 32-Bit IEEE-754 Representation',
          explanation:
            'Uses std::memcpy (avoiding strict-aliasing undefined behavior) to inspect the exact 32-bit IEEE-754 hex pattern 0x3F000000.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python / NumPy: 6-Layer Full-Stack Roofline, AMAT & IEEE-754 Audit Harness',
      filename: 'coreforge_6layer_audit.py',
      compilerNotes: 'Run with: python3 coreforge_6layer_audit.py (requires numpy)',
      code: `import numpy as np
import struct

def ieee754_hex(val: float) -> str:
    bits = struct.unpack('>I', struct.pack('>f', float(val)))[0]
    return f"0x{bits:08X}"

def audit_pipeline(width: int = 1920, height: int = 1080, kernel_k: int = 15):
    num_px = width * height
    naive_flops = num_px * (kernel_k * kernel_k * 2)
    separable_flops = num_px * (2 * kernel_k * 2)
    bytes_accessed = num_px * 16.0  # 4 float32 channels

    ai_separable = separable_flops / bytes_accessed
    amat_tiled = 1.0 + 0.01 * 12.0       # 99% L1 hit rate
    amat_strided = 1.0 + 0.85 * 180.0    # 85% L1/DRAM miss rate on column stride

    print(f"SVD Separable FLOP Reduction: {naive_flops / separable_flops:.1f}x")
    print(f"Arithmetic Intensity (Separable): {ai_separable:.2f} FLOPs/Byte")
    print(f"AMAT Tiled={amat_tiled:.2f} cyc vs Strided={amat_strided:.2f} cyc ({amat_strided/amat_tiled:.1f}x faster)")
    print(f"Layer 6 IEEE-754 of 0.5f: {ieee754_hex(0.5)}")

if __name__ == "__main__":
    audit_pipeline()`,
      annotations: [
        {
          lines: '4-6',
          title: 'Layer 6: IEEE-754 Big-Endian 32-Bit Float Inspector',
          explanation:
            'Packs a Python float into a 32-bit IEEE-754 single-precision word and formats its exact 8-digit hexadecimal representation.',
        },
        {
          lines: '8-20',
          title: 'Cross-Layer Roofline & AMAT Performance Auditor',
          explanation:
            'Quantifies both the Layer 2 Rank-1 SVD FLOP reduction (7.5×) and the Layer 5 AMAT cache-tiling speedup in one unified report.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'x86-64 AVX2 & RISC-V Assembly: Branchless 8-Lane Rec.709 FMA Inner Loop',
      filename: 'coreforge_avx2_kernel.s',
      compilerNotes: 'Generated by clang++ -std=c++20 -O3 -mavx2 -mfma -S',
      code: `; ============================================================================
; CoreForge Layer 4 Hot Loop: 8-Pixel Parallel Rec.709 Luma + Branchless Clamp
; Inputs: rdi = &r[0], rsi = &g[0], rdx = &b[0], rcx = &luma[0], r8 = num_pixels
; YMM Constants: ymm3 = [0.2126f x8], ymm4 = [0.7152f x8], ymm5 = [0.0722f x8]
;                ymm6 = [0.0f x8],    ymm7 = [1.0f x8]
; ============================================================================
.L_coreforge_avx2_loop:
    vmovups     ymm0, ymmword ptr [rdi + rax*4]   ; Load 8 contiguous R floats (32B unit stride)
    vmovups     ymm1, ymmword ptr [rsi + rax*4]   ; Load 8 contiguous G floats
    vmovups     ymm2, ymmword ptr [rdx + rax*4]   ; Load 8 contiguous B floats

    vmulps      ymm0, ymm0, ymm3                  ; ymm0 = 0.2126f * R[i..i+7]
    vfmadd231ps ymm0, ymm1, ymm4                  ; ymm0 += 0.7152f * G[i..i+7] (1-cycle FMA!)
    vfmadd231ps ymm0, ymm2, ymm5                  ; ymm0 += 0.0722f * B[i..i+7]

    vmaxps      ymm0, ymm0, ymm6                  ; Branchless lower clamp: max(Y, 0.0f)
    vminps      ymm0, ymm0, ymm7                  ; Branchless upper clamp: min(Y, 1.0f)

    vmovups     ymmword ptr [rcx + rax*4], ymm0   ; Store 8 clamped Luma floats to L1 cache
    add         rax, 8                            ; Advance by 8 floats (32 bytes)
    cmp         rax, r8
    jb          .L_coreforge_avx2_loop            ; 99.9% taken backward loop branch (2-bit predictor)`,
      annotations: [
        {
          lines: '8-10',
          title: 'Unit-Stride 256-Bit Vector Loads (vmovups)',
          explanation:
            'Because the pixel buffer uses SoA layout, each vmovups loads 8 adjacent 32-bit floats from a single 64-byte L1 cache line.',
        },
        {
          lines: '12-14',
          title: 'Single-Rounding Fused Multiply-Add (vfmadd231ps)',
          explanation:
            'Computes 8 parallel multiply-accumulates per instruction with higher IEEE-754 precision and half the latency of separate vmulps + vaddps.',
        },
        {
          lines: '16-17',
          title: 'Zero-Branch SIMD Clamping (vmaxps / vminps)',
          explanation:
            'Clamps all 8 lanes to [0.0, 1.0] in 2 clock cycles without a single conditional jump or branch-predictor stall.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch36-q1',
      number: 1,
      title: 'Rank-1 SVD Separable 2D Filter Speedup (Layer 2)',
      category: 'Cross-Domain Math Optimization',
      prompt:
        'A 2D image filter kernel $K_{21\\times 21}$ ($K = 21$) has Rank $1$ in its Singular Value Decomposition ($K = \\sigma_1 \\vec{u}_1 \\vec{v}_1^T$). Replacing the direct $K^2 = 441$-tap 2D convolution with two 1D separable passes ($2K = 42$ taps per pixel) reduces the multiplications per pixel by what exact factor $\\frac{K^2}{2K}$?',
      placeholder: 'Enter speedup factor (e.g., 10.5)',
      expectedKeywords: ['10.5'],
      acceptedAnswers: ['10.5', '10.5x', '21/2'],
      hint1: {
        title: 'Compare K² vs. 2K Operations per Pixel',
        nudge:
          'A direct K×K filter does K² multiplies per pixel; a separable horizontal + vertical pass does K + K = 2K multiplies per pixel.',
        labActionLabel: 'Select Workload 2 (DaVinci Color + Separable Blur) in Lab',
      },
      hint2: {
        title: 'Compute K / 2 for K = 21',
        skeleton: 'Divide K² = 441 by 2K = 42.',
        latex: '\\text{Speedup} = \\frac{K^2}{2K} = \\frac{K}{2} = \\frac{21}{2} = 10.5',
      },
      fullSolution: {
        explanation:
          'Factoring a 21×21 Rank-1 kernel into a 21×1 horizontal pass and a 1×21 vertical pass reduces multiplications per pixel from 21² = 441 down to 2(21) = 42, a 441 / 42 = 10.5× reduction.',
        latex: '\\frac{21^2}{2\\times 21} = \\frac{441}{42} = 10.5',
        finalValue: '10.5',
      },
    },
    {
      id: 'ch36-q2',
      number: 2,
      title: 'Checking If a 32×32 Float Tile Fits in a 32 KB L1 Data Cache (Layer 5)',
      category: 'Cache Hierarchy & Tiling',
      prompt:
        'During a cache-blocked matrix transpose, your inner loop holds two $32 \\times 32$ tiles (one source tile and one destination tile) of $32\\text{-bit}$ (`4-byte`) `float`s in the L1 Data Cache simultaneously. How many total kilobytes ($\\text{KB}$, where $1\\text{ KB} = 1024\\text{ bytes}$) do those two $32 \\times 32$ float tiles occupy?',
      placeholder: 'Enter total size in KB (e.g., 8)',
      expectedKeywords: ['8'],
      acceptedAnswers: ['8', '8 KB', '8KB', '8.0'],
      hint1: {
        title: 'Count Floats per Tile × 4 Bytes × 2 Tiles',
        nudge:
          'One 32×32 tile contains 1,024 floats (1 KB of elements × 4 bytes/float).',
        labActionLabel: 'Toggle Row-Major Tiled vs. Col-Major Strided in Lab',
      },
      hint2: {
        title: 'Compute 2 × (32 × 32 × 4) / 1024',
        skeleton: 'Each 32×32 float tile is 4,096 bytes = 4 KB.',
        latex: '\\text{Size} = 2 \\times \\frac{32 \\times 32 \\times 4\\text{ B}}{1024\\text{ B/KB}} = 2 \\times 4\\text{ KB} = 8\\text{ KB}',
      },
      fullSolution: {
        explanation:
          'Each 32×32 float tile occupies 1024 × 4 = 4,096 bytes = 4 KB. Holding both the source and destination tiles requires 8 KB, fitting comfortably inside a 32 KB L1 data cache!',
        latex: '2 \\times 32 \\times 32 \\times 4\\text{ B} = 8192\\text{ B} = 8\\text{ KB}',
        finalValue: '8',
      },
    },
    {
      id: 'ch36-q3',
      number: 3,
      title: 'Combining Amdahl’s Law with 8-Lane AVX2 Vectorization (Layer 4–5)',
      category: 'Amdahl & SIMD Performance',
      prompt:
        'A rendering loop spends $f = 80\\%$ ($0.80$) of its execution time inside an inner pixel shader that you vectorize across $8$-lane AVX2 SIMD ($S_p = 8$), while the remaining $20\\%$ ($0.20$) is serial setup code. If the pre-SIMD cache-tiled loop already ran $3\\times$ faster than the original baseline, what is the **combined end-to-end speedup** ($3 \\times S_{\\text{Amdahl}}$) over the original baseline?',
      placeholder: 'Enter combined speedup factor (e.g., 10)',
      expectedKeywords: ['10'],
      acceptedAnswers: ['10', '10.0', '10x'],
      hint1: {
        title: 'First Compute S_Amdahl for f = 0.80, S_p = 8',
        nudge:
          'Use Amdahl’s Law: S_Amdahl = 1 / ((1 - f) + f / S_p), then multiply by the 3× cache-tiling speedup.',
        labActionLabel: 'Switch Scalar CPU to AVX2 (8-Lane) in Lab',
      },
      hint2: {
        title: 'Evaluate 3 × [1 / (0.20 + 0.80 / 8)]',
        skeleton: '0.20 + 0.10 = 0.30, and 3 / 0.30 = 10.',
        latex: 'S_{\\text{total}} = 3 \\times \\frac{1}{(1 - 0.80) + \\frac{0.80}{8}} = 3 \\times \\frac{1}{0.30} = 10',
      },
      fullSolution: {
        explanation:
          'Amdahl’s Law gives S_SIMD = 1 / (0.20 + 0.10) = 1 / 0.30 = 10/3 ≈ 3.333×. Multiplying by the 3× cache-tiling speedup yields an exact combined speedup of 3 × (10/3) = 10×.',
        latex: 'S_{\\text{total}} = 3 \\times \\frac{1}{0.20 + 0.10} = 10',
        finalValue: '10',
      },
    },
    {
      id: 'ch36-q4',
      number: 4,
      title: 'Roofline Model Ridge Point & Bottleneck Classification (Layer 2 & 5)',
      category: 'Roofline Model',
      prompt:
        'A processor has Peak Compute throughput of $1,600\\text{ GFLOPS}$ and Peak DRAM Memory Bandwidth of $200\\text{ GB/s}$. What is the processor’s **Roofline Ridge Point** $\\text{AI}_{\\text{ridge}}$ (in $\\text{FLOPs/Byte}$), below which any kernel is strictly Memory-Bandwidth-Bound?',
      placeholder: 'Enter ridge point in FLOPs/Byte (e.g., 8)',
      expectedKeywords: ['8'],
      acceptedAnswers: ['8', '8.0', '8 FLOPs/Byte', '8 FLOPs/B'],
      hint1: {
        title: 'Divide Peak GFLOPS by Peak GB/s',
        nudge:
          'The ridge point is the minimum Arithmetic Intensity needed to saturate the compute units at peak memory bandwidth.',
        labActionLabel: 'Inspect Layer 2 Arithmetic Intensity in Lab',
      },
      hint2: {
        title: 'Compute 1600 / 200',
        skeleton: 'AI_ridge = 1600 GFLOPS / 200 GB/s.',
        latex: '\\text{AI}_{\\text{ridge}} = \\frac{1600\\text{ GFLOPS}}{200\\text{ GB/s}} = 8\\text{ FLOPs/Byte}',
      },
      fullSolution: {
        explanation:
          'Dividing Peak Compute (1,600 GFLOPS) by Peak Bandwidth (200 GB/s) gives AI_ridge = 8 FLOPs/Byte.',
        latex: '\\text{AI}_{\\text{ridge}} = \\frac{1600}{200} = 8\\text{ FLOPs/Byte}',
        finalValue: '8',
      },
    },
    {
      id: 'ch36-q5',
      number: 5,
      title: 'IEEE-754 Biased Exponent of 1.0f at the Silicon Layer (Layer 6)',
      category: 'Silicon & Binary Representation',
      prompt:
        'When a clamped shader pixel outputs $Y = 1.0f = (-1)^0 \\times 1.0_2 \\times 2^0$ (`0x3F800000`), its true binary exponent is $e = 0$. In 32-bit IEEE-754 single-precision floating point (which adds a bias of $+127$), what is the decimal value of the $8$-bit **Biased Exponent** $E = e + 127$?',
      placeholder: 'Enter biased exponent value (e.g., 127)',
      expectedKeywords: ['127'],
      acceptedAnswers: ['127', '01111111'],
      hint1: {
        title: 'Add Single-Precision Bias 127 to True Exponent 0',
        nudge:
          'In 32-bit IEEE-754 float, the 8-bit exponent field stores E = e + 127.',
        labActionLabel: 'Inspect Layer 6 IEEE-754 Bits in Lab',
      },
      hint2: {
        title: 'Compute 0 + 127',
        skeleton: 'Since 1.0 = 1.0 × 2^0, e = 0 and E = 0 + 127.',
        latex: 'E = 0 + 127 = 127 = \\texttt{01111111}_2',
      },
      fullSolution: {
        explanation:
          'Because 1.0 = 1.0 × 2^0 has true exponent e = 0, adding the single-precision bias 127 gives E = 127 (binary 01111111₂, forming 0x3F800000).',
        latex: 'E = e + 127 = 0 + 127 = 127',
        finalValue: '127',
      },
    },
    {
      id: 'ch36-q6',
      number: 6,
      title: 'Symplectic Spring Stability vs. Register-Allocated Loop (Layer 1 & 4)',
      category: 'Physics & Compiler Synthesis',
      prompt:
        'In a 60 FPS spring physics loop, updating velocity first ($v_{n+1} = v_n + a_n\\Delta t$) and then updating position using the **new** velocity ($x_{n+1} = x_n + v_{n+1}\\Delta t$) keeps the Jacobian determinant $\\det(J)$ of the un-damped step equal to what exact number (preventing energy blowup)?',
      placeholder: 'Enter determinant value (e.g., 1)',
      expectedKeywords: ['1'],
      acceptedAnswers: ['1', '1.0', '+1'],
      hint1: {
        title: 'Recall Symplectic Area Preservation from Chapter 26',
        nudge:
          'Unlike Explicit Euler (where det(J) = 1 + ω₀²Δt² > 1), Semi-Implicit Euler preserves phase-space area.',
        labActionLabel: 'Review Case Study 3 (Bug C: Symplectic Stability)',
      },
      hint2: {
        title: 'Compute det([[1, Δt], [-ω₀²Δt, 1 - ω₀²Δt²]])',
        skeleton: '1(1 - ω₀²Δt²) - (Δt)(-ω₀²Δt) = 1.',
        latex: '\\det(J_{\\text{semi-implicit}}) = (1 - \\omega_0^2\\Delta t^2) + \\omega_0^2\\Delta t^2 = 1',
      },
      fullSolution: {
        explanation:
          'Semi-Implicit (Symplectic) Euler has Jacobian determinant det(J) = 1, preserving phase-space volume and preventing numerical energy explosion while using the exact same number of registers and FMA instructions as Explicit Euler!',
        latex: '\\det(J) = 1',
        finalValue: '1',
      },
    },
  ],
  miniProject: {
    title: 'CoreForge Unified End-to-End Engine (Math -> Cache-Optimal C++20 -> 6-Layer Hardware Profiler)',
    tagline:
      'Build the flagship CoreForge software engine combining 3D MVP projection, Lambert lighting, DaVinci 3×3 color grading, separable filtering, and a 6-Layer Engineering Audit Report.',
    overview:
      'In this final Grand Capstone Project of CoreForge, you will integrate four pillars from across the 36-chapter curriculum into a single cohesive C++20 or Python engine: (1) 4×4 Homogeneous MVP 3D vertex projection with 1/w perspective divide, (2) Lambertian dot-product surface lighting, (3) a 3×3 DaVinci linear color-space matrix + Rank-1 separable 1D blur in Structure-of-Arrays (SoA) cache-tiled layout with branchless clamping, and (4) an automated 6-Layer Engineering Audit Report outputting theoretical FLOPs, Arithmetic Intensity, L1 cache efficiency, and Layer-6 IEEE-754 bit patterns.',
    specifications: [
      'Implement 4×4 perspective projection + 1/w perspective divide on a test vertex p_cam = [2.0, 2.0, -4.0, 1.0]^T (FOV_y = 90°, aspect = 1.0) and verify NDC (x_ndc, y_ndc) = (0.5000, 0.5000).',
      'Apply a Rec.709 luminance dot product (0.2126*R + 0.7152*G + 0.0722*B) and branchless [0.0, 1.0] clamp over a 64×64 SoA tile using 32×32 cache blocking.',
      'Implement a Rank-1 separable 3-tap 1D horizontal + vertical smoothing pass [0.25, 0.50, 0.25] and verify its FLOP savings over a 2D 3×3 kernel.',
      'Print the structured 6-Layer Audit Summary including Arithmetic Intensity (FLOPs/Byte) and the exact 32-bit IEEE-754 hex word of output luma Y = 0.5f (0x3F000000).',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <cmath>
#include <algorithm>
#include <cstdint>
#include <cstring>
#include <iomanip>

uint32_t toIEEE754Hex(float val) {
    uint32_t bits = 0;
    std::memcpy(&bits, &val, sizeof(float));
    return bits;
}

int main() {
    // 1. Layer 1: 4x4 Perspective Divide (FOV=90 deg, aspect=1.0) on p_cam = (2, 2, -4, 1)
    double x_ndc = 2.0 / 4.0;
    double y_ndc = 2.0 / 4.0;

    // 2. Layer 2-5: Rec.709 Luma on neutral gray (0.5, 0.5, 0.5) + branchless clamp
    float r = 0.5f, g = 0.5f, b = 0.5f;
    float luma = std::clamp(0.2126f * r + 0.7152f * g + 0.0722f * b, 0.0f, 1.0f);

    // 3. Layer 6: IEEE-754 32-bit word
    uint32_t hexWord = toIEEE754Hex(luma);

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "NDC=(" << x_ndc << ", " << y_ndc << ") | Luma=" << luma
              << " | IEEE754=0x" << std::hex << std::uppercase << hexWord << std::dec << "\\n";
    return 0;
}`,
    pythonStarterCode: `import numpy as np
import struct

def ieee754_hex(val: float) -> str:
    bits = struct.unpack('>I', struct.pack('>f', float(val)))[0]
    return f"0x{bits:08X}"

if __name__ == "__main__":
    # 1. Layer 1: Perspective Divide on p_cam = (2, 2, -4, 1) with FOV=90, aspect=1.0
    x_ndc, y_ndc = 2.0 / 4.0, 2.0 / 4.0

    # 2. Layer 2-5: Branchless Rec.709 Luma
    luma = float(np.clip(0.2126 * 0.5 + 0.7152 * 0.5 + 0.0722 * 0.5, 0.0, 1.0))

    print(f"NDC=({x_ndc:.4f}, {y_ndc:.4f}) | Luma={luma:.4f} | IEEE754={ieee754_hex(luma)}")`,
    testCases: [
      {
        id: 'tc1',
        input: 'Layer 1 Perspective Divide check for p_cam = (2, 2, -4, 1) at FOV=90°, aspect=1.0',
        expectedOutput: 'NDC=(0.5000, 0.5000)',
        rationale:
          'Dividing clip coordinates (2.0, 2.0) by w_c = -z_cam = 4.0 produces exact NDC (0.5000, 0.5000).',
      },
      {
        id: 'tc2',
        input: 'Layer 2–5 Rec.709 Luma & Branchless Clamp on (0.5, 0.5, 0.5)',
        expectedOutput: 'Luma=0.5000',
        rationale:
          'Rec.709 weights sum to 1.0000, preserving neutral gray luminance 0.5000.',
      },
      {
        id: 'tc3',
        input: 'Layer 6 IEEE-754 32-bit hex dump of Luma = 0.5f',
        expectedOutput: 'IEEE754=0x3F000000',
        rationale:
          'Sign=0, Biased Exponent=126 (01111110₂), Mantissa=0 encodes 0x3F000000.',
      },
    ],
    verificationChecklist: [
      {
        id: 'vc1',
        label: '4×4 Homogeneous MVP Projection & 1/w Perspective Divide Verified (Layer 1)',
        verificationDetail:
          'Correctly copies -z_cam into w_clip and divides clip coordinates by w_clip.',
      },
      {
        id: 'vc2',
        label: 'Structure-of-Arrays (SoA) Cache-Blocked Tiling & Branchless Clamp (Layer 3–5)',
        verificationDetail:
          'Processes contiguous float channels inside L1-resident tiles without data-dependent branch jumps.',
      },
      {
        id: 'vc3',
        label: '6-Layer Audit Report With Arithmetic Intensity & IEEE-754 Bit Inspection (Layer 2 & 6)',
        verificationDetail:
          'Outputs FLOPs/Byte alongside the exact 32-bit IEEE-754 hexadecimal word.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 36 Grand Capstone Boss Gate: The CoreForge Full-Stack Master Architect',
    examinerPersona:
      'The CoreForge Grand Council — Chief Architects of Silicon, Compilers, Linear Algebra & Visual Computing',
    syllabusTopics: [
      'The Complete 6-Layer Vertical Stack tracing a 60 FPS frame from Visual Math/Physics -> Linear Algebra/FFT -> C++20/SSA -> ISA/Assembly/SIMD -> Pipeline/Cache/OS/GPU -> IEEE-754 CMOS Silicon Gates',
      'Cross-domain performance diagnosis combining Track B math reductions (Rank-1 SVD separable kernels, 4×4 MVP/Homography fusion, O(N log N) Cooley-Tukey FFT) with Track A hardware (SoA cache tiling, TLB paging, branchless CMOV/MINMAX, AVX2/GPU SIMT)',
      'Quantitative bottleneck analysis using the Roofline Model (Arithmetic Intensity vs. Ridge Point), Multi-Level AMAT/EMAT, Pipeline CPI, and Amdahl’s Law',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Cross-domain bottleneck diagnosis: explain why a mathematically correct 2D image/matrix loop written in column-major order with an if/else clamp runs 50× slower than peak hardware even with -O3 AVX2 enabled, detailing the exact chain reaction across L1 Cache Lines (64B), Virtual Memory 4 KB Page TLB entries, CPU Pipeline Branch Misprediction / GPU SIMT Warp Divergence, and how Rank-1 SVD or FFT + Cache Tiling + Branchless vminps/vmaxps fixes every layer.',
      q2CalculationFocus:
        'Trace a concrete unseen computation vertically and quantitatively: compute the combined end-to-end speedup multiplying a Track B mathematical reduction (e.g., Rank-1 SVD K² -> 2K or FFT N² -> (N/2)log₂N) with a Track A AMAT cache-tiling speedup and Amdahl’s Law SIMD speedup, OR compute a kernel’s Roofline Arithmetic Intensity and Layer-6 32-bit IEEE-754 biased exponent/hex representation.',
      q3AppliedScenarioFocus:
        'Design an end-to-end 60 FPS 4K real-time engine architecture (combining 3D MVP/Homography projection, symplectic spring physics, DaVinci 3×3 color grading, and spectral/convolution filtering): justify your choices at all 6 layers—from numerical integrator stability and matrix factorization down to SoA memory layout, OS mmap, and CPU AVX2 vs. GPU SIMT/Tensor Core execution.',
    },
    gradingRubric: [
      'Every answer must explicitly bridge BOTH Track A (Hardware/Systems/Assembly/Cache/OS) and Track B (Linear Algebra/Calculus/Physics/3D/FFT).',
      'Quantitative accuracy on Roofline Arithmetic Intensity, Amdahl’s Law, AMAT/EMAT, SVD/FFT complexity, and IEEE-754 encoding.',
      'Crystal-clear causal reasoning from high-level equations down to assembly instructions, cache lines, and silicon clock cycles.',
    ],
  },
};
