import { ChapterContent } from '../../types/curriculum';

export const ch29Content: ChapterContent = {
  meta: {
    id: 29,
    code: 'CH-29',
    title: 'Memory Hierarchy: L1/L2/L3 Caches & Row-Major Matrix Speed',
    subtitle:
      'Processor-Memory Wall, Temporal/Spatial Locality, 64B Cache Lines, [Tag | Index | Offset], Direct-Mapped vs. N-Way LRU, 3Cs Misses, AMAT, Row-Major ikj, Cache Tiling & False Sharing',
    track: 'A',
    step: 3,
    prerequisites: [28],
    labType: 'cache_matrix',
    estimatedHours: 6.5,
    tags: [
      '[Tag | Index | Offset]',
      'N-Way LRU & 3Cs',
      'Row-Major ikj vs. ijk',
      'Cache-Blocked Tiling',
    ],
    realWorldAnchor:
      'Intel/AMD L1/L2/L3 Cache Hierarchy, After Effects/DaVinci Resolve Tiled 4K Frame Rendering & C++ Matrix Speedups',
    waveAvailable: 15,
  },
  overview:
    'Modern CPU pipelines can execute an arithmetic instruction every 0.3 nanoseconds, yet fetching a single uncached word from DDR main memory takes 60 to 100 nanoseconds—over 200 wasted clock cycles. This chapter opens up the L1/L2/L3 SRAM cache hierarchy, exact [Tag | Set Index | Block Offset] address bit decomposition, Direct-Mapped vs. N-Way Set-Associative LRU caches, the 3Cs of cache misses, Average Memory Access Time (AMAT), and how writing cache-friendly Row-Major C++ loops, AoS-to-SoA layouts, and Cache-Blocked Tiled matrix kernels accelerates real hardware by 5–10× without changing a single floating-point operation.',
  videoEmbed: {
    title: 'MIT 6.004 Computation Structures: Caches and the Memory Hierarchy',
    author: 'MIT OpenCourseWare (Prof. Chris Terman / Silvina Hanono Wachman)',
    embedUrl: 'https://www.youtube.com/embed/ajgC3-pyGlk',
    watchNotes:
      'Foundational MIT lecture covering the Processor-Memory Wall, Temporal and Spatial Locality, Direct-Mapped vs. Set-Associative cache address bit slicing, replacement policies, and AMAT calculation. Pay special attention to how 64-byte cache lines exploit spatial locality and how N-Way Set Associativity eliminates power-of-2 stride conflict thrashing.',
  },
  learningObjectives: [
    'Decompose any $W$-bit physical/virtual address into exact $[\\text{Tag} \\mid \\text{Set Index} \\mid \\text{Block Offset}]$ bit fields given cache capacity $C$, block size $B$, and associativity $N$.',
    'Simulate Direct-Mapped, $N$-Way Set-Associative, and Fully Associative caches with LRU/FIFO replacement and Write-Back (+ Dirty bit) vs. Write-Through policies.',
    'Classify every cache miss under the 3Cs taxonomy (Compulsory/Cold, Capacity, and Conflict misses) and compute multi-level Average Memory Access Time ($\\text{AMAT}$) and effective CPU $\\text{CPI}$.',
    'Rewrite memory-bound C++20 loops using Row-Major loop interchange ($i\\text{-}k\\text{-}j$), $B\\times B$ Cache-Blocked Tiling, Structure-of-Arrays (SoA) data layout, and False-Sharing padding.',
  ],
  sections: [
    {
      id: 'ch29-sec1',
      title: '1. The Processor-Memory Wall, Principle of Locality & the SRAM/DRAM Pyramid',
      summary:
        'Why a 4 GHz CPU stalls for 200+ cycles on a DRAM access, and how Temporal and Spatial Locality allow small SRAM caches to hide memory latency.',
      paragraphs: [
        'In Chapter 28 we saw how a 5-stage (or modern 14-stage superscalar) CPU pipeline retires instructions at clock frequencies of $3.5\\text{–}5.0\\text{ GHz}$—roughly $0.25\\text{ ns}$ per clock cycle. However, main memory (DDR4/DDR5 DRAM) stores bits as tiny charges in billions of $1\\text{T}1\\text{C}$ (one-transistor, one-capacitor) cells. Opening a DRAM row, sensing its microvolt charge, and transferring data across the off-chip memory bus takes $60\\text{–}100\\text{ ns}$, or **200 to 350 CPU clock cycles**. This chasm between processor speed and DRAM latency is called the **Processor-Memory Wall**.',
        'Hardware architects bridge this wall by placing a hierarchy of small, ultra-fast **SRAM (Static RAM)** caches directly on the CPU silicon die. Unlike DRAM, SRAM uses cross-coupled 6-transistor latches that need no refresh and respond in $1\\text{–}4$ cycles, at the cost of much larger silicon area per bit. A modern desktop/laptop CPU organizes memory into a strict latency pyramid: **CPU Registers** ($0\\text{ extra cycles}$, ~1 KB) $\\to$ **L1 Data & Instruction Caches** ($32\\text{–}48\\text{ KB}$ per core, ~4 cycles) $\\to$ **L2 Cache** ($256\\text{ KB–}1\\text{ MB}$ per core, ~12 cycles) $\\to$ **Shared L3 Cache** ($3\\text{ MB–}32\\text{ MB}$ across all cores, ~40 cycles) $\\to$ **Main DDR DRAM** ($8\\text{–}64\\text{ GB}$, ~200+ cycles) $\\to$ **NVMe SSD** (~50,000+ cycles).',
        'Caches work only because real software obeys the **Principle of Locality** in two forms: (1) **Temporal Locality** (if your program touches memory address $X$ right now—such as a loop counter, accumulator, or inner-loop instruction—it is highly likely to touch address $X$ again in the immediate future), and (2) **Spatial Locality** (if your program touches address $X$, it is highly likely to touch nearby contiguous addresses $X+4, X+8, X+12$ soon—such as walking an array of pixels or struct fields). To exploit spatial locality, hardware never transfers a single byte between cache levels; it always transfers a fixed-size aligned block called a **Cache Line** (or **Cache Block**), universally **$B = 64\\text{ bytes}$** ($16$ four-byte `float`s or $8$ eight-byte `double`s) on modern x86-64, ARM64, and RISC-V CPUs.',
      ],
      keyFormulas: [
        {
          label: 'Cache Lines & Spatial Locality Payload',
          latex:
            'B = 64\\text{ bytes} = 16 \\times \\text{sizeof}(\\texttt{float}) = 8 \\times \\text{sizeof}(\\texttt{double})',
          explanation:
            'A single cache miss on float array A[0] automatically pulls A[0] through A[15] into L1 SRAM, turning the next 15 sequential reads into 4-cycle L1 hits.',
        },
        {
          label: 'Multi-Level Average Memory Access Time (AMAT)',
          latex:
            '\\text{AMAT} = t_{\\text{hit},L1} + \\text{MR}_{L1}\\cdot\\Big(t_{\\text{hit},L2} + \\text{MR}_{L2}\\cdot t_{\\text{penalty,DRAM}}\\Big)',
          explanation:
            'Even a small drop in L1 miss rate MR_L1 dramatically lowers average memory cycles because DRAM miss penalty is ~200 cycles.',
        },
        {
          label: 'Memory-Stall Impact on Effective CPU CPI',
          latex:
            '\\text{CPI}_{\\text{eff}} = \\text{CPI}_{\\text{base}} + f_{\\text{mem}} \\times \\text{MR}_{L1} \\times t_{\\text{penalty}}',
          explanation:
            'Where f_mem is the fraction of instructions that access data memory (loads/stores, typically ~30%–36% in RISC-V/x86).',
        },
      ],
      realWorldCallout: {
        domain: 'Laptop Intel Core i3/i5 & C++ Performance',
        headline: 'Why a 32 KB L1 Cache Determines Whether Your Code Runs at 4 GHz or 20 MHz',
        body: 'On an Intel Core i3 laptop processor (32 KB L1d, 256 KB L2, 3–6 MB L3), an inner loop that hits in L1 executes at full multi-GHz pipeline speed. If poor pointer chasing or strided array indexing causes an L1/L2/L3 cache miss on every iteration, the ALU sits completely frozen waiting 200+ cycles for DDR RAM—slowing your C++ code down by 20× to 50× even though the instruction count is identical.',
      },
    },
    {
      id: 'ch29-sec2',
      title: '2. Cache Organization, [Tag | Set Index | Block Offset] & Associativity',
      summary:
        'How hardware slices a 32-bit or 64-bit address in a single nanosecond using bitwise wiring, and how N-Way Set Associativity and Write-Back policies operate.',
      paragraphs: [
        'When the CPU executes `lw x5, 0(x10)`, the L1 cache must determine in ~1 nanosecond whether the requested memory address is currently stored in SRAM. We cannot linearly search hundreds of cache lines. Instead, a cache of total data capacity $C$ bytes with block size $B$ bytes is partitioned into $S$ **Sets**, where each set contains $N$ parallel cache lines called **Ways** ($N$-Way Set Associative). The total number of cache lines is $L = C / B$, and the number of sets is $S = L / N = C / (B \\cdot N)$.',
        'Because $B$ and $S$ are always powers of two, the hardware divides a $W$-bit memory address into three contiguous bit fields with zero arithmetic latency: (1) the lowest $b = \\log_2(B)$ bits form the **Block Offset**, selecting the exact byte within the $B$-byte cache line; (2) the next $s = \\log_2(S)$ bits form the **Set Index**, which acts as a decoder index selecting exactly one of the $S$ sets; and (3) the remaining upper $t = W - s - b$ bits form the **Tag**, which is compared in parallel against the stored tags of all $N$ ways inside that selected set (alongside checking that the line’s **Valid bit** $V = 1$).',
        'The choice of associativity $N$ defines three classic organizations: in a **Direct-Mapped Cache ($N = 1$)**, every memory block maps to exactly one set ($\\text{Set} = (\\text{Address} / B) \\bmod S$); hardware is fast and simple (1 tag comparator), but two hot variables that happen to share the same Set Index will repeatedly evict each other (**Conflict Thrashing**). In a **Fully Associative Cache ($N = L, S = 1$)**, any block can live in any slot (no Set Index bits), eliminating conflict misses entirely, but requiring $L$ parallel tag comparators (too expensive for large caches). Modern L1/L2/L3 caches strike the golden balance with **$N$-Way Set Associative Caches** (typically **8-Way** or **12-Way** for L1/L2): $S$ sets of $N$ ways each, paired with **LRU (Least Recently Used)** or **Pseudo-LRU** replacement and a **Write-Back + Dirty Bit ($D=1$)** policy so repeated stores update L1 SRAM at 1-cycle speed and only write back to L2/DRAM when the dirty line is eventually evicted.',
      ],
      keyFormulas: [
        {
          label: 'Exact Address Bit Decomposition ([Tag | Set Index | Block Offset])',
          latex:
            'b = \\log_2(B), \\quad S = \\frac{C}{B \\cdot N}, \\quad s = \\log_2(S), \\quad t = W - s - b',
          explanation:
            'For a 32-bit address (W=32), 32 KB cache (C=2^15), 64B blocks (B=2^6 -> b=6), 8-way associative (N=2^3): S = 2^15 / 2^9 = 64 = 2^6 sets -> s=6 bits, and Tag t = 32 - 6 - 6 = 20 bits.',
        },
        {
          label: 'Total SRAM Storage Overhead (Data + Directory Metadata Bits)',
          latex:
            '\\text{Total Bits} = \\left(\\frac{C}{B}\\right) \\times \\Big(8B + t + \\underbrace{1}_{\\text{Valid}} + \\underbrace{1}_{\\text{Dirty}} + \\text{LRU bits}\\Big)',
          explanation:
            'Every cache line stores its 8B data bits plus Tag bits, 1 Valid bit, and (in Write-Back caches) 1 Dirty bit.',
        },
      ],
      realWorldCallout: {
        domain: 'Hardware Power-of-2 Stride Trap',
        headline: 'Why Padding Matrices by 16 Floats Prevents Set-0 Conflict Thrashing',
        body: 'In a 32 KB, 8-way L1 cache with 64-byte lines (64 sets), any two memory addresses separated by a multiple of 64 × 64 = 4096 bytes have the exact same 6 Set Index bits! When processing a 1024×1024 float matrix (row stride = 4096 bytes), element M[0][j], M[1][j], M[2][j], ... all collide in the exact same cache set. High-performance numerical libraries pad matrix row strides by +64 bytes (16 floats) to stagger Set Indices across all 64 sets.',
      },
    },
    {
      id: 'ch29-sec3',
      title: '3. The 3Cs of Cache Misses & Writing Cache-Friendly Matrix/VFX Code',
      summary:
        'Mark Hill’s 3Cs taxonomy (Compulsory, Capacity, Conflict) and how Row-Major loop ordering (ikj), Cache-Blocked Tiling, SoA layouts, and False-Sharing avoidance unlock 10× speedups.',
      paragraphs: [
        'Computer architect Mark Hill classified all cache misses into three root causes known as **The 3Cs**: (1) **Compulsory (Cold) Misses** occur the very first time a memory block is ever referenced—they can only be reduced by larger block sizes $B$ or hardware prefetching; (2) **Capacity Misses** occur because the program’s active working set exceeds the total cache capacity $C$, so blocks are evicted even if the cache were fully associative—cured by shrinking the active working set via **Cache Blocking (Tiling)**; and (3) **Conflict Misses** occur in Direct-Mapped or Set-Associative caches when multiple active blocks map to the same set and evict each other even though other sets in the cache have free space—cured by higher associativity $N$ or changing memory strides.',
        'In C, C++, Rust, and Python (NumPy), 2D arrays are stored in **Row-Major Order**: element `M[i][j]` of an $N\\times N$ matrix lives at flat address $\\text{base} + (i\\cdot N + j)\\cdot \\text{sizeof}(T)$. Stepping `j++` with `i` fixed moves by **Stride 1** ($+4\\text{ bytes}$), which achieves $15/16 = 93.75\\%$ spatial cache hits on 64-byte lines and triggers the CPU’s **Hardware Stream Prefetcher** to pre-load subsequent cache lines before your loop even asks for them! Conversely, stepping `i++` with `j` fixed (Column-Major traversal) jumps by **Stride $N$** ($+4N\\text{ bytes}$), causing a cache miss on every single read and wasting $60$ out of $64$ bytes per fetched line. In naive matrix multiplication `C[i][j] += A[i][k] * B[k][j]`, the `i-j-k` loop order walks `B[k][j]` down column `j` with stride $N$. Simply swapping the two inner loop headers to **`i-k-j` order** keeps `A[i][k]` in a scalar register while walking both `C[i][j]` and `B[k][j]` across row `j` with unit stride ($+1$)—delivering a **$5\\times\\text{ to }10\\times$ speedup** with zero extra math!',
        'For large matrices where three $N\\times N$ arrays exceed L1 capacity ($32\\text{ KB}$), **Cache Blocking (Tiling)** partitions the loops into $B_{\\text{tile}}\\times B_{\\text{tile}}$ sub-blocks (e.g., $B_{\\text{tile}} = 32$) so three tiles ($3 \\times 32^2 \\times 4\\text{ B} = 12\\text{ KB} < 32\\text{ KB}$) stay 100% resident inside L1 SRAM. Similarly, in particle systems and 3D engines, replacing an **Array of Structs (AoS)** containing cold unused fields with a **Structure of Arrays (SoA)** ensures every 64-byte cache line packs 16 hot coordinates with zero wasted bandwidth. Finally, in multi-threaded C++ code, when Thread 0 writes `counters[0]` and Thread 1 writes `counters[1]` inside the same 64-byte cache line, the hardware **MESI Cache Coherence Protocol** continually invalidates and bounces that cache line back and forth across cores (**False Sharing**)—fixed instantly with `alignas(64)` padding.',
      ],
      keyFormulas: [
        {
          label: 'Row-Major Address & Optimal L1 Tile Budget Inequality',
          latex:
            '\\text{Addr}(M[i][j]) = \\text{base} + (i\\cdot N + j)\\cdot 4, \\qquad 3 \\times B_{\\text{tile}}^2 \\times \\text{sizeof}(T) \\le C_{L1}',
          explanation:
            'To keep one B_tile × B_tile tile each of A, B, and C simultaneously inside L1 cache of capacity C_L1, choose B_tile such that 3 * B_tile^2 * sizeof(T) fits comfortably inside C_L1.',
        },
        {
          label: 'Cache Miss Reduction from B_tile × B_tile Tiling on N×N GEMM',
          latex:
            '\\text{DRAM Traffic}_{\\text{tiled}} \\approx \\frac{\\text{DRAM Traffic}_{\\text{naive}}}{B_{\\text{tile}}}',
          explanation:
            'Each loaded tile of A and B is reused B_tile times inside L1 SRAM before eviction, slashing DRAM cache misses by a factor of B_tile (e.g., 32× fewer misses!).',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects & DaVinci Resolve 4K/8K Tile Rendering',
        headline: 'Why Compositors Render 4K Video in 32×32 or 64×64 Rectangular Tiles',
        body: 'A single 4K 32-bit float RGBA video frame occupies 3840 × 2160 × 16 bytes ≈ 132.7 MB—more than 4,000× larger than a 32 KB L1 cache! If After Effects or DaVinci Resolve ran a multi-pass Gaussian blur or color node across the entire full-width frame pass-by-pass, every pass would evict the entire frame to slow DRAM. Instead, production video engines slice the frame into cache-sized rectangular Tiles (e.g., 64×64 pixels = 64 KB), running the entire chain of effects on one hot tile resident in L1/L2 cache before moving to the next tile.',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch29-ex1',
      title: 'Example 1: 32-Bit Address Decomposition & Directory Overhead for an 8-Way L1 Cache',
      sourceStyle: 'Patterson & Hennessy Ch. 5 / UC Berkeley CS61C',
      problemStatement:
        'A 32-bit processor has a $32\\text{ KB}$ ($2^{15}\\text{ B}$) L1 data cache with $64\\text{-byte}$ cache lines ($B = 64$), organized as an **8-way set-associative** cache ($N = 8$) using a Write-Back policy ($1\\text{ Valid bit} + 1\\text{ Dirty bit}$ per line). (a) Calculate the exact number of Offset bits ($b$), Set Index bits ($s$), and Tag bits ($t$). (b) Decompose the memory address $\\texttt{0x00408A5C}$ into its hex/decimal Tag, Set Index, and Byte Offset. (c) Compute the total SRAM bits (data + metadata) required by this cache.',
      givenData: [
        'Address width W = 32 bits',
        'Cache data capacity C = 32 KB = 32,768 B = 2¹⁵ B',
        'Block size B = 64 B = 2⁶ B',
        'Associativity N = 8 ways = 2³ ways',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Block Offset (b), Number of Sets (S), Set Index (s), and Tag (t)',
          explanation:
            'Use power-of-two logarithms to find the bit widths of each field.',
          latex:
            'b = \\log_2(64) = 6\\text{ bits}, \\quad S = \\frac{C}{B\\cdot N} = \\frac{2^{15}}{2^6 \\cdot 2^3} = 2^6 = 64\\text{ sets} \\implies s = \\log_2(64) = 6\\text{ bits}, \\quad t = 32 - 6 - 6 = 20\\text{ bits}',
        },
        {
          stepTitle: 'Step 2: Slice Address 0x00408A5C into [20-bit Tag | 6-bit Set Index | 6-bit Offset]',
          explanation:
            'Expand the lowest 12 bits (`0xA5C` = `1010 0101 1100` in binary) to extract the 6-bit Offset and 6-bit Set Index, while the upper 20 bits (`0x00408`) form the Tag.',
          latex:
            '\\texttt{0xA5C} = \\underbrace{\\texttt{101001}_2}_{\\text{Set Index } = 41} \\,\\Big|\\, \\underbrace{\\texttt{011100}_2}_{\\text{Offset } = 28}, \\qquad \\text{Tag} = \\texttt{0x00408}',
        },
        {
          stepTitle: 'Step 3: Compute Total SRAM Bits (Data + Tag + Valid + Dirty)',
          explanation:
            'The cache has $L = C / B = 32,768 / 64 = 512$ lines. Each line holds $64 \\times 8 = 512$ data bits plus $20$ Tag bits, $1$ Valid bit, and $1$ Dirty bit ($534$ bits/line).',
          latex:
            '\\text{Total SRAM} = 512 \\times (512 + 20 + 1 + 1) = 512 \\times 534 = 273,408\\text{ bits} = 34.176\\text{ KB}',
        },
      ],
      finalAnswer:
        '(a) Offset = 6 bits, Set Index = 6 bits, Tag = 20 bits; (b) Address 0x00408A5C -> Tag = 0x00408, Set Index = 41, Byte Offset = 28; (c) 273,408 total SRAM bits (34.176 KB).',
      takeaway:
        'Notice that because Offset (6 bits) + Set Index (6 bits) = 12 bits (exactly 3 hex digits!), the upper 5 hex digits of any 32-bit address immediately give you the 20-bit Tag!',
    },
    {
      id: 'ch29-ex2',
      title: 'Example 2: Direct-Mapped Conflict Thrashing vs. 2-Way Set Associative LRU Trace (3Cs)',
      sourceStyle: 'CMU 15-213 (CS:APP Ch. 6) Cache Trace Analysis',
      problemStatement:
        'Consider a tiny $64\\text{-byte}$ cache with $16\\text{-byte}$ blocks ($L = 4\\text{ lines total}$, $b = 4\\text{ offset bits}$). Trace the 6-access memory read sequence: $\\texttt{0x00},\\, \\texttt{0x40},\\, \\texttt{0x04},\\, \\texttt{0x44},\\, \\texttt{0x08},\\, \\texttt{0x48}$ under: (a) a **Direct-Mapped** organization ($S = 4\\text{ sets}, N = 1$), and (b) a **2-Way Set-Associative LRU** organization ($S = 2\\text{ sets}, N = 2$). Classify every miss using the 3Cs (Compulsory, Conflict, Capacity) and compare hit rates.',
      givenData: [
        'Total cache capacity C = 64 B, Block size B = 16 B (L = 4 blocks total)',
        'Block number = floor(Address / 16): 0x00..0x0F is Block 0; 0x40..0x4F is Block 4',
        'Access sequence touches Block 0, Block 4, Block 0, Block 4, Block 0, Block 4',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Trace (a) Direct-Mapped Cache (S = 4 sets, Set = Block mod 4)',
          explanation:
            'In Direct-Mapped ($S=4$), Block $0 \\bmod 4 = \\text{Set } 0$ AND Block $4 \\bmod 4 = \\text{Set } 0$! Both blocks fight over the single slot in Set 0 while Sets 1, 2, and 3 sit completely empty.',
          latex:
            '\\begin{aligned} &1.\\; \\texttt{0x00} (\\text{Blk } 0 \\to \\text{Set } 0): \\text{MISS (Compulsory)} \\\\ &2.\\; \\texttt{0x40} (\\text{Blk } 4 \\to \\text{Set } 0): \\text{MISS (Compulsory, evicts Blk 0)} \\\\ &3.\\; \\texttt{0x04} (\\text{Blk } 0 \\to \\text{Set } 0): \\text{MISS (Conflict, evicts Blk 4)} \\\\ &4.\\; \\texttt{0x44} (\\text{Blk } 4 \\to \\text{Set } 0): \\text{MISS (Conflict, evicts Blk 0)} \\\\ &5.\\; \\texttt{0x08},\\; 6.\\; \\texttt{0x48}: \\text{MISS (Conflict)},\\; \\text{MISS (Conflict)} \\implies \\text{Hit Rate} = 0/6 = 0\\% \\end{aligned}',
        },
        {
          stepTitle: 'Step 2: Trace (b) 2-Way Set-Associative LRU Cache (S = 2 sets, N = 2 ways/set)',
          explanation:
            'In 2-Way ($S=2$), Block $0 \\bmod 2 = \\text{Set } 0$ and Block $4 \\bmod 2 = \\text{Set } 0$, and Set 0 has **2 parallel ways** (Way 0 and Way 1)! Both Block 0 and Block 4 coexist peacefully inside Set 0.',
          latex:
            '\\begin{aligned} &1.\\; \\texttt{0x00} (\\text{Blk } 0 \\to \\text{Set } 0, \\text{Way } 0): \\text{MISS (Compulsory)} \\\\ &2.\\; \\texttt{0x40} (\\text{Blk } 4 \\to \\text{Set } 0, \\text{Way } 1): \\text{MISS (Compulsory)} \\\\ &3.\\; \\texttt{0x04},\\; 4.\\; \\texttt{0x44},\\; 5.\\; \\texttt{0x08},\\; 6.\\; \\texttt{0x48}: \\text{HIT, HIT, HIT, HIT!} \\implies \\text{Hit Rate} = 4/6 = 66.7\\% \\end{aligned}',
        },
      ],
      finalAnswer:
        'Direct-Mapped suffers 0% Hit Rate (2 Compulsory + 4 Conflict misses) due to Set 0 thrashing; 2-Way Set-Associative achieves 66.7% Hit Rate (2 Compulsory misses + 4 spatial Hits, 0 Conflict misses).',
      takeaway:
        'You can verify this exact phenomenon live in Tab 1 of the Cache Matrix Lab above by clicking Preset 2 and toggling between 1-Way (Direct) and 2-Way!',
    },
    {
      id: 'ch29-ex3',
      title: 'Example 3: Multi-Level AMAT & Effective CPU CPI Calculation',
      sourceStyle: 'Patterson & Hennessy Computer Architecture Quantitative Approach',
      problemStatement:
        'A pipelined RISC-V processor has an ideal base $\\text{CPI}_{\\text{base}} = 1.20$ cycles/instruction when all memory accesses hit in L1. $35\\%$ of all instructions are data loads or stores ($f_{\\text{mem}} = 0.35$). The L1 cache has a hit time of $1\\text{ cycle}$ (included in $\\text{CPI}_{\\text{base}}$) and a local miss rate $\\text{MR}_{L1} = 4\\%$. The L2 cache has a hit penalty of $12\\text{ cycles}$ and a local miss rate $\\text{MR}_{L2} = 15\\%$. Main DRAM has a miss penalty of $200\\text{ cycles}$. (a) Compute the overall Data $\\text{AMAT}$. (b) Compute the actual effective $\\text{CPI}_{\\text{eff}}$ and the fraction of CPU time spent stalled on memory misses.',
      givenData: [
        'Base CPI_base = 1.20 cycles, Data memory access frequency f_mem = 0.35',
        'L1: t_hit,L1 = 1 cyc, MR_L1 = 0.04',
        'L2: t_hit,L2 = 12 cyc, MR_L2 = 0.15; DRAM penalty t_DRAM = 200 cyc',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute Multi-Level AMAT',
          explanation:
            'Apply the recursive AMAT formula from L1 through L2 to DRAM.',
          latex:
            '\\text{AMAT} = t_{\\text{hit},L1} + \\text{MR}_{L1}\\cdot\\big(t_{\\text{hit},L2} + \\text{MR}_{L2}\\cdot t_{\\text{DRAM}}\\big) = 1 + 0.04\\cdot\\big(12 + 0.15 \\times 200\\big) = 1 + 0.04\\cdot(42) = 2.68\\text{ cycles}',
        },
        {
          stepTitle: 'Step 2: Compute Average Stall Cycles per Instruction & Effective CPI',
          explanation:
            'Each memory access incurs $2.68 - 1.00 = 1.68$ extra stall cycles beyond the 1-cycle L1 hit already counted in $\\text{CPI}_{\\text{base}}$. Multiply by $f_{\\text{mem}} = 0.35$.',
          latex:
            '\\text{CPI}_{\\text{eff}} = \\text{CPI}_{\\text{base}} + f_{\\text{mem}}\\cdot(\\text{AMAT} - 1) = 1.20 + 0.35 \\times 1.68 = 1.20 + 0.588 = 1.788\\text{ cycles/instr}',
        },
        {
          stepTitle: 'Step 3: Fraction of Execution Time Spent Stalled on Cache Misses',
          explanation:
            'Divide memory stall cycles ($0.588$) by total effective $\\text{CPI}$ ($1.788$).',
          latex:
            '\\text{Memory Stall Share} = \\frac{0.588}{1.788} \\approx 32.89\\%',
        },
      ],
      finalAnswer:
        '(a) AMAT = 2.68 cycles/access; (b) Effective CPI = 1.788 cycles/instruction (32.9% of total CPU time is spent waiting on L1/L2 cache misses).',
      takeaway:
        'Without the L2 cache, AMAT would be 1 + 0.04 × 200 = 9.00 cycles and effective CPI would balloon to 4.00—proving why L2/L3 caches are vital shock absorbers.',
    },
    {
      id: 'ch29-ex4',
      title: 'Example 4: Row-Major vs. Column-Major Matrix Miss Count & Optimal L1 Tile Size B',
      sourceStyle: 'MIT 6.172 Performance Engineering of Software Systems',
      problemStatement:
        'You are processing a $1024 \\times 1024$ matrix of 32-bit `float`s ($4\\text{ bytes}$ each) on a CPU with a $32\\text{ KB}$ L1 data cache and $64\\text{-byte}$ cache lines ($16$ `float`s per line). (a) Calculate the total number of L1 cache misses when summing all $1,048,576$ elements in **Row-Major order** (`i` outer, `j` inner) vs. **Column-Major order** (`j` outer, `i` inner). (b) For $C = A \\times B$ matrix multiplication, find the largest power-of-two tile dimension $B_{\\text{tile}} \\times B_{\\text{tile}}$ such that three tiles ($A_{\\text{tile}}, B_{\\text{tile}}, C_{\\text{tile}}$) fit simultaneously inside the $32\\text{ KB}$ L1 cache.',
      givenData: [
        'Matrix dimensions: 1024 × 1024 floats = 1,048,576 floats (4 MB total)',
        'Cache line size B = 64 bytes = 16 floats/line',
        'L1 capacity C_L1 = 32 KB = 32,768 bytes = 512 cache lines',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Row-Major Traversal Miss Count (Stride 1)',
          explanation:
            'In Row-Major order (`j` inner), each cold miss loads $16$ consecutive floats (`M[i][j..j+15]`). The next $15$ reads are guaranteed spatial L1 hits.',
          latex:
            '\\text{Misses}_{\\text{row-major}} = \\frac{1024 \\times 1024}{16} = 65,536\\text{ misses} \\quad (\\text{Miss Rate} = 6.25\\%)',
        },
        {
          stepTitle: 'Step 2: Column-Major Traversal Miss Count (Stride 1024 floats = 4096 B)',
          explanation:
            'In Column-Major order (`i` inner), stepping `i++` jumps by $4096\\text{ bytes}$. Because a column has $1024$ rows and the L1 cache holds at most $512$ lines, every single line is evicted long before `j` advances to the next column.',
          latex:
            '\\text{Misses}_{\\text{col-major}} = 1024 \\times 1024 = 1,048,576\\text{ misses} \\quad (\\text{Miss Rate} = 100\\%,\\; 16\\times\\text{ more misses!})',
        },
        {
          stepTitle: 'Step 3: Solve Optimal L1 Tile Dimension B_tile for Matrix Multiplication',
          explanation:
            'Require $3 \\times B_{\\text{tile}}^2 \\times 4\\text{ bytes} \\le 32,768\\text{ bytes}$.',
          latex:
            '12\\,B_{\\text{tile}}^2 \\le 32,768 \\implies B_{\\text{tile}}^2 \\le 2730.67 \\implies B_{\\text{tile}} \\le 52.25 \\implies B_{\\text{tile}} = 32\\text{ (occupying } 3 \\times 32^2 \\times 4 = 12\\text{ KB of L1)}',
        },
      ],
      finalAnswer:
        '(a) Row-Major = 65,536 misses (93.75% hits) vs. Column-Major = 1,048,576 misses (0% hits, 16× more DRAM traffic); (b) Optimal power-of-two tile size B_tile = 32 (12 KB working set inside 32 KB L1).',
      takeaway:
        'A 32×32 tile size keeps 20 KB of L1 headroom free for stack variables and other sets, avoiding conflict evictions while slashing DRAM traffic by 32×.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Row-Major ikj & 32×32 Cache-Tiled Matrix Multiply',
      filename: 'cache_locality_matrix_tiling.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 cache_locality_matrix_tiling.cpp -o cache_bench',
      code: `#include <iostream>
#include <vector>
#include <chrono>
#include <iomanip>

// 1. Naive i-j-k Matrix Multiply (Innermost loop k strides down column B[k][j] by +N!)
void matmul_ijk_naive(const std::vector<float>& A, const std::vector<float>& B,
                      std::vector<float>& C, int N) {
    for (int i = 0; i < N; ++i) {
        for (int j = 0; j < N; ++j) {
            float sum = 0.0f;
            for (int k = 0; k < N; ++k) {
                sum += A[i * N + k] * B[k * N + j]; // B[k * N + j] jumps +4N bytes every step!
            }
            C[i * N + j] = sum;
        }
    }
}

// 2. Cache-Friendly i-k-j Loop Interchange (Innermost loop j walks B[k][j] & C[i][j] at Stride +1!)
void matmul_ikj_rowmajor(const std::vector<float>& A, const std::vector<float>& B,
                         std::vector<float>& C, int N) {
    std::fill(C.begin(), C.end(), 0.0f);
    for (int i = 0; i < N; ++i) {
        for (int k = 0; k < N; ++k) {
            const float rA = A[i * N + k]; // Hoisted into CPU register (Temporal Locality!)
            for (int j = 0; j < N; ++j) {
                C[i * N + j] += rA * B[k * N + j]; // Unit-stride +1 spatial cache hits!
            }
        }
    }
}

// 3. L1 Cache-Blocked (Tiled) 32x32 Matrix Multiply (Cures Capacity Misses on large N!)
void matmul_tiled_32x32(const std::vector<float>& A, const std::vector<float>& B,
                        std::vector<float>& C, int N, int TILE = 32) {
    std::fill(C.begin(), C.end(), 0.0f);
    for (int bi = 0; bi < N; bi += TILE) {
        for (int bk = 0; bk < N; bk += TILE) {
            for (int bj = 0; bj < N; bj += TILE) {
                // Multiply 32x32 sub-blocks that stay 100% resident inside 32 KB L1 SRAM
                for (int i = bi; i < std::min(bi + TILE, N); ++i) {
                    for (int k = bk; k < std::min(bk + TILE, N); ++k) {
                        const float rA = A[i * N + k];
                        for (int j = bj; j < std::min(bj + TILE, N); ++j) {
                            C[i * N + j] += rA * B[k * N + j];
                        }
                    }
                }
            }
        }
    }
}

// 4. False-Sharing Fix: Align per-thread counters to 64-byte Cache Line boundaries
struct alignas(64) PaddedThreadCounter {
    long long count = 0;
};

int main() {
    const int N = 256;
    std::vector<float> A(N * N, 1.5f), B(N * N, 2.0f), C(N * N, 0.0f);

    auto bench = [&](const char* label, auto fn) {
        auto t0 = std::chrono::high_resolution_clock::now();
        fn();
        auto t1 = std::chrono::high_resolution_clock::now();
        double ms = std::chrono::duration<double, std::milli>(t1 - t0).count();
        std::cout << std::left << std::setw(30) << label << ": "
                  << std::fixed << std::setprecision(2) << ms << " ms  (C[0]=" << C[0] << ")\\n";
    };

    bench("1. Naive i-j-k (Stride-N B)", [&]() { matmul_ijk_naive(A, B, C, N); });
    bench("2. Row-Major i-k-j (Stride-1)", [&]() { matmul_ikj_rowmajor(A, B, C, N); });
    bench("3. Tiled 32x32 + i-k-j (L1)", [&]() { matmul_tiled_32x32(A, B, C, N, 32); });
    return 0;
}`,
      annotations: [
        {
          lines: '11-13',
          title: 'The Stride-N Cache Killer in Naive i-j-k',
          explanation:
            'In `B[k * N + j]`, incrementing `k` jumps by `N` floats (1024 bytes for N=256) on every iteration, triggering continuous cache misses and wasting 15 out of 16 floats in every fetched 64-byte line.',
        },
        {
          lines: '24-27',
          title: 'Loop Interchange to i-k-j (Temporal + Spatial Locality)',
          explanation:
            '`A[i * N + k]` is invariant with respect to `j` and lives in a fast CPU register `rA`, while `C[i * N + j]` and `B[k * N + j]` both step `j++` at unit stride (+4 bytes), hitting 93.75% of the time in L1 and enabling compiler auto-vectorization.',
        },
        {
          lines: '34-48',
          title: '32×32 Cache Blocking (Tiling)',
          explanation:
            'By clamping `i`, `k`, and `j` into 32×32 tiles (12 KB total working set), all three sub-matrices remain inside the 32 KB L1 cache for all 32,768 inner FMA operations before moving to the next tile.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'RISC-V & x86-64 Unit-Stride (+4B) vs. Set-Thrashing (+4096B) Loops',
      filename: 'stride1_vs_stride4096_cache.s',
      compilerNotes: 'RISC-V RV64GC & x86-64 Assembly: Unit-Stride (+4B) vs. Set-Thrashing Stride (+4096B)',
      code: `# ============================================================================
# PART A: Cache-Friendly Row-Major Inner Loop (i-k-j, Unit Stride +4 Bytes)
# Register map (RISC-V): a0 = &C[i][0], a1 = &B[k][0], a2 = N, fa0 = A[i][k]
# ============================================================================
ikj_unit_stride_loop:
    flw     ft0, 0(a1)          # Load B[k][j]   -> 1 miss loads 16 floats (64B line)!
    flw     ft1, 0(a0)          # Load C[i][j]   -> Next 15 iterations hit in L1 (4 cyc)!
    fmadd.s ft1, fa0, ft0, ft1  # ft1 = A[i][k] * B[k][j] + C[i][j]
    fsw     ft1, 0(a0)          # Store C[i][j]  -> Write-Back Dirty hit in L1 SRAM
    addi    a1, a1, 4           # Advance B ptr by +4 bytes (Unit Stride +1 float)
    addi    a0, a0, 4           # Advance C ptr by +4 bytes (Hardware Prefetcher locked!)
    addi    a2, a2, -1
    bnez    a2, ikj_unit_stride_loop

# ============================================================================
# PART B: Cache-Hostile Column-Major Inner Loop (i-j-k, Stride +4096 Bytes)
# Register map (x86-64): rdi = &A[i][0], rsi = &B[0][j], rdx = k_count
# ============================================================================
ijk_column_thrash_loop:
    vmovss  xmm1, dword ptr [rdi]       # A[i][k] (+4B stride: spatial hit)
    vmulss  xmm1, xmm1, dword ptr [rsi] # B[k][j] (+4096B stride: L1 Set-Index collision!)
    vaddss  xmm0, xmm0, xmm1            # Accumulate into sum register xmm0
    add     rdi, 4                      # A advances by +4 bytes
    add     rsi, 4096                   # B jumps by +4096 bytes -> maps to SAME L1 Set!
    dec     rdx
    jnz     ijk_column_thrash_loop`,
      annotations: [
        {
          lines: '5-11',
          title: 'Unit-Stride (+4B) Hardware Prefetcher Synergy',
          explanation:
            'Because `a1` and `a0` increment by `+4` bytes every cycle, only 1 in 16 loads misses L1, and the CPU stream prefetcher automatically fetches `line + 1` from L2 before `a1` reaches the 64-byte boundary.',
        },
        {
          lines: '20-24',
          title: 'The +4096B Power-of-Two Stride Disaster',
          explanation:
            'Adding `4096` (`0x1000`) to `rsi` leaves the lower 12 bits (`[Set Index | Offset]`) completely unchanged! Every iteration hammers the exact same L1 set, causing 8-way conflict evictions and 40–200 cycle stalls.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python Configurable N-Way LRU Cache & 3Cs Miss Simulator',
      filename: 'nway_lru_cache_3cs_simulator.py',
      compilerNotes: 'Run with: python3 nway_lru_cache_3cs_simulator.py',
      code: `import math
from dataclasses import dataclass
from typing import List, Tuple

@dataclass
class CacheSimulator:
    capacity_bytes: int = 128
    block_size: int = 32
    ways: int = 2
    l1_hit_cycles: int = 1
    miss_penalty_cycles: int = 50

    def __post_init__(self) -> None:
        self.total_blocks = self.capacity_bytes // self.block_size
        self.num_sets = self.total_blocks // self.ways
        self.offset_bits = int(math.log2(self.block_size))
        self.index_bits = int(math.log2(self.num_sets)) if self.num_sets > 1 else 0
        # Each set holds a list of (tag, dirty) in LRU order (index 0 = LRU, index -1 = MRU)
        self.sets: List[List[Tuple[int, bool]]] = [[] for _ in range(self.num_sets)]
        self.seen_blocks = set()
        self.full_assoc_lru: List[int] = []
        self.hits = 0
        self.compulsory = 0
        self.conflict = 0
        self.capacity = 0

    def access(self, address: int, is_write: bool = False) -> str:
        block_num = address // self.block_size
        set_idx = block_num % self.num_sets if self.num_sets > 1 else 0
        tag = block_num // self.num_sets

        # Update shadow fully-associative LRU for exact 3Cs classification
        was_seen = block_num in self.seen_blocks
        in_full_assoc = block_num in self.full_assoc_lru
        if in_full_assoc:
            self.full_assoc_lru.remove(block_num)
        elif len(self.full_assoc_lru) >= self.total_blocks:
            self.full_assoc_lru.pop(0)
        self.full_assoc_lru.append(block_num)
        self.seen_blocks.add(block_num)

        target_set = self.sets[set_idx]
        for i, (t, dirty) in enumerate(target_set):
            if t == tag:
                self.hits += 1
                target_set.pop(i)
                target_set.append((tag, dirty or is_write))
                return "HIT"

        # Cache Miss: classify into Compulsory, Conflict, or Capacity
        if not was_seen:
            self.compulsory += 1
            reason = "MISS (Compulsory)"
        elif in_full_assoc:
            self.conflict += 1
            reason = "MISS (Conflict)"
        else:
            self.capacity += 1
            reason = "MISS (Capacity)"

        if len(target_set) >= self.ways:
            target_set.pop(0)  # Evict Least Recently Used way
        target_set.append((tag, is_write))
        return reason

    def summary(self) -> str:
        total = self.hits + self.compulsory + self.conflict + self.capacity
        hit_rate = (self.hits / total) * 100.0 if total else 0.0
        miss_rate = 1.0 - (self.hits / total) if total else 0.0
        amat = self.l1_hit_cycles + miss_rate * self.miss_penalty_cycles
        return (f"Hit Rate: {hit_rate:.1f}% | 3Cs[Cold={self.compulsory}, "
                f"Conflict={self.conflict}, Cap={self.capacity}] | AMAT: {amat:.2f} cyc")

if __name__ == "__main__":
    # Compare Direct-Mapped (1-Way) vs 2-Way Set Associative on a Set-0 Conflict Trace
    trace = [0x0000, 0x0080, 0x0004, 0x0084, 0x0008, 0x0088, 0x000C, 0x008C]
    for ways in (1, 2):
        sim = CacheSimulator(capacity_bytes=128, block_size=32, ways=ways)
        for addr in trace:
            sim.access(addr)
        print(f"{ways}-Way Cache -> {sim.summary()}")`,
      annotations: [
        {
          lines: '29-37',
          title: 'Exact 3Cs Shadow Fully-Associative Classifier',
          explanation:
            'By maintaining a shadow fully-associative LRU list of length `total_blocks`, any non-cold miss that WOULD have hit in a fully-associative cache of the same capacity is proven to be a **Conflict Miss**, whereas a miss that also overflows the fully-associative cache is a **Capacity Miss**.',
        },
        {
          lines: '67-73',
          title: 'Direct-Mapped vs. 2-Way Conflict Cure Verification',
          explanation:
            'Running the script prints 0.0% Hit Rate (6 Conflict misses) for `ways=1` and 75.0% Hit Rate (0 Conflict misses, AMAT drops from 51.0 to 13.5 cycles) for `ways=2`.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch29-q1',
      number: 1,
      title: 'Address Bit-Slicing for a 256 KB 4-Way Set-Associative L2 Cache',
      category: 'Cache Address Decomposition ([Tag | Index | Offset])',
      prompt:
        'A 32-bit processor features a $256\\text{ KB}$ ($2^{18}\\text{ B}$) L2 cache with $64\\text{-byte}$ blocks ($B = 64$), organized as a **4-way set-associative** cache ($N = 4$). Enter the exact bit counts in the format `TagBits,IndexBits,OffsetBits` (e.g., `20,6,6`).',
      placeholder: 'e.g., 16,10,6',
      expectedKeywords: ['16', '10', '6'],
      acceptedAnswers: ['16,10,6', '16, 10, 6', 't=16,s=10,b=6'],
      hint1: {
        title: 'Find Offset Bits b and Set Count S First',
        nudge:
          'First compute Offset bits $b = \\log_2(64)$ and total sets $S = C / (B \\cdot N) = 2^{18} / (2^6 \\cdot 2^2)$.',
        labActionLabel: 'Test [Tag | Index | Offset] Splitter in Tab 1',
      },
      hint2: {
        title: 'Bit-Split Formula Skeleton',
        skeleton: 'Since S = 2^10 = 1024 sets, Index bits s = 10, and Tag bits t = 32 - s - b.',
        latex:
          'b = \\log_2(64) = 6, \\quad s = \\log_2\\left(\\frac{2^{18}}{2^6 \\cdot 2^2}\\right) = 10, \\quad t = 32 - 10 - 6 = 16',
      },
      fullSolution: {
        explanation:
          'With $B = 64 = 2^6$, we need $b = 6$ Offset bits. Total sets $S = 2^{18} / (2^6 \\cdot 2^2) = 2^{10} = 1024$ sets, requiring $s = 10$ Set Index bits. The remaining $t = 32 - 10 - 6 = 16$ bits form the Tag.',
        latex: '(t, s, b) = (16,\\, 10,\\, 6)',
        finalValue: '16,10,6',
      },
    },
    {
      id: 'ch29-q2',
      number: 2,
      title: 'Diagnosing Direct-Mapped Power-of-2 Stride Misses Under the 3Cs',
      category: 'The 3Cs of Cache Misses',
      prompt:
        'A $16\\text{ KB}$ Direct-Mapped cache has $64\\text{-byte}$ blocks ($256\\text{ sets}$). A loop alternates reading `A[i]` (at $\\texttt{0x10000000}$) and `B[i]` (at $\\texttt{0x10004000}$, exactly $+16\\text{ KB}$ higher) for $i = 0..15$. After the first 2 cold misses, what type of cache miss (from the 3Cs: `Compulsory`, `Conflict`, or `Capacity`) occurs on the remaining 30 accesses, and does switching to a `2-Way` cache fix it?',
      placeholder: 'e.g., Conflict, yes (2-Way fixes it)',
      expectedKeywords: ['conflict'],
      acceptedAnswers: [
        'conflict',
        'conflict misses',
        'conflict, yes',
        'conflict miss',
      ],
      hint1: {
        title: 'Check Which Set Index Both Arrays Map To',
        nudge:
          'Because $\\texttt{0x10004000} - \\texttt{0x10000000} = 16,384\\text{ B} = 256\\text{ sets} \\times 64\\text{ B}$, both `A[0..15]` and `B[0..15]` map to Set 0 while Sets 1..255 sit empty!',
        labActionLabel: 'Run Preset 2 (Conflict Thrashing) in Tab 1',
      },
      hint2: {
        title: '3Cs Classification Rule',
        skeleton:
          'When two active blocks collide in the same set even though the total cache has plenty of empty sets, the misses are Conflict misses.',
        latex:
          '\\text{Set}(\\texttt{0x10000000}) = \\text{Set}(\\texttt{0x10004000}) = 0 \\implies \\text{Conflict Thrashing}',
      },
      fullSolution: {
        explanation:
          'Because the two arrays are separated by an exact multiple of $S \\times B = 16\\text{ KB}$, they collide in Set 0 and repeatedly evict each other. These are **Conflict Misses**, and switching to a **2-Way Set-Associative** cache gives Set 0 two parallel ways so both blocks stay resident (93.75% hit rate).',
        latex: '\\text{3Cs Type} = \\text{Conflict Miss (Cured by 2-Way Associativity)}',
        finalValue: 'Conflict (cured by 2-Way Set Associativity)',
      },
    },
    {
      id: 'ch29-q3',
      number: 3,
      title: 'Multi-Level AMAT Calculation (L1 + L2 + DRAM)',
      category: 'Average Memory Access Time (AMAT)',
      prompt:
        'A CPU has an L1 cache ($t_{\\text{hit},L1} = 4\\text{ cycles}$, local miss rate $\\text{MR}_{L1} = 5\\%$), an L2 cache ($t_{\\text{hit},L2} = 12\\text{ cycles}$, local miss rate $\\text{MR}_{L2} = 20\\%$), and main DRAM ($t_{\\text{DRAM}} = 200\\text{ cycles}$). Calculate the exact Average Memory Access Time ($\\text{AMAT}$) in cycles.',
      placeholder: 'e.g., 6.60',
      expectedKeywords: ['6.6', '6.60'],
      acceptedAnswers: ['6.6', '6.60', '6.6 cycles', '6.60 cycles'],
      hint1: {
        title: 'Work From the Inside Out (L2 Penalty First)',
        nudge:
          'First compute the average penalty of an L1 miss: $t_{\\text{hit},L2} + \\text{MR}_{L2} \\times t_{\\text{DRAM}} = 12 + 0.20 \\times 200$.',
      },
      hint2: {
        title: 'Two-Level AMAT Formula',
        skeleton: 'AMAT = 4 + 0.05 * (12 + 0.20 * 200).',
        latex: '\\text{AMAT} = 4 + 0.05\\cdot(12 + 40) = 4 + 2.60',
      },
      fullSolution: {
        explanation:
          'An L1 miss costs $12$ cycles to check L2 plus a $20\\%$ chance of incurring a $200$-cycle DRAM penalty ($12 + 40 = 52$ cycles). Multiplying by the $5\\%$ L1 miss rate adds $0.05 \\times 52 = 2.60$ cycles to the $4$-cycle L1 hit time.',
        latex: '\\text{AMAT} = 4 + 0.05\\cdot(12 + 0.20 \\times 200) = 6.60\\text{ cycles}',
        finalValue: '6.60 cycles',
      },
    },
    {
      id: 'ch29-q4',
      number: 4,
      title: 'Fastest Row-Major C++ Matrix Multiply Loop Order (ikj vs. ijk vs. jki)',
      category: 'Row-Major Spatial Locality & Loop Interchange',
      prompt:
        'In C++ Row-Major layout (`M[row * N + col]`), which of the three loop orders (`ikj`, `ijk`, or `jki`) for `C[i][j] += A[i][k] * B[k][j]` is the **fastest** (achieving unit-stride $+1$ spatial locality on all inner array accesses)?',
      placeholder: 'e.g., ikj',
      expectedKeywords: ['ikj', 'i-k-j'],
      acceptedAnswers: ['ikj', 'i-k-j', 'kij', 'k-i-j'],
      hint1: {
        title: 'Check the Innermost Loop Variable Against the Rightmost Bracket',
        nudge:
          'In Row-Major C++, stepping the rightmost index (`[col]`) moves by $+1$ float ($+4\\text{ bytes}$). Look at `C[i][j]` and `B[k][j]`: both have `j` as their rightmost index!',
        labActionLabel: 'Animate Row-Major vs. Column-Major in Tab 2',
      },
      hint2: {
        title: 'Inner-Loop Stride Table',
        skeleton:
          'When j is the innermost loop variable (ikj), A[i][k] is constant (register) while B[k][j] and C[i][j] both step at Stride 1.',
        latex:
          '\\text{Inner loop } j \\implies \\text{Stride}(A[i][k]) = 0,\\; \\text{Stride}(B[k][j]) = +1,\\; \\text{Stride}(C[i][j]) = +1',
      },
      fullSolution: {
        explanation:
          'In **`ikj`** order, the innermost loop increments `j`. `A[i][k]` is loop-invariant (Stride 0, held in a register), while both `B[k][j]` and `C[i][j]` step across row elements at **Stride 1** ($+4\\text{ bytes}$), achieving $93.75\\%$ spatial L1 hits on 64-byte cache lines.',
        latex: '\\text{Optimal Row-Major Loop Order} = \\texttt{i-k-j}',
        finalValue: 'ikj',
      },
    },
    {
      id: 'ch29-q5',
      number: 5,
      title: 'Choosing Optimal Power-of-Two Tile Size B for a 32 KB L1 Cache',
      category: 'Cache Blocking / Tiling',
      prompt:
        'You are writing a Cache-Blocked (Tiled) `float` ($4\\text{-byte}$) matrix multiplication $C = A \\times B$ for a CPU with a $32\\text{ KB}$ ($32,768\\text{-byte}$) L1 data cache. What is the largest **power-of-two** tile dimension $B$ (so each tile is $B \\times B$ floats) such that three tiles ($A_{\\text{tile}}, B_{\\text{tile}}, C_{\\text{tile}}$) fit simultaneously inside L1 cache?',
      placeholder: 'e.g., 32',
      expectedKeywords: ['32'],
      acceptedAnswers: ['32', '32x32', 'b=32'],
      hint1: {
        title: 'Set Up the 3-Tile Memory Budget Inequality',
        nudge:
          'Each $B \\times B$ tile of 4-byte `float`s occupies $4 B^2$ bytes, so three tiles occupy $3 \\times 4 B^2 = 12 B^2$ bytes.',
      },
      hint2: {
        title: 'Solve 12 B² <= 32,768 for Power-of-Two B',
        skeleton: 'Test B = 32 (12 * 1024 = 12,288 B) vs. B = 64 (12 * 4096 = 49,152 B).',
        latex: '12 B^2 \\le 32,768 \\implies B^2 \\le 2730.67 \\implies B = 32',
      },
      fullSolution: {
        explanation:
          'For $B = 32$, three $32\\times 32$ float tiles occupy $3 \\times 1024 \\times 4 = 12,288\\text{ bytes}$ ($12\\text{ KB} \\le 32\\text{ KB}$). The next power of two, $B = 64$, would require $48\\text{ KB} > 32\\text{ KB}$, causing capacity evictions.',
        latex: 'B_{\\text{tile}} = 32 \\quad (3 \\times 32^2 \\times 4\\text{ B} = 12\\text{ KB} \\le 32\\text{ KB})',
        finalValue: '32',
      },
    },
    {
      id: 'ch29-q6',
      number: 6,
      title: 'Diagnosing Multicore False Sharing on Adjacent Thread Counters',
      category: 'Multicore Cache Coherence & False Sharing',
      prompt:
        'Four threads running on 4 separate CPU cores simultaneously increment `int counters[4];` via `counters[thread_id]++` inside a tight loop. Even though no two threads touch the same `int`, performance collapses by $6\\times$. What is the exact hardware cache-coherence phenomenon causing this slowdown, and what C++ keyword aligns each counter to its own $64\\text{-byte}$ cache line?',
      placeholder: 'e.g., False sharing, alignas(64)',
      expectedKeywords: ['false sharing', 'alignas'],
      acceptedAnswers: [
        'false sharing, alignas(64)',
        'false sharing',
        'alignas(64)',
        'false sharing alignas(64)',
      ],
      hint1: {
        title: 'Compare sizeof(int[4]) Against a 64-Byte Cache Line',
        nudge:
          '`int counters[4]` is only $16\\text{ bytes}$, so all four counters live inside the **exact same 64-byte cache line**!',
      },
      hint2: {
        title: 'MESI Invalidation Ping-Pong & C++ Alignment Keyword',
        skeleton:
          'When Core 0 writes counters[0], MESI coherence invalidates the whole 64B line on Cores 1–3. Pad each struct with alignas(64).',
        latex: '\\texttt{struct alignas(64) PaddedCounter \\{ int value; \\};}',
      },
      fullSolution: {
        explanation:
          'Because cache coherence operates at **64-byte Cache Line granularity**, four adjacent 4-byte integers share one cache line. Concurrent writes cause **False Sharing** (continuous MESI cache-line invalidation traffic across cores), which is eliminated by accumulating in a local register or padding each element with `alignas(64)`.',
        latex: '\\text{Bug: False Sharing} \\quad \\longrightarrow \\quad \\text{Fix: } \\texttt{alignas(64)}',
        finalValue: 'False sharing, alignas(64)',
      },
    },
  ],
  miniProject: {
    title: 'Configurable N-Way LRU Cache Simulator & Tiled Matrix Benchmark CLI',
    tagline:
      'Quantify the 3Cs (Compulsory, Conflict, Capacity), AMAT, and 32×32 Matrix Tiling speedups in C++20 and Python.',
    overview:
      'Build a command-line cache hierarchy profiler that simulates arbitrary `(capacity, blockSize, associativity, writeBack)` configurations on memory traces generated by Naive `ijk`, Row-Major `ikj`, and Cache-Blocked Tiled matrix multiplications, classifying every miss into the 3Cs and reporting exact AMAT.',
    specifications: [
      'Implement bitwise address slicing `[Tag | Set Index | Block Offset]` for any power-of-two capacity $C$, block size $B$, and associativity $N$.',
      'Maintain a shadow Fully-Associative LRU queue alongside the $N$-Way set directory so every non-cold miss is deterministically classified as either a **Conflict Miss** or a **Capacity Miss**.',
      'Benchmark $16\\times 16$ float matrix multiplication traces across `ijk`, `ikj`, and $4\\times 4$ `tiled` schedules and print Hit Rate (%), 3Cs breakdown, and AMAT.',
    ],
    cppStarterCode: `#include <iostream>
#include <vector>
#include <cmath>
#include <algorithm>

struct CacheSim {
    int capacity, block_size, ways, total_blocks, num_sets;
    std::vector<std::vector<int>> sets;
    int hits = 0, misses = 0;

    CacheSim(int c, int b, int w) : capacity(c), block_size(b), ways(w) {
        total_blocks = c / b;
        num_sets = total_blocks / w;
        sets.resize(num_sets);
    }

    void access(int byte_addr) {
        int block = byte_addr / block_size;
        int set_idx = block % num_sets;
        int tag = block / num_sets;
        auto& way_list = sets[set_idx];
        auto it = std::find(way_list.begin(), way_list.end(), tag);
        if (it != way_list.end()) {
            hits++;
            way_list.erase(it);
            way_list.push_back(tag);
        } else {
            misses++;
            if ((int)way_list.size() >= ways) way_list.erase(way_list.begin());
            way_list.push_back(tag);
        }
    }
};

int main() {
    CacheSim sim(256, 16, 4);
    for (int i = 0; i < 64; ++i) sim.access(i * 4); // Row-major unit stride
    std::cout << "Hits: " << sim.hits << " | Misses: " << sim.misses << "\\n";
    return 0;
}`,
    pythonStarterCode: `import math
from typing import List

class ConfigurableCache:
    def __init__(self, capacity: int, block_size: int, ways: int):
        self.total_blocks = capacity // block_size
        self.block_size = block_size
        self.ways = ways
        self.num_sets = self.total_blocks // ways
        self.sets: List[List[int]] = [[] for _ in range(self.num_sets)]
        self.seen_blocks = set()
        self.full_lru: List[int] = []
        self.hits = 0
        self.cold = 0
        self.conflict = 0
        self.capacity_miss = 0

    def access(self, byte_addr: int) -> None:
        block = byte_addr // self.block_size
        set_idx = block % self.num_sets
        tag = block // self.num_sets

        was_seen = block in self.seen_blocks
        in_full = block in self.full_lru
        if in_full:
            self.full_lru.remove(block)
        elif len(self.full_lru) >= self.total_blocks:
            self.full_lru.pop(0)
        self.full_lru.append(block)
        self.seen_blocks.add(block)

        way_list = self.sets[set_idx]
        if tag in way_list:
            self.hits += 1
            way_list.remove(tag)
            way_list.append(tag)
            return

        if not was_seen:
            self.cold += 1
        elif in_full:
            self.conflict += 1
        else:
            self.capacity_miss += 1

        if len(way_list) >= self.ways:
            way_list.pop(0)
        way_list.append(tag)

if __name__ == "__main__":
    sim = ConfigurableCache(capacity=128, block_size=32, ways=2)
    for addr in [0x00, 0x80, 0x04, 0x84, 0x08, 0x88]:
        sim.access(addr)
    print(f"Hits={sim.hits}, Cold={sim.cold}, Conflict={sim.conflict}, Cap={sim.capacity_miss}")`,
    testCases: [
      {
        id: 'tc-29-1',
        input: 'Capacity = 128B, Block = 32B, Trace = [0x00, 0x80, 0x04, 0x84, 0x08, 0x88] under 1-Way vs. 2-Way',
        expectedOutput: '1-Way: 0 Hits, 2 Cold, 4 Conflict | 2-Way: 4 Hits, 2 Cold, 0 Conflict',
        rationale:
          'Addresses 0x00 and 0x80 are 128B apart and both map to Set 0; 2-Way associativity allows both blocks to reside in Set 0.',
      },
      {
        id: 'tc-29-2',
        input: '64-float contiguous Row-Major walk (stride +4B) on 16B cache lines',
        expectedOutput: '48 Hits, 16 Compulsory Misses (75.0% Hit Rate)',
        rationale:
          'Every 16B cache line holds 4 consecutive floats: 1 cold miss is followed by 3 spatial hits.',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-29-1',
        label: 'Exact 32-Bit [Tag | Set Index | Block Offset] Bit Verification',
        verificationDetail:
          'Confirm that TagBits + IndexBits + OffsetBits = 32 for all tested power-of-two cache parameters.',
      },
      {
        id: 'chk-29-2',
        label: 'Shadow Fully-Associative 3Cs Miss Separation',
        verificationDetail:
          'Confirm that Set-0 power-of-two stride collisions are reported as Conflict Misses in Direct-Mapped mode and drop to 0 in 2-Way mode.',
      },
      {
        id: 'chk-29-3',
        label: 'Row-Major ikj & Tiled Matrix Miss Reduction',
        verificationDetail:
          'Verify that `ikj` and `tiled` matrix multiply schedules slash total cache misses and AMAT compared to naive `ijk`.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 29 Boss Gate: Cache Bit Decomposition, 3Cs & Matrix Locality Mastery',
    examinerPersona:
      'Strict MIT 6.004 / CS:APP Hardware Systems Architect who requires exact bit-width math, 3Cs reasoning, and byte-stride explanations.',
    syllabusTopics: [
      'Address bit decomposition into [Tag | Set Index | Block Offset] and SRAM metadata overhead',
      'Direct-Mapped vs. N-Way Set-Associative LRU caches, Write-Back vs. Write-Through, and the 3Cs (Compulsory, Conflict, Capacity)',
      'Multi-level Average Memory Access Time (AMAT) and effective CPU CPI calculation',
      'Row-Major loop interchange (ikj vs. ijk), B×B Cache-Blocked Tiling, AoS vs. SoA, and False Sharing',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Decompose an unseen memory address into exact Tag, Set Index, and Block Offset bits for a specified N-Way Set-Associative cache and trace hits/misses (classifying misses under the 3Cs) on a short address sequence.',
      q2CalculationFocus:
        'Compute multi-level AMAT and effective CPU CPI given unseen L1/L2 hit latencies, local miss rates, DRAM miss penalty, and load/store instruction frequency.',
      q3AppliedScenarioFocus:
        'Explain mechanically (using 64-byte cache lines, stride lengths, and L1 capacity budgets) why Row-Major `ikj` loop ordering, $B\\times B$ Cache Tiling, or DaVinci Resolve/After Effects tile rendering accelerates matrix and 4K image workloads by 5–10×.',
    },
    gradingRubric: [
      'Must compute exact bit counts b = log2(B), s = log2(C / (B*N)), and t = W - s - b and correctly extract Set Index/Tag.',
      'Must accurately apply AMAT = t_L1 + MR_L1 * (t_L2 + MR_L2 * t_DRAM) and distinguish Conflict vs. Capacity misses.',
      'Must ground matrix/VFX speedup explanations in unit-stride (+4B) 64-byte cache-line spatial hits versus stride-N evictions.',
    ],
  },
};
