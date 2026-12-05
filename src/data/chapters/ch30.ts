import { ChapterContent } from '../../types/curriculum';

export const ch30Content: ChapterContent = {
  meta: {
    id: 30,
    code: 'CH-30',
    title: 'Parallel Hardware: SIMD, GPUs & AI Matrix Units (Tensor Cores)',
    subtitle:
      'Power Wall, AVX2/NEON SIMD lanes, Amdahl’s vs. Gustafson’s Law, GPU SIMT 32-thread Warps, Warp Divergence, Coalesced VRAM, Roofline Arithmetic Intensity & 4×4 Systolic Array Tensor Cores',
    track: 'A',
    step: 3,
    prerequisites: [29, 18],
    labType: 'simd_gpu_tensor',
    estimatedHours: 6.5,
    tags: [
      'AVX2 8-Wide SIMD',
      'GPU SIMT Warp Divergence',
      'Roofline Model AI',
      '4×4 Systolic Tensor Cores',
    ],
    realWorldAnchor:
      'DaVinci Resolve GPU Compute Shaders, After Effects PCIe Transfer Bottlenecks & LLM Transformer Tensor-Core GEMM',
    waveAvailable: 15,
  },
  overview:
    'Around 2005, single-core CPU clock speeds hit a thermal wall near 4–5 GHz as dynamic power consumption scaled with voltage squared times frequency (P ∝ C·V²·f). To continue scaling compute performance for 4K/8K video editing, real-time 3D rendering, and AI matrix engines, computer architects turned to massive hardware parallelism. This chapter unites Track A (Hardware) with Track B (Linear Algebra from Chapters 7, 18, and 23), covering CPU SIMD vector registers (AVX2 / ARM NEON), Amdahl’s vs. Gustafson’s Laws, GPU SIMT 32-thread Warp execution and Warp Divergence, GPU memory coalescing, the Roofline Arithmetic Intensity model, and 4×4 Systolic Array AI Tensor Cores.',
  videoEmbed: {
    title: 'MIT 6.172 Performance Engineering: Vectorization, SIMD & GPU Parallel Architecture',
    author: 'MIT OpenCourseWare (Prof. Charles Leiserson / Julian Shun)',
    embedUrl: 'https://www.youtube.com/embed/o7h_sYMk_oc',
    watchNotes:
      'MIT lecture detailing how 256-bit and 512-bit SIMD vector lanes execute 8 to 16 floating-point operations in a single clock cycle, why branches cause lane masking/divergence, and how parallel hardware saturates memory bandwidth unless Arithmetic Intensity is boosted via tiling and systolic arrays.',
  },
  learningObjectives: [
    'Explain why the Dynamic Power Wall ($P \\propto C V^2 f$) ended single-core frequency scaling and classify architectures under Flynn’s Taxonomy (SISD, SIMD, SIMT, MIMD).',
    'Write and analyze 8-wide 256-bit AVX2 / SIMD vectorized loops and apply Amdahl’s Law $S(N) = \\frac{1}{s + (1-s)/N}$ and Gustafson’s Law to predict parallel speedups.',
    'Trace 32-thread GPU SIMT Warp execution, diagnose Warp Divergence penalties on `if/else` pixel shaders, and eliminate divergence with branchless blend/predication.',
    'Calculate Arithmetic Intensity ($\\text{FLOPs}/\\text{Byte}$) on the Roofline Model and trace cycle-by-cycle matrix multiplication ($D = A \\times B + C$) through a $4\\times 4$ Systolic Array / Tensor Core.',
  ],
  sections: [
    {
      id: 'ch30-sec1',
      title: '1. The Power Wall, Flynn’s Taxonomy, CPU SIMD (AVX2/NEON) & Amdahl’s Law',
      summary:
        'Why CPUs stopped scaling past 5 GHz, how 256-bit AVX2 vector registers pack 8 floats per cycle, and why Amdahl’s Law caps parallel speedup at 1/s.',
      paragraphs: [
        'For three decades, CMOS transistor scaling followed **Dennard Scaling**: as transistors shrank, supply voltage $V$ dropped proportionally so power density stayed constant even as clock frequency $f$ doubled. Around 2004–2006, transistor threshold voltages could no longer shrink without exponential sub-threshold leakage current. Because CMOS dynamic power obeys **$P_{\\text{dynamic}} = \\alpha C V^2 f$** (and overclocking frequency $f$ also requires raising voltage $V$, making $P \\propto f^3$), pushing single-core frequencies past $\\sim 4\\text{–}5\\text{ GHz}$ would melt the silicon package. This **Power Wall** forced the entire computing industry to shift from faster sequential clocks to **Parallel Hardware**.',
        'Michael Flynn classified parallel architectures by their instruction and data streams (**Flynn’s Taxonomy**): (1) **SISD (Single Instruction, Single Data)** — a traditional scalar CPU core executing one operation on one number at a time; (2) **SIMD (Single Instruction, Multiple Data)** — a single control unit broadcasting one instruction across multiple wide vector ALU lanes simultaneously; and (3) **MIMD (Multiple Instruction, Multiple Data)** — multi-core processors where each core fetches its own independent instruction stream. Every modern CPU core contains wide **SIMD Vector Units**: x86-64 provides 128-bit **SSE** (`XMM`, $4\\times\\text{float32}$), 256-bit **AVX2** (`YMM0`–`YMM15`, **$8\\times\\text{float32}$** or $16\\times\\text{int16}$), and 512-bit **AVX-512** (`ZMM`, $16\\times\\text{float32}$), while Apple Silicon / ARM64 provides 128-bit **NEON** and RISC-V provides **RVV (Vector Extension)**. A single AVX2 Fused Multiply-Add instruction (`vfmadd231ps ymm0, ymm1, ymm2`) computes $8$ multiplies and $8$ additions ($16\\text{ FLOPs}$) in one clock cycle!',
        'How much faster can $N$ parallel cores or vector lanes make an application? Gene Amdahl proved that if a fraction $s \\in [0, 1]$ of a program’s execution time is inherently **serial** (such as file I/O, sequential parsing, or single-thread setup) and the remaining $1 - s$ fraction is parallelizable across $N$ processors, the total speedup is governed by **Amdahl’s Law**: $S(N) = \\frac{1}{s + \\frac{1-s}{N}}$. Even with infinite processors ($N \\to \\infty$), speedup hits an unbreakable wall at $S(\\infty) = \\frac{1}{s}$: if $10\\%$ ($s = 0.10$) of your code is serial, $10,000$ GPU cores can never exceed a $10\\times$ total speedup! Fortunately, **Gustafson’s Law** observes that when we get faster hardware, we don’t keep the problem size tiny—we scale up from $720\\text{p}$ video to $4\\text{K}$ and $8\\text{K}$ resolution, which causes the parallel pixel workload ($1-s$) to grow quadratically while the serial UI overhead $s$ stays tiny.',
      ],
      keyFormulas: [
        {
          label: 'CMOS Dynamic Power Wall & SIMD Vector Lane Packing',
          latex:
            'P_{\\text{dyn}} = \\alpha C V^2 f, \\qquad \\text{Lanes}_{\\text{AVX2}} = \\frac{256\\text{ bits}}{32\\text{ bits/float}} = 8\\text{ floats/instruction}',
          explanation:
            'Instead of increasing clock frequency f (which cubically explodes heat), 256-bit AVX2 processes 8 floats in parallel at the same clock frequency.',
        },
        {
          label: 'Amdahl’s Law (Fixed Workload) & Asymptotic Serial Wall',
          latex:
            'S(N) = \\frac{1}{s + \\frac{1 - s}{N}} \\xrightarrow{N \\to \\infty} \\frac{1}{s}',
          explanation:
            'Where s is the serial time fraction and 1-s is the parallelizable fraction across N processors.',
        },
        {
          label: 'Gustafson’s Scaled Speedup Law (Growing Problem Size with N)',
          latex:
            'S_{\\text{scaled}}(N) = s + N\\cdot(1 - s) = N - s(N - 1)',
          explanation:
            'When problem size (e.g., 4K/8K pixel count or LLM batch size) grows alongside N, parallel speedup scales almost linearly with N.',
        },
      ],
      realWorldCallout: {
        domain: 'C++ Auto-Vectorization & Memory Alignment',
        headline: 'Why __restrict and Contiguous Row-Major Loops Unlock AVX2 8-Wide Speedups',
        body: 'In C++20 (`g++ -O3 -mavx2`), the compiler wants to replace your scalar `for (int i=0; i<N; ++i) C[i] = A[i] + B[i];` loop with 8-wide `vaddps` instructions. However, if the compiler suspects pointer aliasing (that writing `C[i]` might overwrite `A[i+1]`) or if your loop strides non-contiguously across columns, it falls back to slow scalar assembly! Marking pointers `float* __restrict C` and writing branchless unit-stride loops lets the compiler emit pure 256-bit AVX2 instructions.',
      },
    },
    {
      id: 'ch30-sec2',
      title: '2. CPU vs. GPU Philosophy, SIMT 32-Thread Warps, Latency Hiding & Warp Divergence',
      summary:
        'Latency-oriented CPUs vs. throughput-oriented GPUs, how Streaming Multiprocessors execute 32-thread Warps, and why branch divergence stalls half your GPU lanes.',
      paragraphs: [
        'A CPU and a GPU make opposite silicon trade-offs: a **CPU is a Latency Engine** (like a Formula 1 car)—it devotes the majority of its die area to massive L1/L2/L3 caches, complex branch predictors, and Out-of-Order superscalar schedulers so that a *single sequential thread* finishes with minimum latency. A **GPU is a Throughput Engine** (like a fleet of 100 double-decker buses)—it strips away big branch predictors and huge per-thread caches to pack **thousands of lean ALU cores** organized into **Streaming Multiprocessors (SMs)** (or Compute Units on AMD/Apple), backed by high-bandwidth GDDR6/HBM VRAM ($500\\text{–}3,000\\text{ GB/s}$).',
        'GPUs execute code using NVIDIA/AMD’s **SIMT (Single Instruction, Multiple Threads)** model. When you launch a GPU shader or CUDA/Metal/WGSL compute kernel across $8.3\\text{ million}$ 4K pixels, the hardware groups adjacent threads into lockstep teams of **32 threads called a Warp** (or 64 threads called a **Wavefront** on AMD). All 32 threads in a warp share a single instruction fetch/decode unit and execute the **exact same instruction at the exact same clock cycle** on 32 different pixel coordinates (`threadIdx.x`). How does a GPU survive a $400\\text{-cycle}$ global VRAM load without giant L3 caches? Through **Zero-Overhead Warp Context Switching**: each SM keeps dozens of warps’ registers resident inside a massive on-chip **Register File** ($256\\text{ KB}$ per SM!). The instant Warp 0 stalls waiting on VRAM, the warp scheduler switches in **1 clock cycle** to Warp 1, then Warp 2, hiding memory latency behind useful math.',
        'SIMT has two critical hardware traps every graphics and AI engineer must master: (1) **Warp Divergence**: if a shader contains `if (pixel.luma > 0.5) boost(); else darken();` and some threads inside the same 32-thread warp evaluate `true` while others evaluate `false`, the warp **cannot split its single instruction pointer**. Instead, the hardware serializes execution: in Pass 1, it sets an **Active Bit-Mask** enabling only the `true` threads while the `false` threads sit completely idle; in Pass 2, it flips the bit-mask to run the `false` threads while the `true` threads sit idle—cutting warp throughput in half! Replacing small branches with **branchless select/lerp math** (`mix(darken, boost, step(0.5, luma))`) keeps 100% of lanes active in 1 pass. (2) **VRAM Memory Coalescing**: when all 32 threads in a warp read 32 contiguous 4-byte floats (`A[tid]`), the memory controller **coalesces** all 32 requests into a single $128\\text{-byte}$ VRAM burst. If threads read at a large stride (`A[tid * 1024]`), the hardware must issue 32 separate VRAM transactions—wasting 96% of memory bandwidth!',
      ],
      keyFormulas: [
        {
          label: 'SIMT Warp Execution Utilization Under Branch Divergence',
          latex:
            '\\text{Warp Efficiency} = \\frac{\\sum_{p=1}^{P} \\text{ActiveLanes}_p}{32 \\times P} \\times 100\\%',
          explanation:
            'If a 32-thread warp splits across P = 2 divergent branch paths (e.g., 16 threads in if, 16 threads in else), total lane-cycles = 64 for 32 useful thread results -> 50% efficiency (2× slowdown).',
        },
        {
          label: 'Coalesced 32-Thread Warp Transaction Size',
          latex:
            '32\\text{ threads} \\times 4\\text{ bytes/float} = 128\\text{ bytes} = 1\\text{ Coalesced VRAM Burst}',
          explanation:
            'Unit-stride indexing by threadIdx.x coalesces 32 reads into 1 transaction; strided indexing fragments into up to 32 separate transactions.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve GPU Nodes vs. After Effects PCIe Transfers',
        headline: 'Why GPU-Resident Color Pipelines Fly at 60 FPS While CPU↔GPU Ping-Ponging Stutters',
        body: 'In DaVinci Resolve, decoded 4K video frames are uploaded once to GPU VRAM and stay inside VRAM as a chain of SIMT compute kernels (Color Matrix from Ch. 23, Gaussian Blur Convolution, Optical Lens Distortion from Ch. 27) executes at ~1,000 GB/s on-card bandwidth. By contrast, when an older video timeline mixes a GPU effect followed by a CPU-only third-party plugin followed by another GPU effect, the 132 MB 4K float frame must copy back and forth across the narrow PCIe bus (~16–32 GB/s) on every frame—causing massive timeline playback stutter!',
      },
    },
    {
      id: 'ch30-sec3',
      title: '3. The Roofline Model, Shared-Memory Tiling & AI Matrix Units (Tensor Cores / Systolic Arrays)',
      summary:
        'Why FLOPs/Byte (Arithmetic Intensity) separates Memory-Bound from Compute-Bound kernels, and how 4×4 Systolic Array Tensor Cores power AI and matrix math.',
      paragraphs: [
        'Why does a GPU rated at $20,000\\text{ GFLOP/s}$ ($20\\text{ TFLOP/s}$) sometimes achieve only $300\\text{ GFLOP/s}$ on a real kernel? The answer lies in **Arithmetic Intensity ($\\text{AI}$)**, defined as the ratio of floating-point operations performed per byte transferred to/from off-chip DRAM/VRAM: $\\text{AI} = \\frac{\\text{Total FLOPs}}{\\text{Total DRAM Bytes}}$. Samuel Williams’ **Roofline Model** plots attainable performance $P$ against $\\text{AI}$ on a log-log chart: $P(\\text{AI}) = \\min\\big(P_{\\text{peak}},\\; \\text{BW}_{\\text{DRAM}} \\times \\text{AI}\\big)$. The intersection $\\text{AI}_{\\text{ridge}} = P_{\\text{peak}} / \\text{BW}_{\\text{DRAM}}$ is the **Ridge Point**. Any kernel with $\\text{AI} < \\text{AI}_{\\text{ridge}}$ (such as Vector Addition `C[i] = A[i] + B[i]`, which does $1\\text{ FLOP}$ per $12\\text{ bytes}$ transferred $\\implies \\text{AI} = 0.083\\text{ FLOP/B}$) hits the sloped **Memory Bandwidth Roof** and is **Memory-Bound**. Only kernels with $\\text{AI} > \\text{AI}_{\\text{ridge}}$ reach the flat horizontal **Compute Roof** and are **Compute-Bound**.',
        'How do we push matrix multiplication ($C = A \\times B$, our linear algebra engine from Chapters 7 and 18!) past the Ridge Point into the Compute-Bound regime? Each GPU Streaming Multiprocessor contains $48\\text{–}128\\text{ KB}$ of programmer-managed on-chip SRAM called **Shared Memory** (`__shared__` in CUDA, `var<workgroup>` in WGSL, ~20-cycle latency vs. 400+ cycles for VRAM). In **Shared-Memory Tiled GEMM**, a thread block of $16\\times 16$ or $32\\times 32$ threads cooperatively loads one $B\\times B$ tile of matrix $A$ and one $B\\times B$ tile of matrix $B$ from slow VRAM into fast on-chip Shared Memory, synchronizes (`__syncthreads()`), and then computes $B$ multiply-accumulates per element directly from Shared SRAM! This boosts Arithmetic Intensity by a factor of $B$, shifting GEMM from $\\text{AI} = 0.25\\text{ FLOP/B}$ (Memory-Bound) to $\\text{AI} = 0.25 B = 8.0\\text{ FLOP/B}$ (Compute-Bound!).',
        'To accelerate deep learning (LLM Transformers, DaVinci Resolve Neural Engine Magic Mask, DLSS upscaling) even further, modern GPUs (NVIDIA **Tensor Cores**, AMD Matrix Cores, Apple Neural Engine) and Google **TPUs** include dedicated hardware matrix multipliers built as **2D Systolic Arrays** (pioneered by H.T. Kung & Charles Leiserson). Instead of executing scalar or 1D vector instructions that repeatedly read operands from registers, a **$4\\times 4$ (or $16\\times 16$) Systolic Array** arranges Multiply-Accumulate (MAC) cells in a 2D grid. In a single hardware instruction (`mma.sync`), rows of matrix $A$ pulse horizontally from left to right while columns of matrix $B$ pulse vertically from top to bottom like a rhythmic heartbeat ("systole"), computing the entire $4\\times 4$ mixed-precision matrix product **$D = A \\times B + C$** ($64\\text{ MACs} = 128\\text{ FLOPs}$ in `FP16`/`BF16` with `FP32` accumulation) while cutting register/SRAM traffic by $4\\times\\text{ to }16\\times$!',
      ],
      keyFormulas: [
        {
          label: 'Arithmetic Intensity & The Roofline Performance Equation',
          latex:
            '\\text{AI} = \\frac{\\text{FLOPs}}{\\text{DRAM Bytes}}, \\qquad P_{\\text{attainable}} = \\min\\Big(P_{\\text{peak}},\\; \\text{BW}_{\\text{DRAM}} \\times \\text{AI}\\Big)',
          explanation:
            'The Ridge Point AI_ridge = P_peak / BW_DRAM separates Memory-Bound kernels (left of ridge) from Compute-Bound kernels (right of ridge).',
        },
        {
          label: 'Arithmetic Intensity Boost from B×B Shared-Memory Tiling on GEMM',
          latex:
            '\\text{AI}_{\\text{naive GEMM}} = \\frac{2 N^3}{2 N^3 \\times 4\\text{ B}} = 0.25\\text{ FLOP/B}, \\qquad \\text{AI}_{\\text{tiled}(B)} = \\frac{2 B^3}{2 B^2 \\times 4\\text{ B}} = 0.25\\,B\\text{ FLOP/B}',
          explanation:
            'Loading two B×B float tiles (8*B^2 bytes) into Shared SRAM allows 2*B^3 FLOPs before the next VRAM fetch—multiplying Arithmetic Intensity by B!',
        },
        {
          label: 'Tensor Core / Systolic Array Mixed-Precision Matrix FMA',
          latex:
            'D_{4\\times 4}^{(\\text{FP32})} = A_{4\\times 4}^{(\\text{FP16})} \\times B_{4\\times 4}^{(\\text{FP16})} + C_{4\\times 4}^{(\\text{FP32})} \\quad (64\\text{ MACs} = 128\\text{ FLOPs/op})',
          explanation:
            'By flowing A across rows and B down columns, each edge load feeds 4 MAC units in sequence without returning to SRAM.',
        },
      ],
      realWorldCallout: {
        domain: 'AI Transformers & DaVinci Resolve Neural Engine',
        headline: 'Why Every LLM Token and AI Video Mask Is 99% Matrix Multiplication (Ch. 18 + Ch. 30)',
        body: 'Whether running a local LLM or DaVinci Resolve’s AI Magic Mask / Voice Isolation, over 95% of all compute cycles are spent multiplying weight matrices W by activation matrices X (the exact matrix multiplication rules you mastered in Chapters 7 and 18!). Because Tensor Cores execute 4×4 or 16×8 FP16 matrix tiles in a single cycle, an RTX GPU delivers 5× to 16× higher TFLOP/s on Tensor Core matrix math than on standard scalar FP32 shaders.',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch30-ex1',
      title: 'Example 1: Amdahl’s Law Speedup & Asymptotic Wall on a 4K Video Export Pipeline',
      sourceStyle: 'Patterson & Hennessy Ch. 1 & 6 / Stanford CS149 Parallel Computing',
      problemStatement:
        'Profiling a 4K video export in After Effects shows that $15\\%$ of total frame time is spent in single-threaded project/expression evaluation and file encoding ($s = 0.15$), while the remaining $85\\%$ ($1 - s = 0.85$) is parallel pixel rendering. Calculate: (a) the total speedup $S(N)$ when parallelizing the pixel stage across $N = 8$ CPU threads, (b) the speedup across $N = 64$ GPU cores, and (c) the maximum theoretical speedup as $N \\to \\infty$.',
      givenData: [
        'Serial fraction s = 0.15 (15%)',
        'Parallelizable fraction 1 - s = 0.85 (85%)',
        'Target processor counts: N = 8, N = 64, and N -> ∞',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Speedup with N = 8 CPU Threads',
          explanation:
            'Substitute $s = 0.15$ and $N = 8$ into Amdahl’s Law.',
          latex:
            'S(8) = \\frac{1}{0.15 + \\frac{0.85}{8}} = \\frac{1}{0.15 + 0.10625} = \\frac{1}{0.25625} \\approx 3.90\\times',
        },
        {
          stepTitle: 'Step 2: Speedup with N = 64 GPU Execution Units',
          explanation:
            'Substitute $s = 0.15$ and $N = 64$.',
          latex:
            'S(64) = \\frac{1}{0.15 + \\frac{0.85}{64}} = \\frac{1}{0.15 + 0.01328} = \\frac{1}{0.16328} \\approx 6.12\\times',
        },
        {
          stepTitle: 'Step 3: Maximum Theoretical Speedup Wall (N -> ∞)',
          explanation:
            'Take the limit as $N \\to \\infty$, leaving only the $15\\%$ serial bottleneck.',
          latex:
            'S(\\infty) = \\frac{1}{s} = \\frac{1}{0.15} \\approx 6.67\\times',
        },
      ],
      finalAnswer:
        '(a) S(8) = 3.90×; (b) S(64) = 6.12×; (c) S(∞) = 6.67× hard ceiling.',
      takeaway:
        'Going from 64 cores to 1,000,000 cores only lifts total speedup from 6.12× to 6.67×! Once the parallel portion is fast, you must attack the serial fraction s.',
    },
    {
      id: 'ch30-ex2',
      title: 'Example 2: Scalar vs. 256-Bit AVX2 SIMD Peak GFLOP/s & Frame Time for 4K Color Grading',
      sourceStyle: 'UC Berkeley CS61C SIMD & Vector Architecture',
      problemStatement:
        'A single CPU core runs at $3.5\\text{ GHz}$ and can issue **1 Fused Multiply-Add (FMA)** instruction per clock cycle ($1\\text{ FMA} = 2\\text{ FLOPs}$: $a \\cdot x + b$). You apply a Linear Gain + Lift color correction (`pixel = gain * pixel + lift`) across a 4K RGBA float frame ($3840 \\times 2160 \\times 4 = 33,177,600$ `float32` values). Compare: (a) peak compute throughput in $\\text{GFLOP/s}$ and ideal compute time using **Scalar** instructions (`vfmadd231ss`, $1$ float/cycle) vs. **256-bit AVX2 SIMD** instructions (`vfmadd231ps`, $8$ floats/cycle).',
      givenData: [
        'Clock frequency f = 3.5 GHz = 3.5 × 10⁹ cycles/sec',
        'Total float32 channels per 4K frame = 33,177,600 floats (1 FMA = 2 FLOPs per float)',
        'AVX2 YMM register width = 256 bits = 8 × 32-bit floats per instruction',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Scalar vs. 8-Wide AVX2 Peak Throughput (GFLOP/s)',
          explanation:
            'Each scalar FMA retires $2\\text{ FLOPs/cycle}$; each 256-bit AVX2 FMA retires $8 \\times 2 = 16\\text{ FLOPs/cycle}$.',
          latex:
            'P_{\\text{scalar}} = 3.5\\text{ GHz} \\times 2 = 7.0\\text{ GFLOP/s}, \\qquad P_{\\text{AVX2}} = 3.5\\text{ GHz} \\times 16 = 56.0\\text{ GFLOP/s}',
        },
        {
          stepTitle: 'Step 2: Compute Ideal Clock Cycles & Milliseconds per 4K Frame',
          explanation:
            'Divide the $33,177,600$ float operations by $1$ float/cycle (Scalar) vs. $8$ floats/cycle (AVX2).',
          latex:
            't_{\\text{scalar}} = \\frac{33,177,600}{3.5 \\times 10^9} = 9.48\\text{ ms}, \\qquad t_{\\text{AVX2}} = \\frac{33,177,600 / 8}{3.5 \\times 10^9} = \\mathbf{1.185\\text{ ms}} \\; (8\\times\\text{ faster})',
        },
      ],
      finalAnswer:
        'Scalar peak = 7.0 GFLOP/s (9.48 ms/frame); 256-bit AVX2 SIMD peak = 56.0 GFLOP/s (1.185 ms/frame, an 8× speedup on a single core).',
      takeaway:
        'Vectorizing across 8 AVX2 lanes on 4 CPU cores delivers 4 × 56 = 224 GFLOP/s—enough to process 4K float frames at over 300 FPS if L1/L2 cache bandwidth is respected.',
    },
    {
      id: 'ch30-ex3',
      title: 'Example 3: GPU SIMT 32-Thread Warp Divergence Penalty vs. Branchless Predication',
      sourceStyle: 'Stanford CS149 / NVIDIA CUDA Programming Guide',
      problemStatement:
        'A 32-thread GPU SIMT Warp executes a chroma-key shader on $32$ adjacent pixels: `if (green > threshold) {/* 12 instructions */} else { /* 10 instructions */ }`, followed by $6$ common output instructions. Inside this warp, $20$ pixels take the `if` branch and $12$ pixels take the `else` branch. (a) Calculate the total instruction cycles executed by the warp and the **Warp Lane Utilization (%)**. (b) If rewritten as a **branchless** shader taking $16$ total instructions for all 32 threads (including `select`/`mix`), calculate the speedup and new utilization.',
      givenData: [
        'Warp size W = 32 threads (20 take IF-branch of 12 instr; 12 take ELSE-branch of 10 instr)',
        'Common post-branch tail = 6 instructions (all 32 threads active)',
        'Branchless version = 16 instructions total (all 32 threads active)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Total Instruction Cycles & Lane-Cycles Under Warp Divergence',
          explanation:
            'Because both branches have $>0$ active threads, the warp must sequentially execute all $12$ `if` instructions (with 12 threads masked off), then all $10$ `else` instructions (with 20 threads masked off), then the $6$ common instructions.',
          latex:
            '\\text{Total Cycles}_{\\text{divergent}} = 12 + 10 + 6 = 28\\text{ instruction cycles}',
        },
        {
          stepTitle: 'Step 2: Compute Active Thread-Instructions & Warp Utilization (%)',
          explanation:
            'Sum the active thread-instructions across the three phases and divide by $32 \\times 28 = 896$ available lane-cycles.',
          latex:
            '\\text{Active Thread-Instrs} = (20 \\times 12) + (12 \\times 10) + (32 \\times 6) = 240 + 120 + 192 = 552, \\quad \\text{Utilization} = \\frac{552}{32 \\times 28} = \\mathbf{61.61\\%}',
        },
        {
          stepTitle: 'Step 3: Compare Against Branchless Predication (16 Instructions, 100% Active)',
          explanation:
            'In the branchless version, all 32 threads execute $16$ instructions in lockstep with zero divergence.',
          latex:
            '\\text{Speedup} = \\frac{28\\text{ cycles}}{16\\text{ cycles}} = \\mathbf{1.75\\times\\text{ faster}}, \\qquad \\text{Utilization}_{\\text{branchless}} = \\mathbf{100\\%}',
        },
      ],
      finalAnswer:
        '(a) Divergent warp takes 28 instruction cycles at 61.61% lane utilization; (b) Branchless shader takes 16 instruction cycles at 100% utilization (1.75× faster).',
      takeaway:
        'Even if only 1 out of 32 threads takes the else-branch, all 31 other threads must sit frozen waiting for that 10-instruction else-branch to finish!',
    },
    {
      id: 'ch30-ex4',
      title: 'Example 4: Roofline Model Arithmetic Intensity — Vector Add vs. 32×32 Tiled GPU GEMM',
      sourceStyle: 'Williams, Waterman & Patterson Roofline Model (UC Berkeley)',
      problemStatement:
        'A GPU has a peak FP32 compute roof of $P_{\\text{peak}} = 4,096\\text{ GFLOP/s}$ and peak global VRAM bandwidth of $\\text{BW} = 512\\text{ GB/s}$. (a) Find the **Ridge Point** Arithmetic Intensity $\\text{AI}_{\\text{ridge}}$. (b) Compute the Arithmetic Intensity and maximum attainable $\\text{GFLOP/s}$ for **Vector Addition** `C[i] = A[i] + B[i]` (`float32`). (c) Compute the Arithmetic Intensity and attainable $\\text{GFLOP/s}$ for **$32\\times 32$ Shared-Memory Tiled Matrix Multiplication** ($C = A \\times B$, neglecting the final write of $C$).',
      givenData: [
        'Peak Compute P_peak = 4,096 GFLOP/s; Peak Bandwidth BW = 512 GB/s',
        'Vector Add: 2 float reads (8 B) + 1 float write (4 B) = 12 Bytes per 1 FLOP',
        '32×32 Tiled GEMM: loads two 32×32 float tiles from VRAM per 2 × 32³ FLOPs',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute the GPU Ridge Point AI_ridge',
          explanation:
            'Divide peak compute by peak memory bandwidth.',
          latex:
            '\\text{AI}_{\\text{ridge}} = \\frac{P_{\\text{peak}}}{\\text{BW}} = \\frac{4096\\text{ GFLOP/s}}{512\\text{ GB/s}} = \\mathbf{8.0\\text{ FLOP/Byte}}',
        },
        {
          stepTitle: 'Step 2: Classify Vector Addition (Memory-Bound)',
          explanation:
            'Each output element performs $1\\text{ FLOP}$ (`+`) while transferring $3 \\times 4 = 12\\text{ bytes}$ across VRAM.',
          latex:
            '\\text{AI}_{\\text{vecAdd}} = \\frac{1\\text{ FLOP}}{12\\text{ Bytes}} \\approx 0.0833\\text{ FLOP/B} < 8.0 \\implies P_{\\text{vecAdd}} = 512 \\times \\frac{1}{12} = \\mathbf{42.67\\text{ GFLOP/s}} \\; (1.04\\%\\text{ of peak!})',
        },
        {
          stepTitle: 'Step 3: Classify 32×32 Shared-Memory Tiled GEMM (Compute-Bound)',
          explanation:
            'Loading one $32\\times 32$ tile of $A$ ($4096\\text{ B}$) and one $32\\times 32$ tile of $B$ ($4096\\text{ B}$) into Shared SRAM transfers $8,192\\text{ bytes}$ from VRAM and performs $2 \\times 32^3 = 65,536\\text{ FLOPs}$.',
          latex:
            '\\text{AI}_{\\text{tiled32}} = \\frac{65,536\\text{ FLOPs}}{8,192\\text{ Bytes}} = \\mathbf{8.0\\text{ FLOP/B}} = \\text{AI}_{\\text{ridge}} \\implies P_{\\text{tiled32}} = \\min(4096,\\, 512 \\times 8.0) = \\mathbf{4,096\\text{ GFLOP/s}} \\; (100\\%\\text{ peak!})',
        },
      ],
      finalAnswer:
        '(a) Ridge Point = 8.0 FLOP/Byte; (b) Vector Add: AI = 0.083 FLOP/B -> Memory-Bound at 42.67 GFLOP/s; (c) 32×32 Tiled GEMM: AI = 8.0 FLOP/B -> hits full 4,096 GFLOP/s Compute Roof!',
      takeaway:
        'Without 32×32 Shared-Memory Tiling, naive GPU matrix multiply has AI = 0.25 FLOP/B and crawls at 128 GFLOP/s—tiling unlocks a 32× speedup on the exact same GPU!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 256-Bit AVX2 SIMD & Branchless Pixel Blend Kernel',
      filename: 'avx2_simd_branchless_shader.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O3 -mavx2 -mfma avx2_simd_branchless_shader.cpp -o simd_demo',
      code: `#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>
#if defined(__AVX2__)
#include <immintrin.h>
#endif

// 1. Scalar Branchy Pixel Threshold (Suffers Branch Mispredictions / Warp Divergence)
void process_pixels_scalar_branchy(const float* luma, float* out, int n) {
    for (int i = 0; i < n; ++i) {
        if (luma[i] > 0.5f) {
            out[i] = luma[i] * 1.4f + 0.1f; // Brighten highlight
        } else {
            out[i] = luma[i] * 0.6f;        // Crush shadow
        }
    }
}

// 2. Branchless SIMD-Friendly Predicated Loop (100% Vector Lane Utilization!)
void process_pixels_branchless_simd(const float* __restrict luma,
                                    float* __restrict out, int n) {
#if defined(__AVX2__)
    const __m256 thresh = _mm256_set1_ps(0.5f);
    const __m256 gain_hi = _mm256_set1_ps(1.4f);
    const __m256 lift_hi = _mm256_set1_ps(0.1f);
    const __m256 gain_lo = _mm256_set1_ps(0.6f);

    int i = 0;
    for (; i + 7 < n; i += 8) {
        __m256 x = _mm256_loadu_ps(&luma[i]);                  // Load 8 packed floats
        __m256 hi = _mm256_fmadd_ps(x, gain_hi, lift_hi);      // x * 1.4 + 0.1 (8 lanes)
        __m256 lo = _mm256_mul_ps(x, gain_lo);                 // x * 0.6       (8 lanes)
        __m256 mask = _mm256_cmp_ps(x, thresh, _CMP_GT_OQ);    // 0xFFFFFFFF if x > 0.5 else 0
        __m256 res = _mm256_blendv_ps(lo, hi, mask);           // Branchless 8-lane hardware mux!
        _mm256_storeu_ps(&out[i], res);
    }
    for (; i < n; ++i) {
        float m = (luma[i] > 0.5f) ? 1.0f : 0.0f;
        out[i] = m * (luma[i] * 1.4f + 0.1f) + (1.0f - m) * (luma[i] * 0.6f);
    }
#else
    for (int i = 0; i < n; ++i) {
        float m = (luma[i] > 0.5f) ? 1.0f : 0.0f;
        out[i] = m * (luma[i] * 1.4f + 0.1f) + (1.0f - m) * (luma[i] * 0.6f);
    }
#endif
}

int main() {
    std::vector<float> luma = {0.22f, 0.78f, 0.35f, 0.91f, 0.14f, 0.64f, 0.82f, 0.41f};
    std::vector<float> out_branchy(8), out_simd(8);

    process_pixels_scalar_branchy(luma.data(), out_branchy.data(), 8);
    process_pixels_branchless_simd(luma.data(), out_simd.data(), 8);

    std::cout << "Lane | Input | Branchy | Branchless AVX2\\n";
    for (int i = 0; i < 8; ++i) {
        std::cout << "  " << i << "  | " << std::fixed << std::setprecision(2)
                  << luma[i] << "  |  " << out_branchy[i] << "   |  " << out_simd[i] << "\\n";
    }
    return 0;
}`,
      annotations: [
        {
          lines: '30-35',
          title: '8-Wide AVX2 Intrinsics & Hardware Vector Blend (_mm256_blendv_ps)',
          explanation:
            '`_mm256_cmp_ps` generates an 8-lane bitmask in 1 cycle, and `_mm256_blendv_ps` acts as an 8-lane hardware 2:1 multiplexer—eliminating branch jumps and warp divergence completely.',
        },
        {
          lines: '21-22',
          title: 'Why __restrict Enables Safe SIMD Loads & Stores',
          explanation:
            'Qualifying pointers with `__restrict` guarantees to the C++ compiler that `out` does not overlap `luma` in memory, allowing 256-bit wide vector loads without loop-carried dependency checks.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'x86-64 AVX2 YMM Assembly & GPU Shared-Memory Tiled GEMM Kernel',
      filename: 'avx2_fma_and_gpu_tiled_gemm.s',
      compilerNotes: 'x86-64 AVX2 Vector Assembly (YMM) + GPU Shared-Memory Tiled GEMM Kernel',
      code: `# ============================================================================
# PART 1: x86-64 256-Bit AVX2 Vectorized FMA Loop (8 Floats / Instruction)
# rdi = &A[0], rsi = &B[0], rdx = &C[0], rcx = count (multiple of 8)
# ============================================================================
avx2_8wide_fma_loop:
    vmovups     ymm0, ymmword ptr [rdi]       # Load 8 packed float32s from A[i..i+7]
    vmovups     ymm1, ymmword ptr [rsi]       # Load 8 packed float32s from B[i..i+7]
    vmovups     ymm2, ymmword ptr [rdx]       # Load 8 packed float32s from C[i..i+7]
    vfmadd231ps ymm2, ymm0, ymm1              # ymm2 = ymm0 * ymm1 + ymm2 (16 FLOPs in 1 cycle!)
    vmovups     ymmword ptr [rdx], ymm2       # Store 8 results back to C[i..i+7]
    add         rdi, 32                       # Advance by 32 bytes (8 floats)
    add         rsi, 32
    add         rdx, 32
    sub         rcx, 8
    jnz         avx2_8wide_fma_loop

# ============================================================================
# PART 2: GPU SIMT Shared-Memory Tiled Matrix Multiply (CUDA / Compute Kernel)
# Boosts Arithmetic Intensity by 16x using on-chip Shared SRAM (__shared__)
# ============================================================================
# __global__ void gemm_tiled_16x16(const float* A, const float* B, float* C, int N) {
#     __shared__ float sA[16][16];
#     __shared__ float sB[16][16];
#     int tx = threadIdx.x, ty = threadIdx.y;
#     int row = blockIdx.y * 16 + ty, col = blockIdx.x * 16 + tx;
#     float acc = 0.0f;
#
#     for (int t = 0; t < N / 16; ++t) {
#         // Coalesced 32-thread Warp load from 400-cycle VRAM into 20-cycle Shared SRAM!
#         sA[ty][tx] = A[row * N + (t * 16 + tx)];
#         sB[ty][tx] = B[(t * 16 + ty) * N + col];
#         __syncthreads(); // Barrier: wait until entire 16x16 tile is in SRAM
#
#         for (int k = 0; k < 16; ++k) {
#             acc += sA[ty][k] * sB[k][tx]; // 16 fast SRAM MACs per 1 VRAM load!
#         }
#         __syncthreads();
#     }
#     C[row * N + col] = acc;
# }`,
      annotations: [
        {
          lines: '5-10',
          title: '256-Bit YMM Registers & vfmadd231ps',
          explanation:
            'Each `ymm` register holds $256\\text{ bits} = 8\\times\\text{float32}$. One `vfmadd231ps` instruction performs 8 multiplications and 8 additions simultaneously.',
        },
        {
          lines: '29-37',
          title: 'Coalesced Global VRAM Load + Shared SRAM Barrier (__syncthreads)',
          explanation:
            'As `tx` (`threadIdx.x`) varies from $0..15$, `A[row * N + t*16 + tx]` accesses contiguous floats in VRAM (coalesced burst). Then `__syncthreads()` guarantees all 256 elements of `sA` and `sB` are ready before the inner loop reuses each loaded float 16 times from fast Shared Memory.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python 4×4 Systolic Array Tensor Core & Roofline Classifier',
      filename: 'systolic_tensor_core_and_roofline.py',
      compilerNotes: 'Run with: python3 systolic_tensor_core_and_roofline.py',
      code: `from typing import List

def simulate_4x4_systolic_tensor_core(A: List[List[int]], B: List[List[int]]) -> None:
    """Simulates a 4x4 Systolic Array Tensor Core computing D = A x B cycle-by-cycle."""
    D = [[0 for _ in range(4)] for _ in range(4)]
    print("=== 4x4 SYSTOLIC ARRAY TENSOR CORE WAVEFRONT TRACE ===")
    for cycle in range(1, 11):
        active_cells = []
        for r in range(4):
            for c in range(4):
                k = cycle - r - c - 1
                if 0 <= k < 4:
                    D[r][c] += A[r][k] * B[k][c]
                    active_cells.append(f"D[{r},{c}]+=A[{r},{k}]*B[{k},{c}]")
        print(f"Cycle {cycle:2d} | {len(active_cells):2d} Active MACs: {', '.join(active_cells[:4])}...")

    print("\\nFinal 4x4 Tensor Core Output Matrix D = A x B:")
    for row in D:
        print(" ", row)

def roofline_classifier(peak_gflops: float, bw_gbs: float) -> None:
    ridge_ai = peak_gflops / bw_gbs
    print(f"\\n=== GPU ROOFLINE CLASSIFIER (Ridge Point = {ridge_ai:.2f} FLOP/Byte) ===")
    kernels = [
        ("Vector Add (C = A + B)", 1.0, 12.0),
        ("3x3 2D Image Convolution", 18.0, 8.0),
        ("32x32 Shared-Memory Tiled GEMM", 2 * (32**3), 2 * (32**2) * 4.0),
        ("Tensor Core 16x16 FP16 MMA", 2 * (16**3), 2 * (16**2) * 2.0),
    ]
    for name, flops, bytes_moved in kernels:
        ai = flops / bytes_moved
        perf = min(peak_gflops, bw_gbs * ai)
        regime = "COMPUTE-BOUND" if ai >= ridge_ai else "MEMORY-BOUND"
        print(f"{name:32s} | AI={ai:6.2f} FLOP/B | {perf:7.1f} GFLOP/s | {regime}")

if __name__ == "__main__":
    A = [[1, 2, 1, 3], [2, 1, 3, 1], [3, 2, 1, 2], [1, 3, 2, 1]]
    B = [[2, 1, 3, 1], [1, 3, 1, 2], [3, 1, 2, 1], [1, 2, 1, 3]]
    simulate_4x4_systolic_tensor_core(A, B)
    roofline_classifier(peak_gflops=4096.0, bw_gbs=512.0)`,
      annotations: [
        {
          lines: '7-15',
          title: 'Diagonal Systolic Wavefront Timing (cycle = r + c + k + 1)',
          explanation:
            'In a 2D systolic array, element $A[r][k]$ steps right by 1 column per cycle and $B[k][c]$ steps down by 1 row per cycle, meeting inside cell $(r, c)$ at exact cycle $t = r + c + k + 1$. All 64 MACs finish in just 10 cycles!',
        },
        {
          lines: '27-35',
          title: 'Automatic Roofline Bottleneck Classification',
          explanation:
            'Compares each kernel’s Arithmetic Intensity ($\\text{FLOPs}/\\text{Bytes}$) against $\\text{AI}_{\\text{ridge}} = P_{\\text{peak}} / \\text{BW}$ to tell whether you need faster memory access or more ALU lanes.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch30-q1',
      number: 1,
      title: 'Solving Amdahl’s Law for Required Parallel Fraction',
      category: 'Amdahl’s Law & Parallel Scaling Limits',
      prompt:
        'You want your video compositor to achieve an overall **$5\\times$ speedup** when running on an **$8\\text{-core}$** workstation ($N = 8$). Using Amdahl’s Law $S(N) = \\frac{1}{s + (1-s)/N}$, calculate the maximum allowable serial fraction $s$ (enter as a decimal like `0.0857` or fraction `3/35` or percentage `8.57%`).',
      placeholder: 'e.g., 3/35 or 8.57%',
      expectedKeywords: ['3/35', '8.57', '0.0857', '0.086'],
      acceptedAnswers: ['3/35', '8.57%', '8.57', '0.0857', '8.6%'],
      hint1: {
        title: 'Set Up the Reciprocal Equation',
        nudge:
          'From $\\frac{1}{s + (1-s)/8} = 5$, take the reciprocal of both sides: $s + \\frac{1-s}{8} = \\frac{1}{5} = 0.20$.',
        labActionLabel: 'Drag Serial Fraction Slider in Tab 1',
      },
      hint2: {
        title: 'Solve for s',
        skeleton: 'Multiply both sides by 8: 8s + (1 - s) = 1.6 -> 7s = 0.6.',
        latex: '\\frac{7s + 1}{8} = \\frac{1}{5} \\implies 35s + 5 = 8 \\implies s = \\frac{3}{35} \\approx 8.57\\%',
      },
      fullSolution: {
        explanation:
          'Setting $s + (1-s)/8 = 0.20$ yields $(7s + 1)/8 = 0.20 \\implies 7s = 0.60 \\implies s = 3/35 \\approx 8.57\\%$. Thus at least $91.43\\%$ of execution time must be parallelized.',
        latex: 's = \\frac{3}{35} \\approx 0.0857 \\; (8.57\\%)',
        finalValue: '3/35 (8.57%)',
      },
    },
    {
      id: 'ch30-q2',
      number: 2,
      title: 'SIMD Vector Lane Capacity in 256-Bit AVX2 vs. 512-Bit AVX-512',
      category: 'CPU SIMD Vector Registers',
      prompt:
        'How many parallel lanes fit inside a **256-bit AVX2 `YMM` register** for: (a) 32-bit `float`s and (b) 16-bit audio/image integers (`int16_t`)? Enter as `Floats,Int16s` (e.g., `8,16`).',
      placeholder: 'e.g., 8,16',
      expectedKeywords: ['8', '16'],
      acceptedAnswers: ['8,16', '8, 16', '8 and 16'],
      hint1: {
        title: 'Divide 256 Bits by Each Element Bit Width',
        nudge:
          'A `float` is $32\\text{ bits}$ ($4\\text{ bytes}$) and an `int16_t` is $16\\text{ bits}$ ($2\\text{ bytes}$).',
      },
      hint2: {
        title: 'Lane Packing Formula',
        skeleton: 'Lanes = 256 / 32 for float32, and 256 / 16 for int16.',
        latex: '\\text{Lanes}_{\\text{float32}} = \\frac{256}{32} = 8, \\qquad \\text{Lanes}_{\\text{int16}} = \\frac{256}{16} = 16',
      },
      fullSolution: {
        explanation:
          'A 256-bit AVX2 `YMM` register packs $256 / 32 = 8$ parallel `float32` lanes or $256 / 16 = 16$ parallel `int16_t` lanes per instruction.',
        latex: '(\\text{float32 lanes},\\, \\text{int16 lanes}) = (8,\\, 16)',
        finalValue: '8,16',
      },
    },
    {
      id: 'ch30-q3',
      number: 3,
      title: 'Worst-Case GPU SIMT Warp Divergence on a 4-Way Material Switch',
      category: 'GPU SIMT Warps & Warp Divergence',
      prompt:
        'A 32-thread GPU SIMT Warp executes a `switch (material_id)` statement with 4 mutually exclusive branches, where each branch takes $25\\text{ cycles}$. If 8 threads in the warp take Branch 0, 8 take Branch 1, 8 take Branch 2, and 8 take Branch 3, how many total cycles does the warp require to finish the `switch`, and what is the **Warp Lane Efficiency (%)**? Enter as `Cycles,Efficiency%` (e.g., `100,25%`).',
      placeholder: 'e.g., 100,25%',
      expectedKeywords: ['100', '25'],
      acceptedAnswers: ['100,25%', '100, 25%', '100,25', '100 cycles, 25%'],
      hint1: {
        title: 'SIMT Serializes Every Taken Branch Path',
        nudge:
          'Because all 4 branches have active threads inside the same 32-thread warp, the hardware must execute all 4 branches sequentially ($4 \\times 25$ cycles) using active bit-masks.',
        labActionLabel: 'Inspect SIMT Warp Mask in Tab 1',
      },
      hint2: {
        title: 'Warp Efficiency Calculation',
        skeleton: 'On each 25-cycle pass, only 8 out of 32 lanes are enabled.',
        latex: '\\text{Total Cycles} = 4 \\times 25 = 100, \\qquad \\text{Efficiency} = \\frac{8}{32} = 25\\%',
      },
      fullSolution: {
        explanation:
          'The SIMT unit serializes all 4 divergent paths, taking $4 \\times 25 = 100$ cycles. Because only 8 of the 32 lanes are active during each pass, Warp Lane Efficiency drops to $8/32 = 25\\%$.',
        latex: '(\\text{Cycles},\\, \\text{Efficiency}) = (100\\text{ cycles},\\, 25\\%)',
        finalValue: '100,25%',
      },
    },
    {
      id: 'ch30-q4',
      number: 4,
      title: 'Hiding 400-Cycle VRAM Latency via Resident GPU Warps (Little’s Law)',
      category: 'GPU Zero-Overhead Latency Hiding',
      prompt:
        'A GPU Streaming Multiprocessor (SM) issues 1 warp instruction per cycle. A global VRAM load has a latency of $400\\text{ cycles}$. If each warp can execute $8$ independent arithmetic instructions before stalling on its next VRAM load, how many resident warps ($W$) must the SM keep active to keep its ALUs $100\\%$ busy with zero stall cycles?',
      placeholder: 'e.g., 50',
      expectedKeywords: ['50'],
      acceptedAnswers: ['50', '50 warps', 'w=50'],
      hint1: {
        title: 'Apply Little’s Law to Warp Scheduling',
        nudge:
          'Each resident warp fills $8$ cycles of ALU execution before stalling for $400$ cycles.',
      },
      hint2: {
        title: 'Divide VRAM Latency by Math Instructions per Warp',
        skeleton: 'W = Latency / Instructions_per_Warp = 400 / 8.',
        latex: 'W = \\frac{400\\text{ cycles}}{8\\text{ cycles/warp}} = 50\\text{ warps}',
      },
      fullSolution: {
        explanation:
          'To cover $400$ cycles of VRAM latency when each warp provides $8$ cycles of ready arithmetic instructions, the SM scheduler must rotate across $400 / 8 = 50$ resident warps.',
        latex: 'W = 50\\text{ resident warps}',
        finalValue: '50',
      },
    },
    {
      id: 'ch30-q5',
      number: 5,
      title: 'Roofline Arithmetic Intensity & Bottleneck Regime Classification',
      category: 'The Roofline Model (FLOPs/Byte)',
      prompt:
        'A GPU has peak compute $P_{\\text{peak}} = 10,000\\text{ GFLOP/s}$ and VRAM bandwidth $\\text{BW} = 500\\text{ GB/s}$ (Ridge Point $= 20\\text{ FLOP/B}$). A Shared-Memory Tiled $5\\times 5$ convolution kernel performs $50\\text{ FLOPs}$ per pixel while transferring only $8\\text{ bytes}$ ($1$ float read $+ 1$ float write) to/from global VRAM. Calculate its Arithmetic Intensity ($\\text{FLOP/B}$) and its maximum attainable performance in $\\text{GFLOP/s}$. Enter as `AI,GFLOP/s` (e.g., `6.25,3125`).',
      placeholder: 'e.g., 6.25,3125',
      expectedKeywords: ['6.25', '3125'],
      acceptedAnswers: ['6.25,3125', '6.25, 3125', '6.25, 3125 GFLOP/s'],
      hint1: {
        title: 'Compute AI = FLOPs / Bytes First',
        nudge:
          'Divide $50\\text{ FLOPs}$ by $8\\text{ Bytes}$ to get $\\text{AI} = 6.25\\text{ FLOP/B}$. Compare $6.25$ against the Ridge Point ($20\\text{ FLOP/B}$).',
        labActionLabel: 'Inspect Roofline Model in Tab 2',
      },
      hint2: {
        title: 'Roofline Formula',
        skeleton: 'Since AI = 6.25 < 20, performance is BW * AI = 500 * 6.25.',
        latex: '\\text{AI} = \\frac{50}{8} = 6.25\\text{ FLOP/B}, \\qquad P = \\min(10000,\\, 500 \\times 6.25) = 3,125\\text{ GFLOP/s}',
      },
      fullSolution: {
        explanation:
          'The kernel’s Arithmetic Intensity is $50 / 8 = 6.25\\text{ FLOP/Byte}$. Because $6.25 < 20$ (the Ridge Point), it remains on the sloped Memory-Bandwidth roof and achieves $500\\text{ GB/s} \\times 6.25\\text{ FLOP/B} = 3,125\\text{ GFLOP/s}$.',
        latex: '(\\text{AI},\\, P_{\\max}) = (6.25\\text{ FLOP/B},\\, 3125\\text{ GFLOP/s})',
        finalValue: '6.25,3125',
      },
    },
    {
      id: 'ch30-q6',
      number: 6,
      title: 'Coalesced vs. Strided 32-Thread Warp VRAM Transactions',
      category: 'GPU Memory Coalescing',
      prompt:
        'A 32-thread GPU warp (`tid = 0..31`) reads 32-bit `float`s from a $1024\\times 1024$ Row-Major matrix `M`. How many $128\\text{-byte}$ VRAM transactions are issued when reading **Coalesced** `M[row * 1024 + tid]` versus **Strided** `M[tid * 1024 + col]`? Enter as `CoalescedTx,StridedTx` (e.g., `1,32`).',
      placeholder: 'e.g., 1,32',
      expectedKeywords: ['1,32', '1', '32'],
      acceptedAnswers: ['1,32', '1, 32', '1 and 32'],
      hint1: {
        title: 'Check the Byte Distance Between Thread tid and Thread tid+1',
        nudge:
          'In `M[row * 1024 + tid]`, all 32 threads read a single contiguous $32 \\times 4 = 128\\text{-byte}$ segment. In `M[tid * 1024 + col]`, each thread is $4096\\text{ bytes}$ apart!',
      },
      hint2: {
        title: 'VRAM Burst Coalescing Rule',
        skeleton: '32 contiguous 4B floats = 1 coalesced 128B transaction; 32 strided floats = 32 separate transactions.',
        latex: '\\text{Tx}_{\\text{coalesced}} = 1, \\qquad \\text{Tx}_{\\text{strided}} = 32',
      },
      fullSolution: {
        explanation:
          'When `tid` indexes contiguous addresses (`+4B`), the GPU memory controller coalesces all 32 thread reads into **1** single 128-byte VRAM burst. When `tid` is multiplied by a $1024$-float stride (`+4096B`), it fragments into **32** separate transactions.',
        latex: '(\\text{Coalesced},\\, \\text{Strided}) = (1,\\, 32)',
        finalValue: '1,32',
      },
    },
  ],
  miniProject: {
    title: 'SIMD Vector Lane, GPU Warp Divergence & 4×4 Systolic Tensor-Core Simulator',
    tagline:
      'Simulate 8-wide AVX2 SIMD, 32-thread SIMT Warp Divergence, and 10-cycle 4×4 Systolic Array Tensor Core wavefronts.',
    overview:
      'Build a hardware architecture simulator in C++20 or Python that benchmarks branchy vs. branchless pixel shaders on a 32-thread SIMT warp, steps a $4\\times 4$ Systolic Array Tensor Core through $D = A \\times B + C$ cycle-by-cycle, and classifies kernels against a GPU Roofline model.',
    specifications: [
      'Simulate a 32-thread SIMT warp executing `if (luma > 0.5)` via two masked passes versus a 1-pass branchless select/blend shader, reporting exact cycle counts and lane efficiency (%).',
      'Implement a cycle-accurate $4\\times 4$ Systolic Array where cell $(r, c)$ multiplies $A[r][k] \\times B[k][c]$ at diagonal wavefront cycle $t = r + c + k + 1$ ($t \\in [1..10]$).',
      'Implement a Roofline analyzer that takes `(peak_gflops, bandwidth_gbs, kernel_flops, kernel_bytes)` and outputs Arithmetic Intensity, attainable GFLOP/s, and Memory-Bound vs. Compute-Bound status.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <iomanip>

void run_systolic_4x4() {
    int A[4][4] = {{1,2,1,3},{2,1,3,1},{3,2,1,2},{1,3,2,1}};
    int B[4][4] = {{2,1,3,1},{1,3,1,2},{3,1,2,1},{1,2,1,3}};
    int D[4][4] = {0};

    for (int cycle = 1; cycle <= 10; ++cycle) {
        for (int r = 0; r < 4; ++r) {
            for (int c = 0; c < 4; ++c) {
                int k = cycle - r - c - 1;
                if (k >= 0 && k < 4) {
                    D[r][c] += A[r][k] * B[k][c];
                }
            }
        }
    }
    std::cout << "4x4 Systolic Tensor Core Output D[0][0] = " << D[0][0] << "\\n";
}

int main() {
    run_systolic_4x4();
    return 0;
}`,
    pythonStarterCode: `from typing import List

def simulate_warp_shader(pixels: List[float], branchless: bool) -> dict:
    assert len(pixels) == 32
    if branchless:
        total_cycles = 14
        active_lane_cycles = 32 * 14
    else:
        hi = sum(1 for p in pixels if p > 0.5)
        lo = 32 - hi
        if_cyc = 10 if hi > 0 else 0
        else_cyc = 10 if lo > 0 else 0
        tail_cyc = 4
        total_cycles = if_cyc + else_cyc + tail_cyc
        active_lane_cycles = (hi * if_cyc) + (lo * else_cyc) + (32 * tail_cyc)
    return {
        "cycles": total_cycles,
        "efficiency_pct": (active_lane_cycles / (32 * total_cycles)) * 100.0,
    }

def systolic_4x4_mma(A: List[List[int]], B: List[List[int]]) -> List[List[int]]:
    D = [[0]*4 for _ in range(4)]
    for cycle in range(1, 11):
        for r in range(4):
            for c in range(4):
                k = cycle - r - c - 1
                if 0 <= k < 4:
                    D[r][c] += A[r][k] * B[k][c]
    return D

if __name__ == "__main__":
    warp = [(i * 7 % 32) / 32.0 for i in range(32)]
    print("Divergent Warp:", simulate_warp_shader(warp, False))
    print("Branchless Warp:", simulate_warp_shader(warp, True))`,
    testCases: [
      {
        id: 'tc-30-1',
        input: '32-thread warp with 16 threads > 0.5 (10 cyc) and 16 threads <= 0.5 (10 cyc) + 4 tail cyc',
        expectedOutput: 'Divergent: 24 cycles (58.3% efficiency) vs. Branchless: 14 cycles (100.0% efficiency)',
        rationale:
          'Divergent warp serializes both 10-cycle branches (10 + 10 + 4 = 24 cycles); branchless predication runs in 14 cycles with all 32 lanes active.',
      },
      {
        id: 'tc-30-2',
        input: '4×4 Systolic Array on A=[[1,2,1,3],...] and B=[[2,1,3,1],...] after 10 wavefront cycles',
        expectedOutput: 'D[0] = [10, 14, 8, 15], all 64 MACs (128 FLOPs) completed at cycle 10',
        rationale:
          'Cell (3,3) receives its final k=3 operands at cycle t = 3 + 3 + 3 + 1 = 10.',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-30-1',
        label: 'SIMT Warp Divergence vs. Branchless Predication Accuracy',
        verificationDetail:
          'Confirm that a 50/50 branch split inside a 32-thread warp serializes both paths and that branchless blend restores 100% lane efficiency.',
      },
      {
        id: 'chk-30-2',
        label: '10-Cycle 4×4 Systolic Array Wavefront Exactness',
        verificationDetail:
          'Verify that `systolic_4x4_mma(A, B)` matches standard matrix multiplication `A @ B` element-for-element after cycle 10.',
      },
      {
        id: 'chk-30-3',
        label: 'Roofline Model Ridge Point & Regime Classifier',
        verificationDetail:
          'Verify that Vector Add is classified as Memory-Bound while 32×32 Shared-Memory Tiled GEMM reaches the Compute-Bound roof.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 30 Boss Gate: SIMD, Amdahl’s Law, GPU SIMT Warps & Tensor Core Mastery',
    examinerPersona:
      'Senior GPU & AI Hardware Architect (Stanford CS149 / MIT 6.172) who demands exact Amdahl, SIMT Warp Divergence, Coalescing, and Roofline / Systolic Array analysis.',
    syllabusTopics: [
      'The CMOS Dynamic Power Wall (P ∝ C·V²·f), Flynn’s Taxonomy, and 256-bit AVX2 / 512-bit AVX-512 SIMD vector registers',
      'Amdahl’s Law S(N) = 1 / (s + (1-s)/N), asymptotic speedup wall 1/s, and Gustafson’s Law',
      'CPU vs. GPU architecture philosophy, SIMT 32-thread Warps, zero-overhead latency hiding, Warp Divergence, and VRAM Memory Coalescing',
      'Arithmetic Intensity (FLOPs/Byte), the Roofline Model, Shared-Memory Tiling, and 2D Systolic Array AI Tensor Cores (D = A × B + C)',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Apply Amdahl’s Law to an unseen hybrid serial/parallel workload to compute both the exact speedup S(N) for a given core/lane count N and the hard infinite-core ceiling 1/s, and contrast with Gustafson’s Law when scaling from 1080p to 4K/8K.',
      q2CalculationFocus:
        'Analyze an unseen 32-thread GPU SIMT shader with an `if/else` branch split and/or strided memory indexing to calculate the Warp Divergence cycle/efficiency penalty, show the branchless fix, and compare coalesced vs. strided VRAM transactions.',
      q3AppliedScenarioFocus:
        'Compute the Ridge Point and Arithmetic Intensity (FLOPs/Byte) of an unseen kernel on the Roofline Model to classify it as Memory-Bound or Compute-Bound, and explain architecturally how GPU Shared-Memory Tiling and 2D Systolic Array Tensor Cores accelerate matrix/VFX/AI workloads.',
    },
    gradingRubric: [
      'Must accurately compute Amdahl speedup S(N) = 1 / (s + (1-s)/N) and asymptotic ceiling 1/s.',
      'Must explain SIMT lockstep 32-thread Warp execution, active bit-mask serialization under divergence, and 128-byte coalesced VRAM bursts.',
      'Must calculate AI = FLOPs / Bytes, compare against AI_ridge = P_peak / BW, and explain data reuse in Shared SRAM tiles and 2D Systolic Arrays.',
    ],
  },
};
