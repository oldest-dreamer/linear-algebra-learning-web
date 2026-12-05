import { ChapterContent } from '../../types/curriculum';

export const ch31Content: ChapterContent = {
  meta: {
    id: 31,
    code: 'CH-31',
    title: 'Operating Systems Core: Processes, Syscalls & Virtual Memory',
    subtitle:
      'Processes vs. Threads, PCB context switches, User/Kernel mode syscall traps (ecall/syscall), 4 KB Paging [VPN | Offset], Multi-Level Page Tables, LRU TLB, Page Faults, Copy-on-Write & mmap',
    track: 'A',
    step: 3,
    prerequisites: [30],
    labType: 'os_virtual_memory',
    estimatedHours: 6.5,
    tags: [
      '[VPN | Offset] & TLB',
      'Multi-Level Page Tables',
      'Syscall Traps (ecall)',
      'Page Faults & mmap',
    ],
    realWorldAnchor:
      'After Effects/DaVinci Resolve RAM Preview Thrashing, 100 GB 4K Video mmap Scrubbing & Linux/Windows Kernel Syscalls',
    waveAvailable: 16,
  },
  overview:
    'How can a single laptop CPU and a single flat stick of physical DDR RAM simultaneously run a web browser, DaVinci Resolve, a C++ compiler, and 150 background services without one buggy pointer crashing the entire machine? The Operating System (OS) collaborates with CPU hardware privilege rings and the Memory Management Unit (MMU) to virtualize both the CPU and RAM. This chapter covers Processes vs. Threads, Preemptive Timer Interrupt Context Switching, User-to-Kernel Syscall Traps (ecall / syscall), Virtual Memory Paging ([VPN | Page Offset]), Multi-Level Page Tables, the Translation Lookaside Buffer (TLB), Demand-Paging Page Faults, Copy-on-Write (fork), and Memory-Mapped Files (mmap).',
  videoEmbed: {
    title: 'MIT 6.004 Computation Structures: Virtual Memory & Operating System Kernel Traps',
    author: 'MIT OpenCourseWare (Prof. Chris Terman / Silvina Hanono Wachman)',
    embedUrl: 'https://www.youtube.com/embed/5Vp9b2X2sRI',
    watchNotes:
      'MIT lecture detailing how the hardware MMU translates Virtual Page Numbers (VPN) into Physical Frame Numbers (PFN) using Page Tables and the TLB cache, how Page Fault exceptions trigger on-demand SSD swap-ins, and how User/Kernel mode hardware privilege bits protect the OS.',
  },
  learningObjectives: [
    'Distinguish Processes (isolated virtual address spaces + PCBs) from Threads (shared address space + independent stacks/registers) and trace a Preemptive Timer Interrupt Context Switch.',
    'Trace the hardware execution of a synchronous System Call (`ecall` in RISC-V / `syscall` in x86-64) across the User Mode (Ring 3 / U-Mode) to Kernel Mode (Ring 0 / S-Mode) boundary.',
    'Translate any Virtual Address into a Physical Address by slicing `[VPN | Page Offset]`, checking the TLB and Multi-Level Page Table (`V, D, R/W/X, U/K` bits), and diagnosing Page Faults vs. `SIGSEGV` protection faults.',
    'Calculate Effective Memory Access Time ($\\text{EMAT}$) with TLB misses and Page Fault penalties, and explain how Copy-on-Write (`fork`) and Memory-Mapped Files (`mmap`) optimize real-world video editors and systems.',
  ],
  sections: [
    {
      id: 'ch31-sec1',
      title: '1. The OS as Hardware Virtualizer: Processes, Threads, Syscall Traps & Context Switches',
      summary:
        'How the OS creates the illusion of private CPUs via Process Control Blocks (PCBs), Hardware Timer Interrupts, and User/Kernel privilege rings.',
      paragraphs: [
        'In Chapters 13 through 30, we treated our C++ or assembly program as if it owned the entire CPU and physical RAM. On a real computer running Linux, macOS, or Windows, dozens of programs compete for the CPU at the same time. The Operating System achieves **CPU Virtualization** by wrapping each running program inside an abstraction called a **Process**. For every process, the OS kernel maintains a struct in kernel memory called the **PCB (Process Control Block)** (called `task_struct` in Linux), which stores the process ID (`PID`), saved architectural registers (`x0`–`x31` / `rax`–`r15`, `PC`, `SP`), open file descriptors, and the physical base address of the process’s Page Table (`CR3` on x86-64, `satp` on RISC-V). By contrast, multiple **Threads** spawned inside the same process share the exact same virtual address space (`CR3`), code, and heap, while each thread has its own independent registers and stack pointer—making inter-thread communication ultra-fast, but requiring mutexes or atomics whenever two threads mutate shared state.',
        'To prevent a buggy or malicious app from overwriting the OS or hogging the CPU forever in an infinite `while(1)` loop, the CPU hardware enforces at least two privilege levels: **User Mode** (`U-Mode` in RISC-V, **Ring 3** in x86-64) and **Kernel / Supervisor Mode** (`S-Mode` in RISC-V, **Ring 0** in x86-64). In User Mode, instructions that touch I/O ports, alter page tables (`CR3`/`satp`), or disable interrupts are forbidden by silicon and immediately trigger a hardware exception. When a user program legitimately needs to read a file, allocate memory from the OS, or send a network packet, it executes a special synchronous trap instruction—**`ecall`** on RISC-V or **`syscall`** on x86-64—after placing the system call number in `a7` (`rax`) and arguments in `a0`–`a5` (`rdi, rsi, rdx...`). In a single clock cycle, the CPU hardware: (1) saves the user `PC` into `sepc` (`rcx`), (2) elevates privilege to Kernel Mode, (3) switches to the protected Kernel Stack, and (4) jumps to the OS trap vector (`stvec` / `LSTAR`). After validating the user’s pointers and performing the operation, the kernel executes **`sret`** (`sysret`) to drop privilege back to User Mode.',
        'How does the OS preempt an app that never makes a syscall? Every $1\\text{ to }4\\text{ milliseconds}$, a hardware timer chip raises an asynchronous **Timer Interrupt**. The CPU traps into the OS Kernel Timer ISR, which performs a **Context Switch**: (1) it saves Process A’s registers and `PC` into `PCB_A`, (2) runs the OS **Scheduler** (such as Round-Robin, Multi-Level Feedback Queue, or Linux’s Completely Fair Scheduler `CFS` which picks the task with the smallest `vruntime`), (3) writes Process B’s page-table pointer into `CR3`/`satp`, (4) restores Process B’s registers from `PCB_B`, and (5) executes `sret` to resume Process B!',
      ],
      keyFormulas: [
        {
          label: 'Process vs. Thread Context Switch Overhead',
          latex:
            't_{\\text{switch,Proc}} = t_{\\text{save/restore PCB}} + t_{\\text{CR3 swap}} + t_{\\text{TLB/Cache cold warmup}} \\gg t_{\\text{switch,Thread}}',
          explanation:
            'Switching between threads of the SAME process leaves CR3/satp and the TLB intact, whereas switching between different processes swaps the virtual address space.',
        },
        {
          label: 'Preemptive CPU Utilization Efficiency Under Quantum Q and Switch Cost S',
          latex:
            '\\text{CPU Efficiency} = \\frac{Q}{Q + S}',
          explanation:
            'If time quantum Q = 4 ms and context switch + cache warmup S = 0.02 ms, CPU efficiency is 4 / 4.02 = 99.5%. Making Q too tiny (e.g., Q = S) wastes 50% of CPU cycles purely on context switching!',
        },
      ],
      realWorldCallout: {
        domain: 'C++ Standard Library & GPU Drivers',
        headline: 'Why Calling write() 1,000,000 Times Is 100× Slower Than Buffered fwrite / std::cout',
        body: 'Every raw `write()` system call must cross the Ring 3 -> Ring 0 hardware privilege boundary, switch stacks, validate user pointers inside the kernel, and flush pipeline state (~300–1,000 clock cycles). That is why C’s `FILE*` and C++’s `std::ofstream` buffer 4 KB or 8 KB of characters in User Mode RAM first, issuing only ONE `write()` syscall per 4,096 bytes!',
      },
    },
    {
      id: 'ch31-sec2',
      title: '2. Virtual Memory, 4 KB Paging ([VPN | Offset]), Multi-Level Page Tables & the TLB',
      summary:
        'How the hardware MMU translates Virtual Page Numbers to Physical Frame Numbers at 1-cycle speed using the TLB and compact multi-level radix trees.',
      paragraphs: [
        'If Process A and Process B were both compiled to load their variables at physical RAM address `0x00402000`, they would corrupt each other instantly. The OS and CPU solve this with **Virtual Memory**: every process is given the illusion of its own private, contiguous 64-bit address space starting at `0x0000...`, completely isolated from every other process. Virtual address space is divided into fixed-size blocks called **Virtual Pages** (universally **$P = 4\\text{ KB} = 4096\\text{ bytes} = 2^{12}\\text{ bytes}$**), and physical DRAM is divided into identically sized $4\\text{ KB}$ slots called **Physical Frames**.',
        'Because page size is $2^{12}\\text{ bytes}$, the hardware **MMU (Memory Management Unit)** splits any $W$-bit Virtual Address into two parts: (1) the lowest $k = \\log_2(4096) = 12$ bits form the **Page Offset** (the exact byte index $0..4095$ inside the 4 KB page—which **never changes** during translation!), and (2) the upper $W - 12$ bits form the **VPN (Virtual Page Number)**. The OS maintains a per-process **Page Table** in RAM that maps each $\\text{VPN}$ to a **Page Table Entry (PTE)** containing the **PFN (Physical Frame Number)** plus hardware control bits: **Valid ($V$)** (is this page currently in physical RAM?), **Dirty ($D$)** (has this page been written to?), **Permissions ($R/W/X$)** (Read, Write, Execute—enforcing **W^X security** so stack/heap data cannot be executed as shellcode), and **User/Kernel ($U/K$)** (can Ring-3 User Mode touch this page?). Once the MMU obtains the $\\text{PFN}$, it forms the Physical Address by simple bit concatenation: $\\text{PA} = (\\text{PFN} \\ll 12) \\mid \\text{PageOffset}$.',
        'Why don’t we use a single flat array for the Page Table? On a 32-bit system with 4 KB pages ($2^{20}$ VPNs) and 4-byte PTEs, a flat page table costs $4\\text{ MB}$ *per process*; on a 48-bit x86-64 address space ($2^{36}$ VPNs), a flat table would require $512\\text{ GB}$ of RAM per process! Instead, modern CPUs (x86-64 4-level `PML4` and RISC-V 3-level `Sv39`) slice the VPN into 9-bit chunks and walk a **Multi-Level Page Table Tree**: entire unallocated gigabyte subtrees simply have `Valid = 0` in the top root directory, consuming **zero** child page-table RAM! Finally, because walking a 4-level tree in RAM would take 4 memory accesses (~40–200 cycles) on every load/store, the MMU includes a small, ultra-fast hardware SRAM cache of recent $\\text{VPN} \\to \\text{PFN}$ translations called the **TLB (Translation Lookaside Buffer)**. A TLB hit translates the address in **~1 clock cycle** ($>99\\%$ hit rate on sequential or cache-tiled code!).',
      ],
      keyFormulas: [
        {
          label: 'Virtual-to-Physical Address Bit Slicing & Concatenation',
          latex:
            'k = \\log_2(\\text{PageSize}), \\quad \\text{VPN} = \\text{VA} \\gg k, \\quad \\text{Offset} = \\text{VA} \\;\\&\\; (2^k - 1), \\quad \\text{PA} = (\\text{PFN} \\ll k) \\mid \\text{Offset}',
          explanation:
            'For 4 KB pages (k = 12 bits = 3 hex digits), the last 3 hex digits of the Virtual Address and Physical Address are ALWAYS identical!',
        },
        {
          label: 'Flat Page Table Size vs. Multi-Level Tree Savings',
          latex:
            '\\text{Entries}_{\\text{flat}} = \\frac{2^W}{2^k} = 2^{W-k}, \\qquad \\text{Bytes}_{\\text{flat}} = 2^{W-k} \\times \\text{sizeof}(\\text{PTE})',
          explanation:
            'Multi-level page tables allocate leaf 4 KB page tables ONLY for virtual regions the process actually uses (Code, Heap, Stack).',
        },
      ],
      realWorldCallout: {
        domain: 'Matrix Stride Trap Level 2: TLB Thrashing',
        headline: 'Why Jumping by +4096 Bytes Misses Both the L1 Cache AND the 64-Entry TLB!',
        body: 'In Chapter 29 we saw that striding down a column of a 1024×1024 float matrix jumps by +4096 bytes per step, missing the 64-byte L1 cache line. Even worse: +4096 bytes is an entire 4 KB Virtual Page! A 1024-step column read touches 1,024 distinct Virtual Pages in a row, overflowing a 64-entry L1 dTLB on every single read and adding a ~40-cycle 4-level page-table walk penalty on top of the L1 cache miss!',
      },
    },
    {
      id: 'ch31-sec3',
      title: '3. Demand Paging, Page Faults, EMAT, Copy-on-Write (fork) & Memory-Mapped Files (mmap)',
      summary:
        'How Valid=0 page faults power on-demand swap-ins, zero-copy process forking, and 100 GB 4K video timeline scrubbing—and why swap thrashing freezes your laptop.',
      paragraphs: [
        'What happens when the MMU looks up a Virtual Page Number in the Page Table and finds **Valid bit $V = 0$**? The CPU cannot complete the instruction; instead, it raises a synchronous hardware exception called a **Page Fault** and traps into the OS Kernel’s Page-Fault Handler. Two distinct cases exist: (1) if the virtual address is unmapped (e.g., dereferencing a `nullptr` at `0x00000000` or writing to a Read-Only `R-X` code page), the OS terminates the process with **`SIGSEGV` (Segmentation Fault)**; (2) if the page is a valid allocated page that is currently paged out to the NVMe SSD Swap file (or a lazy **Demand-Paged** page being touched for the first time), the OS selects a free Physical Frame (or evicts a Least-Recently-Used page to disk if RAM is full, writing it back if `Dirty == 1`), issues an SSD I/O read to load the 4 KB page into RAM, updates the PTE with the new $\\text{PFN}$ and `Valid = 1`, and executes `sret` to **re-execute the faulting instruction**!',
        'Because reading 4 KB from an SSD takes $\\sim 50\\text{–}2,000\\text{ microseconds}$ ($200,000\\text{ to }10,000,000\\text{ CPU clock cycles}$!), even a tiny page-fault probability $p_{\\text{fault}}$ dominates **Effective Memory Access Time ($\\text{EMAT}$)**: $\\text{EMAT} = t_{\\text{TLB}} + \\text{MR}_{\\text{TLB}}\\cdot t_{\\text{walk}} + p_{\\text{fault}}\\cdot t_{\\text{page\\_fault}}$. When all running processes’ active working sets exceed physical RAM capacity ($16\\text{ GB}$), processes continually steal physical frames from one another and spend 99.9% of wall-clock time waiting on SSD swap I/O—a catastrophic stall state known as **Thrashing**.',
        'Clever OS engineers turn Page Faults into a superpower via two mechanisms: (1) **Copy-on-Write (CoW)**: when a process calls `fork()` to spawn a child process, the OS does **not** copy gigabytes of physical RAM. Instead, it copies only the Page Table entries so both Parent and Child point to the **exact same physical frames**, and marks all writable pages **Read-Only (`R--`)**! As long as both processes only read memory, zero RAM is duplicated. The instant either process tries to `WRITE` to a shared page, the MMU triggers a protection Page Fault; the OS handler allocates **one** new 4 KB physical frame, copies that single 4 KB page, marks both PTEs `RW-`, and resumes! (2) **Memory-Mapped Files (`mmap`)**: instead of calling `read()` to copy a 100 GB 4K video file into a `malloc` buffer, the OS maps a range of Virtual Pages directly to the file on disk with `Valid = 0`. As you scrub the timeline, touching a virtual address triggers a lightweight page fault that faults in *only* the exact 4 KB frames needed right into the OS Page Cache!',
      ],
      keyFormulas: [
        {
          label: 'Effective Memory Access Time (EMAT) with TLB Walk & Page Faults',
          latex:
            '\\text{EMAT} = t_{\\text{hit}} + \\text{MR}_{\\text{TLB}} \\cdot t_{\\text{walk}} + p_{\\text{fault}} \\cdot t_{\\text{fault}}',
          explanation:
            'If t_hit = 1 cyc, MR_TLB = 1%, t_walk = 40 cyc, and t_fault = 10,000,000 cyc: at p_fault = 0, EMAT = 1.40 cycles. At p_fault = 0.0001 (1 in 10,000 accesses faults), EMAT explodes to 1.40 + 1,000 = 1,001.4 cycles (715× slower!).',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects RAM Preview & DaVinci Resolve 4K Timeline Scrubbing',
        headline: 'Why Your Laptop Freezes When After Effects RAM Preview Hits 100% of Physical RAM',
        body: 'As After Effects caches uncompressed 4K RGBA float frames into its RAM Preview buffer (132 MB per frame -> 8 GB for just 60 frames!), your 8 GB or 16 GB laptop runs out of free Physical Frames. If you don’t cap After Effects’ reserved RAM limit in Preferences, the OS begins swapping older preview frames and browser tabs to the SSD. On the next loop playback, every frame read triggers thousands of 4 KB SSD Page Faults (Thrashing), dropping playback from 60 FPS to 0.5 FPS! Meanwhile, DaVinci Resolve uses memory-mapped I/O (`mmap`) to stream raw 4K camera files directly through the OS page cache without redundant User-to-Kernel buffer copies.',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch31-ex1',
      title: 'Example 1: Virtual Address Bit Slicing & Flat vs. 2-Level Page Table Memory Savings',
      sourceStyle: 'OSTEP / MIT 6.S081 Operating System Engineering',
      problemStatement:
        'A 32-bit processor uses $4\\text{ KB}$ ($2^{12}\\text{ B}$) pages and $4\\text{-byte}$ Page Table Entries (PTEs). (a) Decompose the 32-bit Virtual Address $\\texttt{0x08049B4C}$ into its exact hex **VPN** and **Page Offset**, and find the Physical Address if the Page Table maps this VPN to physical frame $\\text{PFN} = \\texttt{0x002A5}$. (b) Calculate the RAM consumed by a **Flat Single-Level Page Table** for one process. (c) If the system uses a **2-Level Page Table** ($10\\text{-bit}$ Root Directory Index $\\mid 10\\text{-bit}$ Leaf Table Index $\\mid 12\\text{-bit}$ Offset) and a process only uses $12\\text{ MB}$ of virtual memory across 3 contiguous regions (Code, Heap, Stack), calculate the total page-table memory used and the percentage of metadata RAM saved!',
      givenData: [
        'Virtual address width W = 32 bits, Page size P = 4 KB = 2¹² bytes -> Offset k = 12 bits',
        'PTE size = 4 bytes; Virtual address = 0x08049B4C; mapped PFN = 0x002A5',
        'Process active virtual footprint = 12 MB (3 regions of 4 MB each)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Slice 0x08049B4C into [20-Bit VPN | 12-Bit Offset] and Form Physical Address',
          explanation:
            'Because $12\\text{ bits} = 3\\text{ hex digits}$, the lowest 3 hex digits (`0xB4C`) are the Page Offset and the upper 5 hex digits (`0x08049`) are the VPN. Concatenating $\\text{PFN} = \\texttt{0x002A5}$ with the unchanged Offset gives the Physical Address.',
          latex:
            '\\text{VPN} = \\texttt{0x08049}, \\quad \\text{Offset} = \\texttt{0xB4C} \\implies \\text{PA} = (\\texttt{0x002A5} \\ll 12) \\mid \\texttt{0xB4C} = \\mathbf{\\texttt{0x002A5B4C}}',
        },
        {
          stepTitle: 'Step 2: Compute Flat Single-Level Page Table Size',
          explanation:
            'A flat table must allocate an entry for all $2^{32-12} = 2^{20} = 1,048,576$ possible virtual pages, even if 99% are unused.',
          latex:
            '\\text{Size}_{\\text{flat}} = 2^{20}\\text{ entries} \\times 4\\text{ B/entry} = 4,194,304\\text{ B} = \\mathbf{4\\text{ MB per process}}',
        },
        {
          stepTitle: 'Step 3: Compute 2-Level Page Table Size for a 12 MB Process',
          explanation:
            'In a $10\\text{-}10\\text{-}12$ split, the Root Page Directory has $2^{10} = 1024$ entries ($4\\text{ KB}$). Each Leaf Page Table has $1024$ PTEs covering $1024 \\times 4\\text{ KB} = 4\\text{ MB}$ of virtual space. Thus $12\\text{ MB}$ requires only **3 Leaf Page Tables** plus **1 Root Directory** ($4$ pages total!).',
          latex:
            '\\text{Size}_{\\text{2-level}} = (1\\text{ Root} + 3\\text{ Leaves}) \\times 4\\text{ KB} = \\mathbf{16\\text{ KB}} \\quad \\left(\\text{Savings} = 1 - \\frac{16\\text{ KB}}{4096\\text{ KB}} = \\mathbf{99.61\\%}\\right)',
        },
      ],
      finalAnswer:
        '(a) VPN = 0x08049, Offset = 0xB4C, Physical Address = 0x002A5B4C; (b) Flat table = 4 MB; (c) 2-Level table = 16 KB (saves 99.61% of page-table RAM!).',
      takeaway:
        'For 100 running processes, 2-level page tables shrink page-table overhead from 400 MB down to 1.6 MB!',
    },
    {
      id: 'ch31-ex2',
      title: 'Example 2: Tracing a 4-Access Memory Sequence Through a TLB & Page Table',
      sourceStyle: 'CS:APP Ch. 9 Virtual Memory Address Translation',
      problemStatement:
        'Using the scaled 16-bit Virtual Address system with $4\\text{ KB}$ pages ($[4\\text{-bit VPN} \\mid 12\\text{-bit Offset}]$) from Process A in Tab 1 of the Virtual Memory Lab: initially, the TLB holds `VPN 0x0 -> PFN 0x04 (R-X)` and `VPN 0x2 -> PFN 0x0B (RW-)`. The Page Table additionally has `VPN 0x3 -> PFN 0x0E (Valid=1, RW-)` and `VPN 0x4 -> Valid=0 (Swap SSD_BLK_92, RW-)`. Trace what happens on each of the following 4 User-Mode accesses and give the resulting Physical Address or OS Trap: (1) `READ 0x21F0`, (2) `READ 0x3008`, (3) `WRITE 0x00A4`, (4) `READ 0x4500`.',
      givenData: [
        'Page size = 4 KB (12-bit offset = low 3 hex digits; VPN = top hex digit)',
        'TLB initially caches VPN 0x0 (PFN 0x04, R-X) and VPN 0x2 (PFN 0x0B, RW-)',
        'Page Table: VPN 0x3 -> PFN 0x0E (V=1, RW-); VPN 0x4 -> V=0 (SSD_BLK_92)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Access 1 — READ 0x21F0 (VPN = 0x2, Offset = 0x1F0)',
          explanation:
            'Look up `VPN 0x2` in the TLB: it is present with `PFN = 0x0B` and `R` permission allowed.',
          latex:
            '\\text{Outcome 1: } \\mathbf{\\text{Fast TLB Hit (~1 cyc)}} \\implies \\text{PA} = \\mathbf{\\texttt{0x0B1F0}}',
        },
        {
          stepTitle: 'Step 2: Access 2 — READ 0x3008 (VPN = 0x3, Offset = 0x008)',
          explanation:
            '`VPN 0x3` is not in the TLB (**TLB Miss**). The MMU walks the Page Table in RAM, finds `Valid = 1, PFN = 0x0E`, inserts `VPN 0x3 -> PFN 0x0E` into the TLB, and completes the read.',
          latex:
            '\\text{Outcome 2: } \\mathbf{\\text{TLB Miss} \\to \\text{Page Table Walk (~40 cyc)}} \\implies \\text{PA} = \\mathbf{\\texttt{0x0E008}}',
        },
        {
          stepTitle: 'Step 3: Access 3 — WRITE 0x00A4 (VPN = 0x0, Offset = 0x0A4)',
          explanation:
            '`VPN 0x0` hits in the TLB (`PFN = 0x04`), Today its permission bits are `R-X` (Read/Execute only — `.text` code segment). Attempting a `WRITE` violates page protection!',
          latex:
            '\\text{Outcome 3: } \\mathbf{\\text{Protection Fault} \\to \\text{OS Kernel sends } \\texttt{SIGSEGV}}',
        },
        {
          stepTitle: 'Step 4: Access 4 — READ 0x4500 (VPN = 0x4, Offset = 0x500)',
          explanation:
            '`VPN 0x4` misses in the TLB, and the Page Table walk finds `Valid = 0`. The MMU raises a **Page Fault Exception**, trapping into the OS to swap `SSD_BLK_92` into a free physical frame.',
          latex:
            '\\text{Outcome 4: } \\mathbf{\\text{Page Fault Trap (Valid = 0)} \\to \\text{SSD Swap-In (~10,000,000 cyc)}}',
        },
      ],
      finalAnswer:
        '(1) 0x21F0 -> TLB Hit, PA = 0x0B1F0; (2) 0x3008 -> TLB Miss + Page Walk, PA = 0x0E008; (3) WRITE 0x00A4 -> Protection Fault (SIGSEGV); (4) 0x4500 -> Page Fault (SSD Swap-In).',
      takeaway:
        'Notice the sharp distinction between a Page Fault (Valid=0, cured transparently by the OS loading the page from disk) and a Protection Fault (Valid=1 but illegal R/W/X or U/K access, crashing the app with SIGSEGV).',
    },
    {
      id: 'ch31-ex3',
      title: 'Example 3: Effective Memory Access Time (EMAT) & the Page-Fault Thrashing Cliff',
      sourceStyle: 'Silberschatz / OSTEP Virtual Memory Performance Analysis',
      problemStatement:
        'A system has an L1 TLB/cache hit time of $t_{\\text{hit}} = 2\\text{ ns}$, a TLB hit rate of $99\\%$ ($\\text{MR}_{\\text{TLB}} = 0.01$), a 4-level hardware page-table walk cost of $t_{\\text{walk}} = 40\\text{ ns}$, and an NVMe SSD page-fault service time (including OS trap, disk I/O, and context switch) of $t_{\\text{fault}} = 200\\,\\mu\\text{s} = 200,000\\text{ ns}$. (a) Compute $\\text{EMAT}$ when the working set fits in RAM ($p_{\\text{fault}} = 0$). (b) Compute $\\text{EMAT}$ and the slowdown factor if RAM overflows slightly so just **1 in every 10,000** memory accesses triggers a Page Fault ($p_{\\text{fault}} = 10^{-4}$). (c) What maximum page-fault rate $p_{\\text{fault}}$ can the system tolerate if we want $\\text{EMAT} \\le 3.0\\text{ ns}$?',
      givenData: [
        'Base hit time t_hit = 2.0 ns',
        'TLB Miss Rate MR_TLB = 0.01 (1%), Page-table walk penalty t_walk = 40 ns',
        'Page fault service time t_fault = 200,000 ns',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Compute EMAT with Zero Page Faults (p_fault = 0)',
          explanation:
            'Add the base hit time and the expected TLB miss page-walk overhead.',
          latex:
            '\\text{EMAT}_{0} = t_{\\text{hit}} + \\text{MR}_{\\text{TLB}}\\cdot t_{\\text{walk}} = 2.0 + 0.01 \\times 40 = \\mathbf{2.40\\text{ ns}}',
        },
        {
          stepTitle: 'Step 2: Compute EMAT at p_fault = 10⁻⁴ (0.01% Page Fault Rate)',
          explanation:
            'Add $p_{\\text{fault}} \\times t_{\\text{fault}} = 10^{-4} \\times 200,000\\text{ ns} = 20.0\\text{ ns}$.',
          latex:
            '\\text{EMAT}_{\\text{thrash}} = 2.40 + 10^{-4} \\times 200,000 = 2.40 + 20.0 = \\mathbf{22.40\\text{ ns}} \\quad \\left(\\frac{22.40}{2.40} = \\mathbf{9.33\\times\\text{ slower!}}\\right)',
        },
        {
          stepTitle: 'Step 3: Solve Maximum Tolerable Page-Fault Rate for EMAT <= 3.0 ns',
          explanation:
            'Require $2.40 + 200,000\\,p_{\\text{fault}} \\le 3.00\\text{ ns}$.',
          latex:
            '200,000\\,p_{\\text{fault}} \\le 0.60 \\implies p_{\\text{fault}} \\le \\mathbf{3.0 \\times 10^{-6}} \\; (\\text{at most 3 faults per 1,000,000 accesses!})',
        },
      ],
      finalAnswer:
        '(a) EMAT(0) = 2.40 ns; (b) EMAT(10⁻⁴) = 22.40 ns (9.33× slowdown); (c) Maximum tolerable p_fault <= 3 × 10⁻⁶ (3 per million).',
      takeaway:
        'Even on a fast NVMe SSD, a 99.99% page hit rate (0.01% page faults) slows memory down nearly 10×—which is why keeping your working set inside physical RAM is non-negotiable.',
    },
    {
      id: 'ch31-ex4',
      title: 'Example 4: Copy-on-Write (fork) Physical RAM Sharing & Write-Fault Split',
      sourceStyle: 'MIT 6.S081 xv6 Copy-on-Write Lab',
      problemStatement:
        'A Parent process has $500\\text{ MB}$ of mapped virtual memory ($128,000$ pages of $4\\text{ KB}$ each: $20,000$ Read-Only code pages and $108,000$ Writable heap/stack pages). The Parent calls `fork()` to spawn a Child process, and the Child modifies $50$ stack/heap pages before calling a read-only reporting function. Compare the total physical RAM allocated and data bytes copied during `fork()` under: (a) **Naive Eager Copying** vs. (b) **Copy-on-Write (CoW)**.',
      givenData: [
        'Total Parent pages = 128,000 pages (500 MB = 512,000 KB)',
        'Page Table size for 128,000 PTEs (at 8 bytes/PTE) ≈ 1 MB',
        'Pages actually written by Child after fork() = 50 pages (200 KB)',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Naive Eager fork() Physical RAM & Copy Cost',
          explanation:
            'Naive `fork()` allocates $128,000$ new physical frames and copies all $500\\text{ MB}$ byte-by-byte.',
          latex:
            '\\text{RAM}_{\\text{eager}} = \\mathbf{500\\text{ MB copied}} \\quad (\\sim 25\\text{ ms of CPU/DRAM bandwidth})',
        },
        {
          stepTitle: 'Step 2: Copy-on-Write (CoW) fork() & 50 Write Page Faults',
          explanation:
            'CoW `fork()` duplicates only the $1\\text{ MB}$ Page Table (marking the $108,000$ writable PTEs `R--` with a `CoW=1` flag). When the Child writes to $50$ pages, each write triggers a CoW page fault that allocates and copies just $1$ page ($4\\text{ KB}$).',
          latex:
            '\\text{RAM}_{\\text{CoW}} = 1\\text{ MB (Page Table)} + 50 \\times 4\\text{ KB} = \\mathbf{1.20\\text{ MB}} \\quad (\\mathbf{99.76\\%\\text{ RAM saved!}})',
        },
      ],
      finalAnswer:
        'Naive fork() copies 500 MB of physical RAM; Copy-on-Write fork() allocates only 1 MB of page tables + 200 KB for the 50 modified pages = 1.20 MB total (99.76% savings).',
      takeaway:
        'Copy-on-Write is also used by modern video editors and node graphs to snapshot project undo states in 0.1 milliseconds without duplicating gigabytes of unchanged frame buffers!',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Virtual Address Inspector, Page-Aligned Allocator & CoW Simulator',
      filename: 'virtual_memory_pager_demo.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 virtual_memory_pager_demo.cpp -o vm_demo',
      code: `#include <iostream>
#include <vector>
#include <cstdint>
#include <iomanip>

// Decompose a 64-bit x86-64 / RISC-V Sv39 Virtual Address into Multi-Level Page Table Indices
void inspect_virtual_address_sv39(uint64_t vaddr) {
    uint64_t offset = vaddr & 0xFFFULL;          // Bits [11:0]  -> 4 KB Page Offset
    uint64_t vpn0   = (vaddr >> 12) & 0x1FFULL;  // Bits [20:12] -> Level-0 Leaf Page Table (512 entries)
    uint64_t vpn1   = (vaddr >> 21) & 0x1FFULL;  // Bits [29:21] -> Level-1 Middle Directory
    uint64_t vpn2   = (vaddr >> 30) & 0x1FFULL;  // Bits [38:30] -> Level-2 Root Directory

    std::cout << "Virtual Address : 0x" << std::hex << vaddr << std::dec << "\\n"
              << "  ├─ Root VPN[2]: " << vpn2 << " (1 GB Superpage index)\\n"
              << "  ├─ Mid  VPN[1]: " << vpn1 << " (2 MB Hugepage index)\\n"
              << "  ├─ Leaf VPN[0]: " << vpn0 << " (4 KB Page index)\\n"
              << "  └─ Page Offset: 0x" << std::hex << offset << std::dec
              << " (" << offset << " bytes inside 4 KB frame)\\n\\n";
}

// Simulate Copy-on-Write (CoW) Shared Frame Reference Counting
struct PhysicalFrame {
    int pfn;
    int ref_count;
    std::string data;
};

int main() {
    int stack_var = 42;
    auto heap_ptr = std::make_unique<float>(3.14f);

    std::cout << "=== 1. LIVE PROCESS VIRTUAL ADDRESS DECOMPOSITION (Sv39 / 4 KB Pages) ===\\n";
    inspect_virtual_address_sv39(reinterpret_cast<uint64_t>(&stack_var));
    inspect_virtual_address_sv39(reinterpret_cast<uint64_t>(heap_ptr.get()));

    std::cout << "=== 2. COPY-ON-WRITE (CoW) PAGE FAULT SPLIT TRACE ===\\n";
    PhysicalFrame shared_frame{0x1A, 2, "4K Video Frame Buffer (Ref=2: Parent + Child)"};
    std::cout << "After fork()   : Parent & Child share PFN 0x" << std::hex << shared_frame.pfn
              << " (ref_count=" << std::dec << shared_frame.ref_count << ", PTE=Read-Only)\\n";

    // Child attempts a WRITE -> triggers CoW Page Fault!
    shared_frame.ref_count--;
    PhysicalFrame child_frame{0x2F, 1, "Modified Child 4K Frame (Ref=1)"};
    std::cout << "On Child WRITE : CoW Fault allocates new PFN 0x" << std::hex << child_frame.pfn
              << " for Child; Parent keeps PFN 0x" << shared_frame.pfn << " (RW-)!\\n";
    return 0;
}`,
      annotations: [
        {
          lines: '7-11',
          title: 'Multi-Level 9-9-9-12 Bit Slicing (RISC-V Sv39 / x86-64)',
          explanation:
            'Because each 4 KB page table holds $4096 / 8 = 512 = 2^9$ eight-byte PTEs, each tree level consumes exactly 9 bits of the Virtual Page Number above the 12-bit Page Offset.',
        },
        {
          lines: '36-45',
          title: 'Copy-on-Write Reference Counting Mechanics',
          explanation:
            'When `ref_count > 1`, the PTE is marked Read-Only (`R--`). A write fault decrements `ref_count` on the original frame and allocates a private writable copy for the writer.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'RISC-V (ecall) & x86-64 (syscall) Raw OS Kernel Traps',
      filename: 'raw_kernel_syscalls.s',
      compilerNotes: 'Direct User -> Kernel Ring-0 System Calls (SYS_write + SYS_exit) without libc',
      code: `# ============================================================================
# PART 1: RISC-V 64-Bit Linux System Call (U-Mode -> S-Mode via ecall)
# Writes "Hello OS Kernel!\\n" (17 bytes) to stdout (fd = 1) and exits cleanly
# ============================================================================
.section .rodata
msg: .asciz "Hello OS Kernel!\\n"

.section .text
.global _start
_start:
    li      a7, 64              # Linux RISC-V syscall #64 = SYS_write
    li      a0, 1               # arg0 (fd)    = 1 (stdout)
    la      a1, msg             # arg1 (buf)   = virtual address of msg
    li      a2, 17              # arg2 (count) = 17 bytes
    ecall                       # Synchronous Trap to S-Mode Kernel at stvec!
                                # Kernel validates a1 via Page Table, writes 17B,
                                # sets a0 = 17, and executes sret back to here!

    li      a7, 93              # Linux RISC-V syscall #93 = SYS_exit
    li      a0, 0               # arg0 (status) = 0
    ecall                       # Trap to Kernel -> destroys PCB & frees Page Tables

# ============================================================================
# PART 2: Equivalent x86-64 Linux System Call (Ring 3 -> Ring 0 via syscall)
# ============================================================================
# x86_64_start:
#     mov     rax, 1              # x86-64 syscall #1 = SYS_write
#     mov     rdi, 1              # arg0 (fd)    = 1
#     lea     rsi, [rip + msg]    # arg1 (buf)   = virtual address of msg
#     mov     rdx, 17             # arg2 (count) = 17 bytes
#     syscall                     # Saves RIP->RCX, RFLAGS->R11, jumps to Ring 0 LSTAR!
#
#     mov     rax, 60             # x86-64 syscall #60 = SYS_exit
#     xor     rdi, rdi            # status = 0
#     syscall`,
      annotations: [
        {
          lines: '11-15',
          title: 'The ecall Privilege Boundary Crossing',
          explanation:
            'User code places the syscall number in `a7` and arguments in `a0`–`a2`. Executing `ecall` atomically elevates the CPU from `U-Mode` to `S-Mode` and jumps to the OS kernel’s `stvec` handler—the *only* legal entry point into kernel code.',
        },
        {
          lines: '27-31',
          title: 'x86-64 syscall Instruction & Register Clobbers',
          explanation:
            'On x86-64, `syscall` saves the return address in `rcx` and flags in `r11`, loads the kernel entry point from the `IA32_LSTAR` Model-Specific Register, and elevates from Ring 3 to Ring 0.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python MMU, LRU TLB & Demand-Paging Swap Simulator',
      filename: 'mmu_tlb_page_fault_sim.py',
      compilerNotes: 'Run with: python3 mmu_tlb_page_fault_sim.py',
      code: `from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

@dataclass
class PTE:
    valid: bool
    pfn: Optional[int]
    perms: str          # e.g. "R-X", "RW-"
    swap_id: Optional[str] = None

class VirtualMemoryMMU:
    def __init__(self, page_size: int = 4096, tlb_capacity: int = 4):
        self.offset_bits = page_size.bit_length() - 1
        self.offset_mask = page_size - 1
        self.tlb_capacity = tlb_capacity
        self.tlb: List[Tuple[int, int, str]] = []  # LRU order: (vpn, pfn, perms)
        self.page_table: Dict[int, PTE] = {
            0x0: PTE(True,  0x04, "R-X"),
            0x2: PTE(True,  0x0B, "RW-"),
            0x3: PTE(True,  0x0E, "RW-"),
            0x4: PTE(False, None, "RW-", swap_id="SSD_BLK_92"),
        }
        self.next_free_pfn = 0x1E
        self.tlb_hits = 0
        self.page_walks = 0
        self.page_faults = 0

    def translate(self, vaddr: int, op: str = "READ") -> str:
        vpn = vaddr >> self.offset_bits
        offset = vaddr & self.offset_mask

        # 1. Check Hardware LRU TLB
        for i, (t_vpn, t_pfn, t_perms) in enumerate(self.tlb):
            if t_vpn == vpn:
                if op == "WRITE" and "W" not in t_perms:
                    return f"VA 0x{vaddr:04X} -> SIGSEGV (Write to {t_perms} page!)"
                self.tlb_hits += 1
                self.tlb.pop(i)
                self.tlb.append((t_vpn, t_pfn, t_perms))
                paddr = (t_pfn << self.offset_bits) | offset
                return f"VA 0x{vaddr:04X} -> TLB HIT  (1 cyc)  -> PA 0x{paddr:05X}"

        # 2. TLB Miss -> Walk Page Table
        self.page_walks += 1
        pte = self.page_table.get(vpn)
        if pte is None:
            return f"VA 0x{vaddr:04X} -> SIGSEGV (Unmapped VPN 0x{vpn:X})"

        # 3. Check Valid Bit (Demand Paging / Swap-In on Page Fault)
        if not pte.valid:
            self.page_faults += 1
            pte.pfn = self.next_free_pfn
            self.next_free_pfn += 1
            pte.valid = True
            note = f"PAGE FAULT (Swapped {pte.swap_id} -> PFN 0x{pte.pfn:02X})"
        else:
            note = "TLB MISS -> Page Walk (40 cyc)"

        if op == "WRITE" and "W" not in pte.perms:
            return f"VA 0x{vaddr:04X} -> SIGSEGV (Write to {pte.perms} page!)"

        # 4. Update LRU TLB and form Physical Address
        if len(self.tlb) >= self.tlb_capacity:
            self.tlb.pop(0)
        assert pte.pfn is not None
        self.tlb.append((vpn, pte.pfn, pte.perms))
        paddr = (pte.pfn << self.offset_bits) | offset
        return f"VA 0x{vaddr:04X} -> {note:34s} -> PA 0x{paddr:05X}"

if __name__ == "__main__":
    mmu = VirtualMemoryMMU()
    trace = [(0x204A, "READ"), (0x2050, "READ"), (0x3100, "READ"),
             (0x42C0, "READ"), (0x42C4, "READ"), (0x0010, "WRITE")]
    for va, op in trace:
        print(mmu.translate(va, op))`,
      annotations: [
        {
          lines: '32-41',
          title: '1-Cycle TLB Lookup & Permission Enforcement',
          explanation:
            'The TLB caches both the physical frame number `t_pfn` and the permission bits `t_perms` so the MMU can verify read/write/execute rights in the same clock cycle without touching RAM.',
        },
        {
          lines: '49-55',
          title: 'OS Page-Fault Swap-In & Retry Loop',
          explanation:
            'When `pte.valid == False`, the OS kernel allocates a free physical frame (`next_free_pfn`), reads the 4 KB page from SSD swap, sets `pte.valid = True`, populates the TLB, and restarts the translation.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch31-q1',
      number: 1,
      title: 'Virtual-to-Physical Address Translation with 4 KB Pages',
      category: 'MMU Address Translation ([VPN | Page Offset])',
      prompt:
        'A system uses $4\\text{ KB}$ ($4096\\text{-byte}$) pages. A process accesses the 32-bit Virtual Address $\\texttt{0x0003A4F8}$. If the Page Table maps Virtual Page Number $\\text{VPN} = \\texttt{0x0003A}$ to Physical Frame Number $\\text{PFN} = \\texttt{0x001C9}$ (`Valid = 1, RW-`), what is the resulting **Physical Address** in hexadecimal?',
      placeholder: 'e.g., 0x001C94F8',
      expectedKeywords: ['0x001c94f8', '1c94f8'],
      acceptedAnswers: ['0x001C94F8', '0x1C94F8', '001C94F8', '1C94F8'],
      hint1: {
        title: 'Separate the 12-Bit Page Offset (Low 3 Hex Digits)',
        nudge:
          'Because $4096 = 2^{12}$, the lowest 3 hex digits (`4F8`) are the Page Offset inside the 4 KB page—they NEVER change during translation!',
        labActionLabel: 'Test [VPN | Offset] Slicer in Tab 1',
      },
      hint2: {
        title: 'Concatenate PFN with the Unchanged Offset',
        skeleton: 'Replace the upper VPN hex digits (0x0003A) with the PFN hex digits (0x001C9).',
        latex: '\\text{PA} = (\\texttt{0x001C9} \\ll 12) \\mid \\texttt{0x4F8} = \\texttt{0x001C94F8}',
      },
      fullSolution: {
        explanation:
          'With 4 KB pages ($k = 12$ offset bits), the last 3 hex digits `0x4F8` are the Page Offset and the upper digits `0x0003A` are the VPN. Replacing `0x0003A` with $\\text{PFN} = \\texttt{0x001C9}$ yields Physical Address $\\texttt{0x001C94F8}$.',
        latex: '\\text{PA} = \\texttt{0x001C94F8}',
        finalValue: '0x001C94F8',
      },
    },
    {
      id: 'ch31-q2',
      number: 2,
      title: 'Why 64-Bit CPUs Require Multi-Level Page Tables Instead of Flat Tables',
      category: 'Multi-Level Page Tables (x86-64 PML4 / RISC-V Sv39)',
      prompt:
        'An x86-64 processor uses $48$-bit canonical Virtual Addresses ($2^{48}\\text{ bytes} = 256\\text{ TB}$ of virtual space per process), $4\\text{ KB}$ ($2^{12}\\text{ B}$) pages, and $8\\text{-byte}$ ($2^3\\text{ B}$) Page Table Entries. How many **Gigabytes (GB)** of physical RAM would a single **Flat (1-Level) Page Table** require for just ONE process?',
      placeholder: 'e.g., 512 GB',
      expectedKeywords: ['512'],
      acceptedAnswers: ['512', '512 GB', '512GB'],
      hint1: {
        title: 'Count the Number of Virtual Pages in a 48-Bit Space',
        nudge:
          'Divide $2^{48}$ virtual bytes by $2^{12}$ bytes/page to get $2^{36}$ virtual page table entries.',
      },
      hint2: {
        title: 'Multiply by 8 Bytes per PTE',
        skeleton: 'Total Bytes = 2^36 entries * 2^3 bytes/entry = 2^39 bytes (recall 1 GB = 2^30 bytes).',
        latex: '\\text{Flat Table Size} = 2^{36} \\times 8\\text{ B} = 2^{39}\\text{ B} = 2^9\\text{ GB} = 512\\text{ GB}',
      },
      fullSolution: {
        explanation:
          'A 48-bit virtual address space has $2^{48} / 2^{12} = 2^{36}$ pages. At $8\\text{ bytes}$ per PTE, a flat array would consume $2^{39}\\text{ bytes} = 512\\text{ GB}$ of RAM per process! Multi-level radix page tables (`PML4`) avoid allocating empty subtrees, shrinking typical page tables to a few dozen kilobytes.',
        latex: '2^{36} \\times 8\\text{ B} = 512\\text{ GB}',
        finalValue: '512 GB',
      },
    },
    {
      id: 'ch31-q3',
      number: 3,
      title: 'Calculating Effective Memory Access Time (EMAT) Under Page-Fault Thrashing',
      category: 'EMAT & Page-Fault Penalties',
      prompt:
        'A system has a TLB/cache hit time of $t_{\\text{hit}} = 1\\text{ cycle}$, a TLB miss rate of $2\\%$ ($\\text{MR}_{\\text{TLB}} = 0.02$), a page-table walk cost of $t_{\\text{walk}} = 50\\text{ cycles}$, and an SSD page-fault penalty of $t_{\\text{fault}} = 5,000,000\\text{ cycles}$. If RAM pressure causes **1 in 50,000** accesses to trigger a page fault ($p_{\\text{fault}} = 2 \\times 10^{-5}$), what is the resulting $\\text{EMAT}$ in cycles?',
      placeholder: 'e.g., 102',
      expectedKeywords: ['102', '102.0'],
      acceptedAnswers: ['102', '102.0', '102 cycles'],
      hint1: {
        title: 'Sum the Three EMAT Components',
        nudge:
          '$\\text{EMAT} = t_{\\text{hit}} + (\\text{MR}_{\\text{TLB}} \\times t_{\\text{walk}}) + (p_{\\text{fault}} \\times t_{\\text{fault}})$.',
      },
      hint2: {
        title: 'Substitute the Given Values',
        skeleton: 'EMAT = 1 + (0.02 * 50) + (0.00002 * 5,000,000).',
        latex: '\\text{EMAT} = 1 + 1 + 100 = 102\\text{ cycles}',
      },
      fullSolution: {
        explanation:
          'The base hit costs $1\\text{ cycle}$, the $2\\%$ TLB miss rate adds $0.02 \\times 50 = 1\\text{ cycle}$, and the $2\\times 10^{-5}$ page-fault rate adds $2\\times 10^{-5} \\times 5,000,000 = 100\\text{ cycles}$, giving $\\text{EMAT} = 102\\text{ cycles}$ (a $51\\times$ slowdown!).',
        latex: '\\text{EMAT} = 1 + 0.02(50) + (2\\times 10^{-5})(5\\times 10^6) = 102\\text{ cycles}',
        finalValue: '102 cycles',
      },
    },
    {
      id: 'ch31-q4',
      number: 4,
      title: 'Distinguishing a Page Fault (Valid=0) from a Segmentation Fault (SIGSEGV)',
      category: 'Page Table Permission Bits & W^X Security',
      prompt:
        'A user-mode C++ program accidentally attempts to `WRITE` to a constant string literal stored in the `.rodata` / `.text` page (where the Page Table Entry has `Valid = 1`, `Perms = R-X`, `User = 1`). Does the OS handle this by swapping a page in from disk, or does it terminate the process with a signal (and what is the POSIX signal name)?',
      placeholder: 'e.g., SIGSEGV (terminates process)',
      expectedKeywords: ['sigsegv', 'segmentation fault'],
      acceptedAnswers: ['sigsegv', 'segmentation fault', 'sigsegv (terminates process)'],
      hint1: {
        title: 'Check Whether Valid == 1 or Valid == 0',
        nudge:
          'The page IS already in physical RAM (`Valid = 1`), so nothing needs to be loaded from disk! Instead, the MMU sees a `WRITE` to a page lacking the `W` permission bit.',
        labActionLabel: 'Trigger Preset 4 (SIGSEGV) in Tab 1',
      },
      hint2: {
        title: 'POSIX Protection Violation Signal',
        skeleton: 'Writing to a Read-Only page triggers a hardware protection fault that sends SIGSEGV to the process.',
        latex: '\\text{WRITE on } (\\text{Valid}=1,\\, \\text{Perms}=\\texttt{R-X}) \\implies \\texttt{SIGSEGV}',
      },
      fullSolution: {
        explanation:
          'Because `Valid = 1` and the page’s permissions are Read/Execute only (`R-X`), attempting a `WRITE` triggers a hardware **Protection Fault**. The OS kernel catches the trap and sends **`SIGSEGV` (Segmentation Fault)** to terminate the offending process.',
        latex: '\\text{Signal} = \\texttt{SIGSEGV}',
        finalValue: 'SIGSEGV',
      },
    },
    {
      id: 'ch31-q5',
      number: 5,
      title: 'Process Context Switch vs. Thread Context Switch Hardware Register (`CR3` / `satp`)',
      category: 'Processes vs. Threads & Context Switching',
      prompt:
        'When the OS scheduler context-switches between two **Processes** (Process A $\\to$ Process B) versus two **Threads** belonging to the *same* Process, which special CPU hardware register (`CR3` on x86-64 / `satp` on RISC-V) MUST be overwritten on a Process switch but remains **unchanged** on a same-process Thread switch?',
      placeholder: 'e.g., CR3 (or satp)',
      expectedKeywords: ['cr3', 'satp', 'page table'],
      acceptedAnswers: ['cr3', 'satp', 'cr3 / satp', 'cr3 or satp', 'page table base register'],
      hint1: {
        title: 'Recall What Threads of the Same Process Share',
        nudge:
          'All threads inside the same process share the exact same Virtual Address Space and Page Table!',
        labActionLabel: 'Step Context Switch Timeline in Tab 2',
      },
      hint2: {
        title: 'Page Table Base Register Name',
        skeleton: 'On x86-64 it is Control Register 3 (CR3); on RISC-V it is satp (Supervisor Address Translation and Protection).',
        latex: '\\text{Page Table Base Register} = \\texttt{CR3} \\text{ (x86-64)} \\;/\\; \\texttt{satp} \\text{ (RISC-V)}',
      },
      fullSolution: {
        explanation:
          'The **Page Table Base Register (`CR3` on x86-64 / `satp` on RISC-V)** points to the root of the active process’s page table. Because threads within the same process share one virtual address space, switching between them does not change `CR3`/`satp` and avoids flushing the TLB.',
        latex: '\\texttt{CR3} \\; / \\; \\texttt{satp}',
        finalValue: 'CR3 / satp',
      },
    },
    {
      id: 'ch31-q6',
      number: 6,
      title: 'Zero-Copy 100 GB Video Scrubbing via POSIX System Call',
      category: 'Memory-Mapped Files (mmap)',
      prompt:
        'What POSIX system call maps a large file on disk (such as a 100 GB 4K ProRes video file in DaVinci Resolve) directly into a process’s virtual address space so frames are demand-paged into RAM on the fly without calling `read()` into a `malloc()` buffer?',
      placeholder: 'e.g., mmap',
      expectedKeywords: ['mmap'],
      acceptedAnswers: ['mmap', 'mmap()'],
      hint1: {
        title: 'Memory-Mapped File I/O',
        nudge:
          'This system call links Virtual Page Table Entries directly to blocks of an open file descriptor in the OS Page Cache.',
      },
      hint2: {
        title: '5-Character System Call Name',
        skeleton: 'Short for "memory map": m _ _ p.',
        latex: '\\texttt{void* ptr = mmap(NULL, file\\_size, PROT\\_READ, MAP\\_PRIVATE, fd, 0);}',
      },
      fullSolution: {
        explanation:
          '**`mmap()`** (Memory Map) maps a file’s contents directly into the process’s virtual address space with `Valid = 0` PTEs. Touching any frame pointer faults only that 4 KB page directly from disk into the OS page cache with zero extra User/Kernel buffer copying.',
        latex: '\\texttt{mmap()}',
        finalValue: 'mmap',
      },
    },
  ],
  miniProject: {
    title: 'Virtual Memory MMU, LRU TLB & Demand-Paging OS Simulator CLI',
    tagline:
      'Simulate multi-process virtual address isolation, ASID-tagged LRU TLB lookups, R/W/X protection traps, and SSD demand-paging swap.',
    overview:
      'Build a cycle-accurate Python or C++20 OS Virtual Memory MMU simulator that manages two isolated processes (`CR3_A` and `CR3_B`), an ASID-tagged LRU TLB, finite physical RAM frames with Dirty-bit write-back eviction to disk swap, and strict permission checking (`SIGSEGV`), reporting exact Physical Addresses and Effective Memory Access Time (EMAT).',
    specifications: [
      'Implement bitwise `[VPN | Page Offset]` extraction for 4 KB pages ($k = 12$ offset bits) and verify that Page Offset bits remain invariant across translation.',
      'Support an ASID-tagged LRU TLB ($N = 4$ entries) that translates hits in $1\\text{ cycle}$ and falls back to a $40\\text{-cycle}$ Page Table walk on misses.',
      'Implement Demand Paging when `Valid == 0` (allocating a physical frame or evicting an LRU frame to swap if RAM is full, counting dirty write-backs) and raise `SIGSEGV` on illegal writes to `R-X` pages or User-mode accesses to `K`-only pages.',
    ],
    cppStarterCode: `#include <iostream>
#include <unordered_map>
#include <vector>
#include <iomanip>

struct PTE {
    bool valid = false;
    bool dirty = false;
    int pfn = 0;
    bool writable = true;
};

int main() {
    std::unordered_map<int, PTE> page_table = {
        {0x0, {true, false, 0x04, false}}, // Code R-X
        {0x2, {true, true,  0x0B, true}},  // Heap RW-
    };
    int vaddr = 0x204A;
    int vpn = vaddr >> 12;
    int offset = vaddr & 0xFFF;
    if (page_table[vpn].valid) {
        int paddr = (page_table[vpn].pfn << 12) | offset;
        std::cout << "VA 0x" << std::hex << vaddr << " -> PA 0x" << paddr << "\\n";
    }
    return 0;
}`,
    pythonStarterCode: `from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

@dataclass
class PTE:
    valid: bool
    dirty: bool
    pfn: Optional[int]
    perms: str
    swap_slot: str = "SSD_SWAP"

class MiniOSMMU:
    def __init__(self):
        self.tlb: List[Tuple[str, int, int, str]] = [] # (proc, vpn, pfn, perms)
        self.tables: Dict[str, Dict[int, PTE]] = {
            "A": {0x0: PTE(True, False, 0x04, "R-X"), 0x2: PTE(True, False, 0x0B, "RW-"), 0x4: PTE(False, False, None, "RW-")},
            "B": {0x2: PTE(True, False, 0x15, "RW-")},
        }
        self.next_pfn = 0x20

    def access(self, proc: str, vaddr: int, op: str = "READ") -> str:
        vpn, offset = vaddr >> 12, vaddr & 0xFFF
        for i, (p, v, pfn, perms) in enumerate(self.tlb):
            if p == proc and v == vpn:
                if op == "WRITE" and "W" not in perms:
                    return "SIGSEGV"
                self.tlb.pop(i)
                self.tlb.append((p, v, pfn, perms))
                return f"TLB_HIT PA=0x{(pfn << 12) | offset:05X}"

        pte = self.tables[proc].get(vpn)
        if not pte:
            return "SIGSEGV"
        if not pte.valid:
            pte.pfn = self.next_pfn
            self.next_pfn += 1
            pte.valid = True
        if op == "WRITE" and "W" not in pte.perms:
            return "SIGSEGV"
        if len(self.tlb) >= 4:
            self.tlb.pop(0)
        assert pte.pfn is not None
        self.tlb.append((proc, vpn, pte.pfn, pte.perms))
        return f"WALK_OK PA=0x{(pte.pfn << 12) | offset:05X}"

if __name__ == "__main__":
    mmu = MiniOSMMU()
    print("Proc A 0x204A:", mmu.access("A", 0x204A, "READ"))
    print("Proc B 0x204A:", mmu.access("B", 0x204A, "READ"))`,
    testCases: [
      {
        id: 'tc-31-1',
        input: 'Process A reads 0x204A vs. Process B reads 0x204A',
        expectedOutput: 'Process A -> PA 0x0B04A | Process B -> PA 0x1504A',
        rationale:
          'Identical Virtual Addresses in two isolated processes map to completely disjoint physical RAM frames while preserving Offset 0x04A.',
      },
      {
        id: 'tc-31-2',
        input: 'Process A reads 0x42C0 (Valid=0) twice in a row',
        expectedOutput: '1st access: Page Fault + Swap-In to PFN 0x20 | 2nd access: 1-Cycle TLB Hit on PA 0x202C0',
        rationale:
          'The OS page-fault handler faults the page into RAM, sets Valid=1, and populates the TLB so subsequent reads hit in 1 cycle.',
      },
    ],
    verificationChecklist: [
      {
        id: 'chk-31-1',
        label: '12-Bit Page Offset Invariance',
        verificationDetail:
          'Confirm that `(vaddr & 0xFFF) == (paddr & 0xFFF)` for every translated virtual address.',
      },
      {
        id: 'chk-31-2',
        label: 'Process Address-Space Isolation via ASID / CR3',
        verificationDetail:
          'Confirm that Process A and Process B translate identical virtual addresses (`0x204A`) to separate physical frames without cross-contamination.',
      },
      {
        id: 'chk-31-3',
        label: 'Page Fault (Valid=0) vs. Protection Fault (SIGSEGV) Separation',
        verificationDetail:
          'Verify that `Valid=0` triggers an OS swap-in and retry, whereas writing to an `R-X` page immediately returns `SIGSEGV`.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 31 Boss Gate: Processes, Syscall Traps & Virtual Memory MMU Mastery',
    examinerPersona:
      'MIT 6.S081 / OSTEP Operating Systems Kernel Architect who demands exact [VPN | Offset] bit math, TLB/Page-Table walk traces, and Ring-3/Ring-0 trap mechanics.',
    syllabusTopics: [
      'Processes vs. Threads, Process Control Blocks (PCBs), Preemptive Timer Interrupts, and Context Switching (`CR3`/`satp`)',
      'User Mode (Ring 3 / U-Mode) vs. Kernel Mode (Ring 0 / S-Mode) hardware privilege and System Call traps (`ecall`/`syscall` -> `sret`/`sysret`)',
      'Virtual Memory 4 KB Paging ([VPN | Page Offset]), Multi-Level Page Tables, and the Translation Lookaside Buffer (TLB)',
      'Page Table Permission Bits (`V, D, R/W/X, U/K`), Demand-Paging Page Faults vs. `SIGSEGV`, EMAT, Copy-on-Write (`fork`), and `mmap`',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Translate an unseen Virtual Address through a specified TLB and Page Table to determine the exact Physical Address (or diagnose a Page Fault vs. `SIGSEGV` protection violation) and explain why the Page Offset bits never change.',
      q2CalculationFocus:
        'Compute the flat vs. multi-level page table size or calculate Effective Memory Access Time (EMAT) given unseen TLB hit rate, page-walk latency, and SSD page-fault probability.',
      q3AppliedScenarioFocus:
        'Explain the hardware steps of a User-to-Kernel Syscall trap (`ecall`/`syscall`) or Preemptive Context Switch, and explain how Copy-on-Write (`fork`), `mmap`, and Page-Fault Swap Thrashing impact real-world video editors (After Effects / DaVinci Resolve) and systems.',
    },
    gradingRubric: [
      'Must correctly slice Virtual Address into VPN and k=log2(PageSize) Offset bits and concatenate PFN << k | Offset.',
      'Must accurately distinguish a recoverable Demand-Paging Page Fault (Valid=0) from a fatal Protection Fault (SIGSEGV) and compute EMAT.',
      'Must articulate hardware privilege elevation (U-Mode -> S-Mode), CR3/satp swapping on process context switches, and swap thrashing.',
    ],
  },
};
