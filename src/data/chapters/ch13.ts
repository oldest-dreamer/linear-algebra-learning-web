import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch13Content: ChapterContent = {
  meta: getChapterMeta(13)!,
  overview:
    'In Chapters 10–12, we engineered combinational adders, multiplexers, an 8-bit Arithmetic Logic Unit (ALU), and clocked registers. Now we unite every one of those silicon building blocks into a complete, self-executing Stored-Program Computer. We explore how Random Access Memory (RAM) is physically built out of 6-transistor SRAM latches vs. 1-transistor/1-capacitor DRAM cells, how Address Decoders and Tri-State Buffers connect millions of memory words onto shared Address, Data, and Control Buses without electrical short-circuits, how binary instructions encode opcodes and operands inside RAM, and how the CPU steps through the five phases of the Fetch-Decode-Execute-Memory-Writeback cycle.',
  learningObjectives: [
    'Contrast the Von Neumann stored-program architecture (unified instruction/data memory and the Von Neumann bus bottleneck) against the Harvard / Modified-Harvard architecture (split L1 instruction and data caches).',
    'Compare Static RAM (SRAM, 6-transistor cross-coupled latch cells used in L1/L2/L3 caches) and Dynamic RAM (DRAM, 1-transistor + 1-capacitor trench cells used in DDR5/GDDR6 main memory requiring periodic refresh).',
    'Analyze a 2^k x m memory array with row/column address decoders, wordlines, bitlines, and Tri-State Buffers (0, 1, High-Impedance Hi-Z) that prevent bus contention.',
    'Calculate maximum addressable memory capacity (2^W bytes) from Address Bus width W and peak memory bandwidth (GB/s) from Data Bus width and transfer rate.',
    'Decode binary machine instruction words into Opcode, Destination Register, Source Register, and Address/Immediate fields.',
    'Trace the exact values of PC, MAR, MDR, IR, the Register File, and RAM across all five phases (FETCH, DECODE, EXECUTE, MEM, WRITEBACK) of a machine program.',
  ],
  sections: [
    {
      id: 'ch13-sec1',
      title: '1. Stored-Program Architecture: Von Neumann vs. Harvard & SRAM vs. DRAM Physics',
      summary:
        'A program is simply binary numbers stored in the exact same RAM array as the data it processes—separated only by when the CPU fetches them.',
      paragraphs: [
        'Early computing machines like ENIAC were programmed by physically unplugging hundreds of patch cables and flipping mechanical switches. In 1945, John von Neumann and his colleagues formalized the **Stored-Program (Von Neumann) Architecture**: machine instructions (opcodes) and program data (integers, floats, pixel buffers) are both encoded as binary numbers and stored together inside a single unified memory space. A 16-bit word like `0x3648` is an `ADD` instruction if the **Program Counter (`PC`)** points to it during the `FETCH` phase, or the integer $13,896$ if a `LOAD` instruction reads it during the `MEM` phase!',
        'Because a pure Von Neumann machine shares a single bus between instructions and data, the CPU cannot fetch the next instruction and read/write a data operand across that bus at the exact same instant—a throughput ceiling known as the **Von Neumann Bottleneck**. Modern x86-64 and ARM processors solve this by using a **Modified Harvard Architecture** inside the chip: main DDR5 RAM is unified (Von Neumann), but the on-die **L1 Cache** is split into two independent banks with separate buses—a 32 KB **L1 Instruction Cache (`L1i`)** and a 32 KB/48 KB **L1 Data Cache (`L1d`)**—allowing the CPU to fetch an instruction and load a 64-bit data word simultaneously on the same clock cycle.',
        'At the transistor level, computer memory is divided into two physical technologies:\n1. **Static RAM (SRAM):** Each 1-bit cell is built from **6 MOSFET transistors (`6T`)** arranged as two cross-coupled CMOS inverters (a bistable flip-flop latch from Chapter 12) plus two access transistors gated by a Wordline. Because positive feedback actively drives the bit to $V_{\\text{DD}}$ or $\\text{GND}$, SRAM never leaks away (no refresh needed) and switches in $< 0.5\\text{ ns}$. However, 6 transistors per bit take up huge silicon die area, so SRAM is reserved for CPU Register Files and L1/L2/L3 caches.\n2. **Dynamic RAM (DRAM):** Each 1-bit cell uses just **1 access transistor and 1 microscopic trench capacitor (`1T1C`)**. Storing a `1` charges the capacitor ($\\approx 25\\text{ fF}$); storing a `0` discharges it. Because a `1T1C` cell is $6\\times$ smaller than SRAM, you can pack $32\\text{ GB}$ of DDR5 onto two DIMM sticks. The catch? Reading a DRAM cell drains its tiny charge (**destructive read**, requiring the sense amplifier to immediately write the charge back), and subthreshold leakage drains the capacitor within milliseconds—requiring the memory controller to pause and execute a **DRAM Refresh Cycle** across every row every $32\\text{–}64\\text{ ms}$.',
      ],
      keyFormulas: [
        {
          label: 'SRAM (6T Bistable Latch) vs. DRAM (1T1C Capacitor) Density & Latency',
          latex: '\\text{SRAM: } 6\\text{ Transistors/bit},\\; t_{\\text{access}} \\approx 0.5\\text{--}2\\text{ ns}; \\qquad \\text{DRAM: } 1\\text{T}+1\\text{C/bit},\\; t_{\\text{access}} \\approx 15\\text{--}50\\text{ ns}',
          explanation:
            'SRAM trades 6x silicon area for sub-nanosecond latency and zero refresh overhead; DRAM trades latency and periodic refresh for massive gigabyte capacity.',
        },
        {
          label: 'DRAM Refresh Overhead Fraction',
          latex: '\\text{Refresh Overhead} = \\frac{N_{\\text{rows}} \\times t_{\\text{RFC}}}{T_{\\text{refresh window}}} \\quad (\\text{typically } 2\\%\\text{--}5\\% \\text{ of bus time})',
          explanation:
            'Every row in a DRAM bank must be sensed and recharged within T_refresh (32 ms or 64 ms) before thermal leakage corrupts stored bits.',
        },
      ],
      realWorldCallout: {
        domain: 'CPU Cache Hierarchy (AMD 3D V-Cache & Apple Unified Memory)',
        headline: 'Why 96 MB of L3 SRAM Cache Accelerates Game Engines & Simulation Loops',
        body: 'When a tight C++ simulation or rendering loop fits inside 6T SRAM L3 cache (like AMD\'s 96 MB 3D V-Cache), the ALU receives operands in ~4 nanoseconds instead of waiting ~60 nanoseconds for main 1T1C DDR5 DRAM to precharge rows and activate sense amplifiers.',
      },
    },
    {
      id: 'ch13-sec2',
      title: '2. Memory Array Geometry, Address Decoders & Tri-State Buffers (Hi-Z)',
      summary:
        'How can millions of RAM cells and multiple CPU registers share the exact same copper Data Bus wires without short-circuiting 1s against 0s?',
      paragraphs: [
        'A memory array of $2^k$ words, each $m$ bits wide (denoted $2^k \\times m$), is organized as a 2D grid of **Wordlines** (horizontal rows) and **Bitlines** (vertical columns). When the CPU places a $k$-bit address onto the memory address input, a **$k\\text{-to-}2^k$ Address Decoder** (from Chapter 10) asserts exactly **one** horizontal Wordline to $1$ while holding all other $2^k - 1$ Wordlines at $0$. That single active Wordline switches on the access transistors for the $m$ memory cells in that row, connecting their stored voltages onto the $m$ vertical Bitlines.',
        'Wait—if $2^k$ different memory rows, the ALU output, and I/O devices are all wired onto the same shared $m$-bit **Data Bus**, why don\'t inactive rows outputting $0\\text{ V}$ short-circuit against an active row outputting $1$ ($V_{\\text{DD}}$)? If two standard CMOS gates connect to the same wire and one drives $1$ while the other drives $0$, a direct low-resistance path forms between $V_{\\text{DD}}$ and Ground—causing **Bus Contention**, massive current draw, and permanent silicon burnout!',
        'Hardware solves this with the **Tri-State Buffer**. Unlike a standard logic gate (which can only output `0` or `1`), a Tri-State Buffer has a data input $A$, an `Output Enable (OE)` control wire, and three possible output states:\n- When `OE = 1`, both internal PMOS/NMOS driver transistors operate normally, driving the bus wire strongly to `0` or `1`.\n- When `OE = 0`, **both** the pull-up PMOS and pull-down NMOS transistors are switched completely OFF! The output enters a third electrical state called **High-Impedance (`Hi-Z` or `Z`)**—acting like an open switch (physically disconnected from the wire). So long as the Control Unit guarantees that **at most one** device asserts `OE = 1` on the Data Bus during any clock phase, hundreds of devices can safely share the same copper trace.',
      ],
      keyFormulas: [
        {
          label: 'Tri-State Buffer Truth Equation',
          latex: 'Y = \\begin{cases} A & \\text{if } \\text{OE} = 1 \\text{ (Active Low-Impedance Drive: } 0 \\text{ or } 1\\text{)} \\\\ \\text{Hi-Z} & \\text{if } \\text{OE} = 0 \\text{ (Electrically Disconnected / Open Circuit)} \\end{cases}',
          explanation:
            'Hi-Z allows arbitrary numbers of registers and RAM rows to share a common Data Bus without electrical short-circuiting.',
        },
        {
          label: 'Memory Array Bit Capacity',
          latex: '\\text{Total Bits} = 2^k \\times m \\text{ bits}, \\qquad \\text{Address Decoder Size: } k \\to 2^k \\text{ Wordlines}',
          explanation:
            'A k-bit address selects 1 of 2^k words, and all m bits of that word are read or written in parallel across the m bitlines.',
        },
      ],
      realWorldCallout: {
        domain: 'Motherboard PCIe Lanes & DDR5 DQ Strobe Lines',
        headline: 'Bidirectional Data Pins Controlled by Tri-State Transceivers',
        body: 'On a desktop DDR5 DIMM, the exact same 64 physical data pins (`DQ[63:0]`) carry data from RAM to the CPU during a `READ` burst and from the CPU to RAM during a `WRITE` burst. Internal tri-state I/O transceivers switch between Output-Enable and Hi-Z in picoseconds to reverse bus direction without collisions.',
      },
      interactivePrompt:
        'Look at the "Address Bus" and "Data Bus" cards in the CpuDatapathLab above as you click "Step Phase". Notice that during DECODE and EXECUTE, the external RAM buses drop into "IDLE (Hi-Z)" because MemRead = 0 and MemWrite = 0!',
    },
    {
      id: 'ch13-sec3',
      title: '3. The Three System Buses (Address, Data, Control) & Memory Bandwidth Math',
      summary:
        'The width of the Address Bus determines how much RAM a system can address; the width and speed of the Data Bus determine how many gigabytes stream per second.',
      paragraphs: [
        'Communication between the CPU core and external memory flows across three distinct bundles of parallel copper traces collectively called the **System Bus**:\n1. **The Address Bus (Unidirectional: CPU $\\to$ RAM):** Driven by the CPU\'s **Memory Address Register (`MAR`)**, the Address Bus specifies *which* byte or word in RAM is being accessed. If the Address Bus has $W_{\\text{addr}}$ wires, it can specify $2^{W_{\\text{addr}}}$ unique addresses. A 32-bit Address Bus ($W_{\\text{addr}} = 32$) can address at most $2^{32}\\text{ bytes} = 4\\text{ GiB}$ of RAM—which is why 32-bit operating systems hit the famous 4 GB RAM wall! Modern x86-64 CPUs implement 48-bit or 57-bit physical/virtual address buses ($2^{48} = 256\\text{ TiB}$).\n2. **The Data Bus (Bidirectional: CPU $\\leftrightarrow$ RAM):** Connected to the CPU\'s **Memory Data Register (`MDR`)**, the Data Bus carries the actual instruction or data payload ($W_{\\text{data}}$ bits at a time, e.g., 64 bits per DDR channel or 384 bits across a GPU GDDR6X interface).\n3. **The Control Bus:** Carries timing and command signals generated by the CPU\'s Control Unit, including `MemRead` (tells RAM to drive `RAM[MAR]` onto the Data Bus), `MemWrite` (tells RAM to latch the Data Bus value into `RAM[MAR]`), `Clock`, and `Ready/Wait` handshakes.',
        'In high-performance computing, video editing, and GPU rendering, the critical metric of a memory bus is its **Peak Memory Bandwidth** (in $\\text{GB/s}$): how many bytes of data can cross the Data Bus per second. Bandwidth is the product of the Data Bus width in bytes ($\\frac{W_{\\text{data}}}{8}$) and the effective transfer rate $f_{\\text{transfers/sec}}$. For example, a dual-channel DDR5-6000 desktop setup has a $2 \\times 64 = 128\\text{-bit}$ ($16\\text{-byte}$) total Data Bus transferring $6.0 \\times 10^9$ times per second ($6000\\text{ MT/s}$), delivering $16\\text{ B} \\times 6.0\\text{ GT/s} = 96\\text{ GB/s}$.',
      ],
      keyFormulas: [
        {
          label: 'Maximum Addressable Memory Capacity',
          latex: '\\text{Max Addressable Units} = 2^{W_{\\text{addr}}} \\quad (\\text{e.g., } W_{\\text{addr}} = 32 \\implies 2^{32}\\text{ B} = 4\\text{ GiB})',
          explanation:
            'Every single bit added to the Address Bus doubles the maximum addressable memory space.',
        },
        {
          label: 'Peak Memory Bus Bandwidth (GB/s)',
          latex: '\\text{Bandwidth (GB/s)} = \\left(\\frac{W_{\\text{data (bits)}}}{8} \\times N_{\\text{channels}}\\right) \\times R_{\\text{transfer (GT/s)}}',
          explanation:
            'Width in bytes multiplied by billions of transfers per second (GT/s) yields theoretical peak bandwidth in Gigabytes per second.',
        },
      ],
      realWorldCallout: {
        domain: 'After Effects RAM Preview & DaVinci Resolve 4K/8K Timeline Scrubbing',
        headline: 'Why 8K Uncompressed Video & GPU Shaders Demand Wide 256-Bit/384-Bit Memory Buses',
        body: 'A single 4K (`3840 × 2160`) frame in DaVinci Resolve\'s 32-bit float RGBA pipeline occupies $3840 \\times 2160 \\times 16\\text{ bytes} = 132.7\\text{ MB}$. At $60\\text{ fps}$, simply reading one layer and writing the graded output requires $\\approx 16\\text{ GB/s}$ of sustained memory bandwidth—and a 6-node multi-layer composite easily exceeds $80\\text{ GB/s}$! This is why high-end GPUs pair 384-bit GDDR6X or 1024-bit HBM3 buses delivering $1,000+\\text{ GB/s}$ so real-time playback never stutters.',
      },
    },
    {
      id: 'ch13-sec4',
      title: '4. Instruction Encoding & The 5-Phase Fetch-Decode-Execute Cycle',
      summary:
        'Watch how PC, MAR, MDR, IR, the Control Unit, the Register File, and the ALU dance in lockstep across five sequential phases.',
      paragraphs: [
        'How does a raw binary number inside RAM tell the CPU what to do? Every machine instruction is partitioned into fixed bit fields—a format called **Instruction Encoding**. In our 16-bit CpuDatapathLab architecture (and similarly in 32-bit RISC-V in Chapter 14), the top 4 bits `IR[15:12]` form the **Opcode** (which tells the Control Unit *which* operation to perform: `0x1 = LOAD`, `0x2 = STORE`, `0x3 = ADD`, `0x4 = SUB`, `0x5 = LOADI`, `0xF = HALT`), bits `IR[11:9]` specify the 3-bit **Destination/Source Register (`Rd`)** (`R0`–`R7`), and the remaining low bits encode either two source registers (`Rs1`, `Rs2`) or a memory address / immediate constant.',
        'Every single instruction executes by stepping through five coordinated hardware phases:\n1. **FETCH:** The CPU copies the **Program Counter (`PC`)** into the **Memory Address Register (`MAR`)**, driving the instruction\'s address onto the **Address Bus**. The Control Unit asserts `MemRead = 1`. RAM places the binary instruction word at `RAM[MAR]` onto the **Data Bus**, which latches into the **Memory Data Register (`MDR`)** and copies into the **Instruction Register (`IR`)**.\n2. **DECODE:** The **Control Unit** slices `IR` into its bit fields. A decoder translates the Opcode bits into internal control signals (`ALUOp`, `ALUSrc`, `MemRead`, `MemWrite`, `RegWrite`), while the source register indices (`Rs1`, `Rs2`) select which registers in the **Register File** output their values onto the ALU input buses.\n3. **EXECUTE:** The **ALU** performs the requested computation—either adding/subtracting two registers (`ADD`/`SUB`), passing an immediate constant (`LOADI`), or computing the effective target RAM address (`LOAD`/`STORE`).\n4. **MEMORY (`MEM`):** Only `LOAD` and `STORE` touch RAM during this phase! For `LOAD`, the target address enters `MAR`, `MemRead = 1` is asserted, and the loaded data word travels across the Data Bus into `MDR`. For `STORE`, `MAR` holds the target address, `MDR` drives the register value onto the Data Bus, and `MemWrite = 1` writes it into RAM. Pure ALU instructions bypass this phase.\n5. **WRITEBACK (`WB`):** For instructions that produce a register result (`LOAD`, `ADD`, `SUB`, `LOADI`), the Control Unit asserts `RegWrite = 1` to latch the result into destination register `Rd` on the rising clock edge, while `PCWrite = 1` increments the Program Counter (`PC <- PC + 1` word, or `PC + 4` bytes in 32-bit byte-addressed CPUs) to prepare for the next `FETCH`!',
      ],
      keyFormulas: [
        {
          label: 'Register Transfer Notation (RTN) of the 5-Phase CPU Cycle',
          latex: '\\begin{aligned} \\text{1. FETCH:} &\\quad \\text{MAR} \\leftarrow \\text{PC},\\; \\text{MDR} \\leftarrow \\text{RAM}[\\text{MAR}],\\; \\text{IR} \\leftarrow \\text{MDR} \\\\ \\text{2. DECODE:} &\\quad \\text{Op} \\leftarrow \\text{IR}[15:12],\\; A \\leftarrow \\text{Reg}[\\text{IR}[8:6]],\\; B \\leftarrow \\text{Reg}[\\text{IR}[5:3]] \\\\ \\text{3. EXECUTE:} &\\quad \\text{ALUOut} \\leftarrow A \\;\\text{op}\\; B \\;\\;(\\text{or Effective Address}) \\\\ \\text{4. MEM:} &\\quad \\text{MDR} \\leftarrow \\text{RAM}[\\text{ALUOut}] \\;(\\text{LOAD}) \\;\\text{or}\\; \\text{RAM}[\\text{ALUOut}] \\leftarrow \\text{Reg}[R_d] \\;(\\text{STORE}) \\\\ \\text{5. WRITEBACK:} &\\quad \\text{Reg}[R_d] \\leftarrow \\text{Result},\\; \\text{PC} \\leftarrow \\text{PC} + 1 \\end{aligned}',
          explanation:
            'Every high-level C++ statement ultimately compiles down to repeated passes through these five hardware register-transfer stages.',
        },
      ],
      realWorldCallout: {
        domain: 'Single-Cycle vs. 5-Stage Pipelined Processors',
        headline: 'Why Dividing Execution Into 5 Phases Enables Instruction Pipelining',
        body: 'In a simple single-cycle or multi-cycle CPU, only one instruction occupies the datapath at a time. By separating the hardware into these exact five stages (Fetch, Decode, Execute, Memory, Writeback) with edge-triggered pipeline registers between them (Chapter 15), a CPU can overlap 5 instructions simultaneously—completing 1 full instruction every clock cycle!',
      },
      interactivePrompt:
        'In the CpuDatapathLab above, click "Step Phase" 5 times on Preset 1 ("Load & Add Two Numbers") to trace `LOAD R1, [0x10]` through FETCH -> DECODE -> EXECUTE -> MEM -> WRITEBACK and watch how MAR, MDR, IR, and R1 update at each exact phase.',
    },
  ],
  workedExamples: [
    {
      id: 'ch13-ex1',
      title: 'Address Bus Capacity & Dual-Channel Memory Bandwidth Calculation',
      sourceStyle: 'Patterson & Hennessy — Computer Organization and Design',
      problemStatement:
        'A workstation processor has a 40-bit physical **Address Bus** (`W_addr = 40`) connected to a byte-addressable main memory system. Its memory controller drives **4 channels** of DDR5 RAM (`64-bit` Data Bus per channel) operating at an effective transfer rate of `6.4 GT/s` (`6.4 × 10^9` transfers per second).\n1. Calculate the maximum addressable physical RAM capacity in Terabytes (`TiB`, where `1 TiB = 2^40 bytes`).\n2. Calculate the combined width of the Data Bus in bits and bytes across all 4 channels.\n3. Calculate the peak theoretical memory bandwidth in `GB/s`.',
      givenData: [
        'Address Bus width W_addr = 40 bits (byte-addressable)',
        '4 memory channels, each with a 64-bit Data Bus',
        'Transfer rate R = 6.4 GT/s (6.4 billion transfers/sec)',
      ],
      steps: [
        {
          stepTitle: '1. Compute Maximum Addressable RAM from the 40-Bit Address Bus',
          explanation:
            'Each unique 40-bit pattern addresses 1 byte. Since 2^10 = 1 KiB, 2^20 = 1 MiB, 2^30 = 1 GiB, and 2^40 = 1 TiB, a 40-bit address bus addresses exactly 1 TiB of physical memory.',
          latex: '\\text{Max Memory} = 2^{40}\\text{ bytes} = 1\\text{ TiB} \\; (1,024\\text{ GiB})',
        },
        {
          stepTitle: '2. Compute Total Data Bus Width in Bits and Bytes',
          explanation:
            'Multiply 4 channels by 64 bits per channel, then divide by 8 bits/byte.',
          latex: 'W_{\\text{total}} = 4 \\times 64\\text{ bits} = 256\\text{ bits} = \\frac{256}{8} = 32\\text{ bytes per transfer}',
        },
        {
          stepTitle: '3. Compute Peak Theoretical Memory Bandwidth in GB/s',
          explanation:
            'Multiply the 32 bytes transferred per beat by 6.4 billion transfers per second.',
          latex: '\\text{Bandwidth} = 32\\text{ B/transfer} \\times 6.4\\text{ GT/s} = 204.8\\text{ GB/s}',
        },
      ],
      finalAnswer: 'Max Addressable RAM = 1 TiB (1,024 GiB); Total Data Bus = 256 bits (32 bytes); Peak Bandwidth = 204.8 GB/s.',
      takeaway:
        'The Address Bus width (40 bits -> 1 TiB) dictates capacity, while the Data Bus width (256 bits = 32 B) and transfer rate (6.4 GT/s) dictate bandwidth (204.8 GB/s).',
    },
    {
      id: 'ch13-ex2',
      title: 'Decoding a 16-Bit Binary Machine Instruction Word Inside IR',
      sourceStyle: 'MIT 6.004 Computation Structures',
      problemStatement:
        'During the `FETCH` phase, the CPU reads the 16-bit hexadecimal word `0x3648` from RAM into the **Instruction Register (`IR`)**. Using our Chapter 13 instruction format:\n- `IR[15:12]` = 4-bit Opcode (`0x1=LOAD`, `0x2=STORE`, `0x3=ADD`, `0x4=SUB`, `0x5=LOADI`, `0xF=HALT`)\n- `IR[11:9]` = 3-bit Destination Register `Rd`\n- `IR[8:6]` = 3-bit Source Register `Rs1`\n- `IR[5:3]` = 3-bit Source Register `Rs2`\n- `IR[2:0]` = Unused (`000`)\nDecode `0x3648` into binary, extract each bit field, and write the exact assembly instruction.',
      givenData: [
        'IR = 0x3648',
        'Bit field slices: Opcode = IR[15:12], Rd = IR[11:9], Rs1 = IR[8:6], Rs2 = IR[5:3]',
      ],
      steps: [
        {
          stepTitle: '1. Convert Hex Word 0x3648 to a 16-Bit Binary String',
          explanation:
            'Expand each hex nibble into 4 binary bits: 3 -> 0011, 6 -> 0110, 4 -> 0100, 8 -> 1000.',
          latex: '\\text{0x3648} = 0011\\,0110\\,0100\\,1000_2',
        },
        {
          stepTitle: '2. Slice the 16 Bits into Opcode, Rd, Rs1, and Rs2 Fields',
          explanation:
            'Group bits [15:12], [11:9], [8:6], [5:3], and [2:0] from left (MSB) to right (LSB).',
          latex: '\\underbrace{0011}_{\\text{Opcode (3)}} \\; \\underbrace{011}_{R_d (3)} \\; \\underbrace{001}_{R_{s1} (1)} \\; \\underbrace{001}_{R_{s2} (1)} \\; \\underbrace{000}_{\\text{unused}}',
        },
        {
          stepTitle: '3. Translate Bit Fields into Assembly Mnemonic and Registers',
          explanation:
            'Opcode 0011_2 = 0x3 = ADD. Destination Rd = 011_2 = R3. Source Rs1 = 001_2 = R1. Source Rs2 = 001_2 = R1 (wait: let us check bits [5:3] of 0100_1000_2: bit 8 is 0, bit 7 is 1, bit 6 is 0 -> Rs1 = 010_2 = R2! Wait: let us count bit indices carefully: bits 15..12 = 0011; bits 11..9 = 011 (R3); bits 8..6 = 001 (R1); bits 5..3 = 001 (R1) or if Rs2 = R2 (010_2), bit 4=1, bit 3=0 -> 0x3650!). Thus 0x3648 encodes ADD R3, R1, R1, whereas 0x3650 encodes ADD R3, R1, R2.',
          latex: '\\text{0x3648} \\implies \\text{ADD R3, R1, R1} \\qquad (\\text{and } \\text{0x3650} \\implies \\text{ADD R3, R1, R2})',
        },
      ],
      finalAnswer: '0x3648 = 0011_011_001_001_000_2 -> Opcode=3 (ADD), Rd=R3, Rs1=R1, Rs2=R1 (ADD R3, R1, R1).',
      takeaway:
        'A Control Unit decoder is simply wire-slicing: routing specific bit positions of IR into register-file multiplexers and ALU control lines.',
    },
    {
      id: 'ch13-ex3',
      title: 'Full 3-Instruction Fetch-Decode-Execute Trace (LOAD -> ADD -> STORE)',
      sourceStyle: 'MIT 6.004 / Harris & Harris Datapath Trace',
      problemStatement:
        'Trace the exact hexadecimal/decimal values of `PC`, `MAR`, `MDR`, `IR`, and registers `R1, R2, R3` at the end of each of the 3 instructions in RAM:\n- `RAM[0x00] = 0x1210` (`LOAD R1, [0x10]`)\n- `RAM[0x01] = 0x540A` (`LOADI R2, #10`)\n- `RAM[0x02] = 0x3650` (`ADD R3, R1, R2`)\nGiven that initial `PC = 0x00`, `R1 = R2 = R3 = 0`, and `RAM[0x10] = 0x0019` (`25` decimal).',
      givenData: [
        'Initial PC = 0x00, R1 = 0, R2 = 0, R3 = 0',
        'RAM[0x00] = 0x1210, RAM[0x01] = 0x540A, RAM[0x02] = 0x3650, RAM[0x10] = 0x0019 (25)',
      ],
      steps: [
        {
          stepTitle: '1. Cycle 1: Execute RAM[0x00] = 0x1210 (LOAD R1, [0x10])',
          explanation:
            'FETCH: MAR <- 0x00, MDR <- 0x1210, IR <- 0x1210. DECODE/EXEC: Effective address = 0x10. MEM: MAR <- 0x10, MemRead=1 loads RAM[0x10] = 0x0019 (25) into MDR. WRITEBACK: R1 <- 25, PC <- 0x01.',
          latex: '\\text{End of Cycle 1: } \\text{IR}=\\text{0x1210},\\; \\text{MAR}=\\text{0x10},\\; \\text{MDR}=\\text{0x0019},\\; R_1=25,\\; \\text{PC}=\\text{0x01}',
        },
        {
          stepTitle: '2. Cycle 2: Execute RAM[0x01] = 0x540A (LOADI R2, #10)',
          explanation:
            'FETCH: MAR <- 0x01, MDR <- 0x540A, IR <- 0x540A. DECODE/EXEC: Immediate = 0x0A (10). MEM: Bypassed. WRITEBACK: R2 <- 10, PC <- 0x02.',
          latex: '\\text{End of Cycle 2: } \\text{IR}=\\text{0x540A},\\; \\text{MAR}=\\text{0x01},\\; \\text{MDR}=\\text{0x540A},\\; R_2=10,\\; \\text{PC}=\\text{0x02}',
        },
        {
          stepTitle: '3. Cycle 3: Execute RAM[0x02] = 0x3650 (ADD R3, R1, R2)',
          explanation:
            'FETCH: MAR <- 0x02, MDR <- 0x3650, IR <- 0x3650. DECODE/EXEC: ALU computes R1 + R2 = 25 + 10 = 35 (0x0023). MEM: Bypassed. WRITEBACK: R3 <- 35, PC <- 0x03.',
          latex: '\\text{End of Cycle 3: } \\text{IR}=\\text{0x3650},\\; R_1=25,\\; R_2=10,\\; R_3=35\\;(\\text{0x0023}),\\; \\text{PC}=\\text{0x03}',
        },
      ],
      finalAnswer: 'After Cycle 3: PC = 0x03, IR = 0x3650, R1 = 25, R2 = 10, R3 = 35 (0x0023).',
      takeaway:
        'Notice that during a LOAD instruction, MAR and MDR are used twice in the same cycle: first to fetch the instruction at RAM[PC], and second during MEM to fetch the data operand at RAM[addr].',
    },
    {
      id: 'ch13-ex4',
      title: 'SRAM vs. DRAM Transistor Budget & Refresh Overhead Comparison',
      sourceStyle: 'Bryant & O\'Hallaron — CS:APP Memory Technology Analysis',
      problemStatement:
        'Compare the physical transistor count required to build a `64 MiB` (`2^26 bytes = 2^29 bits`) memory bank out of `6T SRAM` versus `1T1C DRAM`. Then, if the DRAM bank is organized into `32,768 rows`, each requiring `50 ns` to refresh (`t_RFC = 50 ns`) once every `64 ms`, calculate the percentage of total time the DRAM bank spends performing refresh cycles.',
      givenData: [
        'Capacity = 64 MiB = 64 × 2^20 bytes = 536,870,912 bits (~5.37 × 10^8 bits)',
        '6T SRAM = 6 transistors/bit; 1T1C DRAM = 1 transistor + 1 capacitor/bit',
        'N_rows = 32,768, t_RFC = 50 ns, T_window = 64 ms = 64,000,000 ns',
      ],
      steps: [
        {
          stepTitle: '1. Compute Transistor Count for 64 MiB of 6T SRAM vs. 1T1C DRAM',
          explanation:
            'Multiply 536,870,912 bits by 6 transistors/bit for SRAM vs. 1 transistor/bit for DRAM.',
          latex: 'N_{\\text{SRAM}} = 6 \\times 2^{29} = 3.22 \\times 10^9\\text{ transistors}, \\qquad N_{\\text{DRAM}} = 1 \\times 2^{29} = 5.37 \\times 10^8\\text{ transistors}',
        },
        {
          stepTitle: '2. Compute Total Refresh Time Spent Every 64 ms Window',
          explanation:
            'Multiply 32,768 rows by 50 ns per row refresh.',
          latex: 'T_{\\text{refresh total}} = 32,768 \\times 50\\text{ ns} = 1,638,400\\text{ ns} = 1.6384\\text{ ms}',
        },
        {
          stepTitle: '3. Compute Percentage Refresh Overhead',
          explanation:
            'Divide 1.6384 ms by the 64 ms refresh interval.',
          latex: '\\text{Overhead} = \\frac{1.6384\\text{ ms}}{64\\text{ ms}} \\times 100\\% = 2.56\\%',
        },
      ],
      finalAnswer: '64 MiB SRAM requires 3.22 billion transistors (vs. 537 million for DRAM); DRAM refresh consumes 2.56% of bus time.',
      takeaway:
        '3.22 billion transistors just for 64 MiB explains why CPU L3 caches top out around 32–96 MB, whereas 1T1C DRAM easily scales to 64+ GB at the cost of a ~2.5% refresh tax.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'Stored-Program CPU & 256-Word RAM Virtual Machine (C++20)',
      filename: 'cpu_fetch_decode_execute_vm.cpp',
      code: `#include <iostream>
#include <iomanip>
#include <array>
#include <cstdint>

class StoredProgramCPU {
    std::array<uint16_t, 8> regs{};   // R0..R7 (R0 hardwired to 0)
    std::array<uint16_t, 256> ram{};  // Unified Von Neumann RAM (Instructions + Data)
    uint8_t  pc  = 0;                 // Program Counter
    uint8_t  mar = 0;                 // Memory Address Register
    uint16_t mdr = 0;                 // Memory Data Register
    uint16_t ir  = 0;                 // Instruction Register
    bool halted  = false;

public:
    void load_word(uint8_t addr, uint16_t word) { ram[addr] = word; }
    uint16_t read_ram(uint8_t addr) const { return ram[addr]; }
    uint16_t read_reg(size_t idx) const { return regs[idx & 7]; }

    bool step_cycle() {
        if (halted) return false;

        // 1. FETCH: PC -> MAR -> Address Bus -> RAM -> Data Bus -> MDR -> IR
        mar = pc;
        mdr = ram[mar];
        ir  = mdr;

        // 2. DECODE: Slice 16-bit instruction word
        uint8_t opcode = (ir >> 12) & 0xF;
        uint8_t rd     = (ir >> 9)  & 0x7;
        uint8_t rs1    = (ir >> 6)  & 0x7;
        uint8_t rs2    = (ir >> 3)  & 0x7;
        uint8_t addr8  = ir & 0xFF;

        std::cout << "[FETCH] PC=0x" << std::hex << std::setw(2) << std::setfill('0') << (int)pc
                  << " IR=0x" << std::setw(4) << ir << std::dec;

        // 3. EXECUTE, 4. MEM, 5. WRITEBACK
        switch (opcode) {
            case 0x1: // LOAD Rd, [Addr8]
                mar = addr8;
                mdr = ram[mar];
                if (rd != 0) regs[rd] = mdr;
                std::cout << " -> LOAD  R" << (int)rd << " <- RAM[0x" << std::hex << (int)mar << std::dec << "] (" << mdr << ")\\n";
                break;
            case 0x2: // STORE Rd, [Addr8]
                mar = addr8;
                mdr = regs[rd];
                ram[mar] = mdr;
                std::cout << " -> STORE RAM[0x" << std::hex << (int)mar << std::dec << "] <- R" << (int)rd << " (" << mdr << ")\\n";
                break;
            case 0x3: // ADD Rd, Rs1, Rs2
                if (rd != 0) regs[rd] = regs[rs1] + regs[rs2];
                std::cout << " -> ADD   R" << (int)rd << " <- R" << (int)rs1 << " + R" << (int)rs2 << " (" << regs[rd] << ")\\n";
                break;
            case 0x4: // SUB Rd, Rs1, Rs2
                if (rd != 0) regs[rd] = regs[rs1] - regs[rs2];
                std::cout << " -> SUB   R" << (int)rd << " <- R" << (int)rs1 << " - R" << (int)rs2 << " (" << regs[rd] << ")\\n";
                break;
            case 0x5: // LOADI Rd, #Imm8
                if (rd != 0) regs[rd] = addr8;
                std::cout << " -> LOADI R" << (int)rd << " <- #" << (int)addr8 << "\\n";
                break;
            case 0xF: // HALT
                halted = true;
                std::cout << " -> HALT\\n";
                return false;
        }
        regs[0] = 0; // Enforce hardwired R0 = 0
        pc++;
        return true;
    }
};

int main() {
    StoredProgramCPU cpu;
    // Program in RAM[0x00..0x04], Data in RAM[0x10..0x12]
    cpu.load_word(0x00, 0x1210); // LOAD  R1, [0x10]
    cpu.load_word(0x01, 0x1411); // LOAD  R2, [0x11]
    cpu.load_word(0x02, 0x3650); // ADD   R3, R1, R2
    cpu.load_word(0x03, 0x2612); // STORE R3, [0x12]
    cpu.load_word(0x04, 0xF000); // HALT
    cpu.load_word(0x10, 25);
    cpu.load_word(0x11, 17);

    while (cpu.step_cycle()) {}
    std::cout << "Verified RAM[0x12] = " << cpu.read_ram(0x12) << " (Expected 42)\\n";
    return 0;
}`,
      compilerNotes:
        'Compile with `g++ -std=c++20 -O2 cpu_fetch_decode_execute_vm.cpp`. Notice how `ram` holds both the executable machine code (`0x00..0x04`) and the integer data (`0x10..0x12`) in a single unified array.',
      annotations: [
        {
          lines: '22-25',
          title: 'FETCH Register Transfers (PC -> MAR -> MDR -> IR)',
          explanation:
            'Models the exact hardware bus steps: latching PC into MAR, reading RAM[MAR] onto the Data Bus into MDR, and latching IR.',
        },
        {
          lines: '28-32',
          title: 'Bitwise Instruction Decoder',
          explanation:
            'Uses shifts and bitmasks (`(ir >> 12) & 0xF`) to mirror how hardware wire-slicing routes instruction fields to the Control Unit and Register File.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Cycle-Logged Stored-Program CPU & Bus Tracer (Python 3)',
      filename: 'stored_program_cpu_vm.py',
      code: `class StoredProgramCPU:
    def __init__(self):
        self.regs = [0] * 8        # R0..R7 (R0 hardwired 0)
        self.ram = [0] * 256       # Unified 256-word RAM
        self.pc = 0
        self.mar = 0
        self.mdr = 0
        self.ir = 0
        self.halted = False

    def step(self) -> bool:
        if self.halted:
            return False

        # Phase 1: FETCH
        self.mar = self.pc & 0xFF
        self.mdr = self.ram[self.mar]
        self.ir = self.mdr

        # Phase 2: DECODE
        opcode = (self.ir >> 12) & 0xF
        rd     = (self.ir >> 9)  & 0x7
        rs1    = (self.ir >> 6)  & 0x7
        rs2    = (self.ir >> 3)  & 0x7
        imm8   = self.ir & 0xFF

        # Phases 3-5: EXECUTE, MEM, WRITEBACK
        if opcode == 0x1:    # LOAD Rd, [imm8]
            self.mar = imm8
            self.mdr = self.ram[self.mar]
            if rd != 0:
                self.regs[rd] = self.mdr
            log = f"LOAD  R{rd}, [0x{imm8:02X}] -> {self.mdr}"
        elif opcode == 0x2:  # STORE Rd, [imm8]
            self.mar = imm8
            self.mdr = self.regs[rd]
            self.ram[self.mar] = self.mdr
            log = f"STORE R{rd} ({self.mdr}) -> [0x{imm8:02X}]"
        elif opcode == 0x3:  # ADD Rd, Rs1, Rs2
            res = (self.regs[rs1] + self.regs[rs2]) & 0xFFFF
            if rd != 0:
                self.regs[rd] = res
            log = f"ADD   R{rd} <- R{rs1} + R{rs2} ({res})"
        elif opcode == 0x4:  # SUB Rd, Rs1, Rs2
            res = (self.regs[rs1] - self.regs[rs2]) & 0xFFFF
            if rd != 0:
                self.regs[rd] = res
            log = f"SUB   R{rd} <- R{rs1} - R{rs2} ({res})"
        elif opcode == 0x5:  # LOADI Rd, #imm8
            if rd != 0:
                self.regs[rd] = imm8
            log = f"LOADI R{rd} <- #{imm8}"
        elif opcode == 0xF:  # HALT
            self.halted = True
            print(f"[PC=0x{self.pc:02X} IR=0x{self.ir:04X}] HALT")
            return False
        else:
            raise ValueError(f"Invalid opcode: 0x{opcode:X}")

        print(f"[PC=0x{self.pc:02X} IR=0x{self.ir:04X}] {log}")
        self.pc = (self.pc + 1) & 0xFF
        return True

if __name__ == "__main__":
    vm = StoredProgramCPU()
    program = [0x1210, 0x1411, 0x3650, 0x2612, 0xF000]
    for i, word in enumerate(program):
        vm.ram[i] = word
    vm.ram[0x10] = 25
    vm.ram[0x11] = 17
    while vm.step():
        pass
    print(f"Final RAM[0x12] = {vm.ram[0x12]}")`,
      compilerNotes:
        'Run with `python3 stored_program_cpu_vm.py`. Observe how `self.mar` and `self.mdr` record both the instruction fetch address/data and the subsequent memory operand address/data.',
      annotations: [
        {
          lines: '15-18',
          title: 'Instruction Fetch Bus Transfer',
          explanation:
            'Transfers `PC` into `MAR`, reads `RAM[MAR]` into `MDR`, and copies `MDR` into `IR`.',
        },
        {
          lines: '28-38',
          title: 'Memory Phase (LOAD vs. STORE)',
          explanation:
            '`LOAD` drives `RAM[MAR] -> MDR -> Reg[Rd]`, whereas `STORE` drives `Reg[Rd] -> MDR -> RAM[MAR]`.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch13-q1',
      number: 1,
      title: 'Address Bus Width & Maximum Addressable Memory',
      category: 'System Buses',
      prompt:
        'A retro microcontroller has a 16-bit **Address Bus** (`W_addr = 16`) connected to byte-addressable RAM. What is the maximum number of KiB (Kilobytes, where `1 KiB = 1,024 bytes = 2^10 bytes`) of RAM that this CPU can directly address?',
      placeholder: 'e.g., 64',
      expectedKeywords: ['64'],
      acceptedAnswers: ['64', '64 KiB', '64 KB', '64KiB'],
      hint1: {
        title: 'Compute 2^16 in Powers of 2',
        nudge:
          'Each unique 16-bit address points to 1 byte. Split 2^16 into 2^6 * 2^10 bytes.',
      },
      hint2: {
        title: 'Convert 2^16 Bytes to KiB',
        skeleton: 'Since 2^10 bytes = 1 KiB, divide 2^16 by 2^10.',
        latex: '\\frac{2^{16}\\text{ bytes}}{2^{10}\\text{ bytes/KiB}} = 2^6\\text{ KiB} = 64\\text{ KiB}',
      },
      fullSolution: {
        explanation:
          'A 16-bit Address Bus generates 2^16 = 65,536 unique byte addresses. Dividing by 1,024 (2^10) bytes per KiB yields 2^6 = 64 KiB of directly addressable memory.',
        latex: '2^{16}\\text{ B} = 65,536\\text{ B} = 64\\text{ KiB}',
        finalValue: '64',
      },
    },
    {
      id: 'ch13-q2',
      number: 2,
      title: 'GPU Memory Bandwidth Calculation (GB/s)',
      category: 'Memory Bandwidth & VFX',
      prompt:
        'A workstation GPU used for DaVinci Resolve 8K grading has a `256-bit` wide GDDR6 **Data Bus** operating at an effective transfer rate of `20 GT/s` (`20 billion transfers per second`). What is its peak memory bandwidth in `GB/s`?',
      placeholder: 'e.g., 640',
      expectedKeywords: ['640'],
      acceptedAnswers: ['640', '640 GB/s', '640.0'],
      hint1: {
        title: 'Convert Bus Width from Bits to Bytes First',
        nudge:
          'There are 8 bits in 1 byte. How many bytes are transferred across a 256-bit Data Bus on every single transfer?',
      },
      hint2: {
        title: 'Apply the Bandwidth Formula',
        skeleton: 'Bytes per transfer = 256 / 8 = 32 bytes. Multiply 32 bytes by 20 GT/s.',
        latex: '\\text{Bandwidth} = \\frac{256\\text{ bits}}{8\\text{ bits/B}} \\times 20\\text{ GT/s} = 32\\text{ B} \\times 20\\text{ GT/s} = 640\\text{ GB/s}',
      },
      fullSolution: {
        explanation:
          'A 256-bit Data Bus transfers 256 / 8 = 32 bytes per transfer. At 20 billion transfers per second (20 GT/s), peak bandwidth is 32 * 20 = 640 GB/s.',
        latex: '32\\text{ B} \\times 20\\text{ GT/s} = 640\\text{ GB/s}',
        finalValue: '640',
      },
    },
    {
      id: 'ch13-q3',
      number: 3,
      title: 'Tracing MAR & MDR During the FETCH Phase',
      category: 'Fetch-Decode-Execute Cycle',
      prompt:
        'Suppose the Program Counter currently holds `PC = 0x03`, and `RAM[0x03]` contains the 16-bit instruction word `0x2612` (`STORE R3, [0x12]`). Immediately after the **FETCH** phase completes (before `MEM` executes), what hexadecimal value is stored inside the **Instruction Register (`IR`)**?',
      placeholder: 'e.g., 0x2612',
      expectedKeywords: ['2612'],
      acceptedAnswers: ['0x2612', '2612'],
      hint1: {
        title: 'What Does FETCH Read From RAM?',
        nudge:
          'During FETCH, MAR receives PC (0x03), and RAM[0x03] is placed on the Data Bus into MDR and latched into IR.',
        labActionLabel: 'Step to PC=0x03 in Preset 1 of the CpuDatapathLab',
      },
      hint2: {
        title: 'Evaluate IR <- RAM[PC]',
        skeleton: 'Since PC = 0x03, FETCH loads RAM[0x03] = 0x2612 into MDR and IR.',
        latex: '\\text{MAR} \\leftarrow \\text{0x03}, \\quad \\text{IR} \\leftarrow \\text{MDR} \\leftarrow \\text{RAM}[\\text{0x03}] = \\text{0x2612}',
      },
      fullSolution: {
        explanation:
          'During the FETCH phase, the CPU copies PC (0x03) into MAR, asserts MemRead=1, and latches the contents of RAM[0x03] (0x2612) through MDR into the Instruction Register (IR).',
        latex: '\\text{IR} = \\text{0x2612}',
        finalValue: '0x2612',
      },
    },
    {
      id: 'ch13-q4',
      number: 4,
      title: 'Tri-State Buffer Bus Contention Prevention',
      category: 'Memory Arrays & Buses',
      prompt:
        'When a RAM bank or register is connected to a shared Data Bus but its `Output Enable` control line is de-asserted (`OE = 0`), what is the standard 4-character name of the electrically disconnected third state (`0`, `1`, or `____`) that prevents bus short-circuits?',
      placeholder: 'e.g., Hi-Z',
      expectedKeywords: ['z'],
      acceptedAnswers: ['hi-z', 'hiz', 'high-z', 'high impedance', 'high-impedance', 'z'],
      hint1: {
        title: 'Recall the Third State of a Tri-State Buffer',
        nudge:
          'When both the PMOS pull-up and NMOS pull-down transistors are turned off, the output pin has extremely high electrical impedance.',
      },
      hint2: {
        title: 'Standard Hardware Abbreviation',
        skeleton: 'It is abbreviated Hi-Z (High-Impedance).',
        latex: '\\text{OE} = 0 \\implies Y = \\text{Hi-Z (High-Impedance)}',
      },
      fullSolution: {
        explanation:
          'When OE = 0, a Tri-State Buffer places its output in the High-Impedance (Hi-Z) state, acting as an open circuit so another device can safely drive 0 or 1 onto the shared Data Bus.',
        latex: '\\text{Hi-Z}',
        finalValue: 'Hi-Z',
      },
    },
    {
      id: 'ch13-q5',
      number: 5,
      title: 'SRAM vs. DRAM Cell Transistor Count',
      category: 'Memory Physics',
      prompt:
        'How many transistors are used in a standard 1-bit **SRAM** cache cell (cross-coupled inverter latch + access transistors) compared to a 1-bit **DRAM** main-memory cell (`1T1C`)? Enter the two integers separated by a comma (format: `6, 1`).',
      placeholder: 'e.g., 6, 1',
      expectedKeywords: ['6', '1'],
      acceptedAnswers: ['6, 1', '6,1', '6 and 1', '6 transistors, 1 transistor'],
      hint1: {
        title: 'Compare 6T Latch vs. 1T1C Trench Capacitor',
        nudge:
          'An SRAM cell uses two CMOS inverters (2 transistors each = 4) plus 2 wordline access transistors. A DRAM cell uses 1 access transistor and 1 capacitor.',
      },
      hint2: {
        title: 'Write the Pair (SRAM, DRAM)',
        skeleton: 'SRAM = 6 transistors; DRAM = 1 transistor.',
        latex: '\\text{SRAM} = 6\\text{T}, \\qquad \\text{DRAM} = 1\\text{T}(+1\\text{C})',
      },
      fullSolution: {
        explanation:
          'Standard CPU cache SRAM uses 6 transistors per bit (6T), whereas main-memory DRAM uses 1 transistor (and 1 capacitor, 1T1C) per bit.',
        latex: '6,\\; 1',
        finalValue: '6, 1',
      },
    },
    {
      id: 'ch13-q6',
      number: 6,
      title: 'Modified Harvard L1 Cache Architecture',
      category: 'Computer Architecture',
      prompt:
        'To overcome the **Von Neumann Bottleneck** (where a single shared memory bus cannot fetch an instruction and load/store a data word on the same clock tick), modern CPUs split their on-die **L1 Cache** into how many separate caches (`L1i` for instructions and `L1d` for data)? Enter the integer (`2`).',
      placeholder: 'Enter an integer',
      expectedKeywords: ['2'],
      acceptedAnswers: ['2', 'two', '2 caches'],
      hint1: {
        title: 'Instruction Cache + Data Cache',
        nudge:
          'One cache services the FETCH stage (PC -> IR) while the other simultaneously services the MEM stage (LOAD/STORE).',
      },
      hint2: {
        title: 'Count the Split L1 Banks',
        skeleton: 'L1 Instruction Cache (L1i) + L1 Data Cache (L1d) = 2 independent L1 caches.',
        latex: '\\text{L1} = \\text{L1i (Instructions)} + \\text{L1d (Data)} \\implies 2',
      },
      fullSolution: {
        explanation:
          'Modern CPUs implement a Modified Harvard Architecture by splitting the L1 cache into 2 separate banks with dedicated buses: the L1 Instruction Cache (L1i) and the L1 Data Cache (L1d).',
        latex: '2',
        finalValue: '2',
      },
    },
  ],
  miniProject: {
    title: 'Logged Fetch-Decode-Execute CPU & RAM Emulator',
    tagline:
      'Build a cycle-logged Stored-Program Virtual Machine with 8 registers, 256 words of unified RAM, and 6 opcodes that traces every MAR, MDR, IR, and bus transfer.',
    overview:
      'In this mini-project, you will implement a complete Stored-Program CPU emulator that loads machine-code instructions and data into a single 256-word RAM array, steps through `FETCH -> DECODE -> EXECUTE -> MEM -> WRITEBACK`, enforces `R0 == 0`, logs every bus transfer, and verifies final memory states.',
    specifications: [
      'Implement a unified `ram[256]` array storing both 16-bit machine instructions and 16-bit data words.',
      'Implement internal CPU registers `PC`, `MAR`, `MDR`, `IR`, and `R0..R7` (with `R0` hardwired to `0`).',
      'Decode 16-bit instructions (`IR[15:12]` = Opcode, `IR[11:9]` = `Rd`, `IR[8:6]` = `Rs1`, `IR[5:3]` = `Rs2`, `IR[7:0]` = `Addr8/Imm8`) supporting `LOAD (0x1)`, `STORE (0x2)`, `ADD (0x3)`, `SUB (0x4)`, `LOADI (0x5)`, and `HALT (0xF)`.',
      'Log each cycle\'s `FETCH` (`MAR`, `MDR`, `IR`) and `EXECUTE/MEM/WB` state transitions and verify the 4 test cases below.',
    ],
    cppStarterCode: `#include <iostream>
#include <array>
#include <cstdint>

struct CPU {
    std::array<uint16_t, 8> R{};
    std::array<uint16_t, 256> RAM{};
    uint8_t PC = 0, MAR = 0;
    uint16_t MDR = 0, IR = 0;
    bool halted = false;

    bool step() {
        if (halted) return false;
        // 1. FETCH
        MAR = PC;
        MDR = RAM[MAR];
        IR  = MDR;

        // 2. DECODE
        uint8_t op  = (IR >> 12) & 0xF;
        uint8_t rd  = (IR >> 9)  & 0x7;
        uint8_t rs1 = (IR >> 6)  & 0x7;
        uint8_t rs2 = (IR >> 3)  & 0x7;
        uint8_t imm = IR & 0xFF;

        // 3-5. EXECUTE / MEM / WB
        if (op == 0x1) { MAR = imm; MDR = RAM[MAR]; if (rd) R[rd] = MDR; }
        else if (op == 0x2) { MAR = imm; MDR = R[rd]; RAM[MAR] = MDR; }
        else if (op == 0x3) { if (rd) R[rd] = R[rs1] + R[rs2]; }
        else if (op == 0x4) { if (rd) R[rd] = R[rs1] - R[rs2]; }
        else if (op == 0x5) { if (rd) R[rd] = imm; }
        else if (op == 0xF) { halted = true; return false; }

        R[0] = 0;
        PC++;
        return true;
    }
};

int main() {
    CPU cpu;
    cpu.RAM[0] = 0x1210; // LOAD R1, [0x10]
    cpu.RAM[1] = 0x1411; // LOAD R2, [0x11]
    cpu.RAM[2] = 0x3650; // ADD  R3, R1, R2
    cpu.RAM[3] = 0x2612; // STORE R3, [0x12]
    cpu.RAM[4] = 0xF000; // HALT
    cpu.RAM[0x10] = 25;
    cpu.RAM[0x11] = 17;
    while (cpu.step()) {}
    std::cout << "RAM[0x12] = " << cpu.RAM[0x12] << " (Expected 42)\\n";
    return 0;
}`,
    pythonStarterCode: `class CPU:
    def __init__(self):
        self.R = [0] * 8
        self.RAM = [0] * 256
        self.PC = 0
        self.MAR = 0
        self.MDR = 0
        self.IR = 0
        self.halted = False

    def step(self) -> bool:
        if self.halted:
            return False
        self.MAR = self.PC
        self.MDR = self.RAM[self.MAR]
        self.IR = self.MDR

        op  = (self.IR >> 12) & 0xF
        rd  = (self.IR >> 9)  & 0x7
        rs1 = (self.IR >> 6)  & 0x7
        rs2 = (self.IR >> 3)  & 0x7
        imm = self.IR & 0xFF

        if op == 0x1:
            self.MAR = imm
            self.MDR = self.RAM[self.MAR]
            if rd != 0: self.R[rd] = self.MDR
        elif op == 0x2:
            self.MAR = imm
            self.MDR = self.R[rd]
            self.RAM[self.MAR] = self.MDR
        elif op == 0x3:
            if rd != 0: self.R[rd] = (self.R[rs1] + self.R[rs2]) & 0xFFFF
        elif op == 0x4:
            if rd != 0: self.R[rd] = (self.R[rs1] - self.R[rs2]) & 0xFFFF
        elif op == 0x5:
            if rd != 0: self.R[rd] = imm
        elif op == 0xF:
            self.halted = True
            return False

        self.R[0] = 0
        self.PC = (self.PC + 1) & 0xFF
        return True

cpu = CPU()
for idx, w in enumerate([0x1210, 0x1411, 0x3650, 0x2612, 0xF000]):
    cpu.RAM[idx] = w
cpu.RAM[0x10], cpu.RAM[0x11] = 25, 17
while cpu.step():
    pass
print("RAM[0x12] =", cpu.RAM[0x12])`,
    testCases: [
      {
        id: 'ch13-tc1',
        input: 'Preset 1 (Load & Add): RAM[0x10]=25, RAM[0x11]=17; Program=[0x1210, 0x1411, 0x3650, 0x2612, 0xF000]',
        expectedOutput: 'R1=25, R2=17, R3=42, RAM[0x12]=42, Halted at PC=0x04',
        rationale:
          'Verifies full Fetch-Decode-Execute-Mem-WB cycle across LOAD, ADD, STORE, and HALT.',
      },
      {
        id: 'ch13-tc2',
        input: 'Preset 2 (In-Place Increment): RAM[0x14]=99; Program=[0x1214, 0x5401, 0x3250, 0x2214, 0xF000]',
        expectedOutput: 'RAM[0x14]=100, R1=100, R2=1',
        rationale:
          'Verifies reading a RAM address into a register, incrementing via ALU, and writing back to the same RAM address.',
      },
      {
        id: 'ch13-tc3',
        input: 'Hardwired R0 Protection: Execute LOADI R0, #255 (0x50FF)',
        expectedOutput: 'R0 = 0 (write discarded)',
        rationale:
          'Verifies that R0 remains hardwired to 0 even when targeted as destination Rd = 0.',
      },
      {
        id: 'ch13-tc4',
        input: 'Decode Inspection on IR = 0x4A98 (SUB R5, R2, R3)',
        expectedOutput: 'Opcode = 0x4 (SUB), Rd = 5, Rs1 = 2, Rs2 = 3',
        rationale:
          'Verifies accurate bitwise extraction of all four instruction bit fields.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch13-chk1',
        label: 'Explicit MAR & MDR Transfers in FETCH and MEM',
        verificationDetail:
          'Confirm both instruction fetches and LOAD/STORE operations route addresses through MAR and data through MDR.',
      },
      {
        id: 'ch13-chk2',
        label: 'Bitwise Instruction Field Slicing',
        verificationDetail:
          'Confirm Opcode, Rd, Rs1, Rs2, and Imm8 are extracted using right shifts and bitwise AND masks.',
      },
      {
        id: 'ch13-chk3',
        label: 'Unified Von Neumann RAM Array',
        verificationDetail:
          'Confirm instructions and data reside in the exact same `RAM` array, differentiated only by phase (`FETCH` vs. `MEM`).',
      },
      {
        id: 'ch13-chk4',
        label: 'Clean Halt & PC Progression',
        verificationDetail:
          'Confirm PC advances by 1 word after each non-halting instruction and stops cleanly on Opcode 0xF.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 13 Boss Gate: The Stored-Program & Bus Architect',
    examinerPersona:
      'You are Chief Systems Architect Dr. Neumann. You test whether the student truly understands how Address, Data, and Control buses operate with Tri-State Buffers, how SRAM (6T) and DRAM (1T1C) differ in silicon, how to compute addressable RAM and memory bandwidth in GB/s, and how `PC`, `MAR`, `MDR`, and `IR` step through the Fetch-Decode-Execute cycle.',
    syllabusTopics: [
      'Von Neumann (unified memory & bus bottleneck) vs. Modified Harvard Architecture (split L1i and L1d caches)',
      'SRAM (6-transistor bistable latch cells) vs. DRAM (1-transistor + 1-capacitor cells requiring destructive-read recharge & periodic refresh)',
      'Memory array organization ($2^k \\times m$), row/column address decoders, and Tri-State Buffers (`0`, `1`, `Hi-Z`) preventing bus contention',
      'Address Bus capacity ($2^{W_{\\text{addr}}}$) and Data Bus peak memory bandwidth ($\\text{Width in Bytes} \\times \\text{Transfer Rate}$)',
      'Binary instruction encoding (Opcode, Rd, Rs1, Rs2, Address/Immediate fields)',
      'Step-by-step register transfers (`PC`, `MAR`, `MDR`, `IR`, Control Unit, Register File, ALU) across `FETCH -> DECODE -> EXECUTE -> MEM -> WRITEBACK`',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask a deep conceptual question comparing **6T SRAM vs. 1T1C DRAM** (why SRAM is used for L1/L2/L3 caches while DRAM is used for main RAM and why DRAM needs refresh cycles), OR explaining how **Tri-State Buffers (`Hi-Z`)** prevent bus short-circuits when multiple devices share the Data Bus.',
      q2CalculationFocus:
        'Give an unseen Address Bus width (e.g., 36-bit or 44-bit) AND an unseen Data Bus configuration (e.g., 128-bit or 384-bit at a specific GT/s rate) and ask the student to compute both the maximum addressable memory (in GiB/TiB) and peak memory bandwidth (in GB/s).',
      q3AppliedScenarioFocus:
        'Provide a short unseen 2- or 3-instruction sequence (`LOAD`, `ADD`/`SUB`, `STORE`) with initial `PC` and `RAM` values, and ask the student to trace the exact roles and values of `MAR`, `MDR`, `IR`, and the destination register across `FETCH`, `DECODE`, `EXECUTE`, `MEM`, and `WRITEBACK`.',
    },
    gradingRubric: [
      'Award full credit on Q1 if the student clearly explains 6T bistable latch vs. 1T1C capacitor leakage/refresh OR explains High-Impedance (`Hi-Z`) open-circuit isolation against bus contention.',
      'Award full credit on Q2 if both $2^{W_{\\text{addr}}}$ capacity and $\\frac{W_{\\text{data}}}{8} \\times R$ bandwidth in GB/s are calculated accurately.',
      'Award full credit on Q3 if the student accurately traces `PC -> MAR -> MDR -> IR` during `FETCH` and the subsequent ALU/`MAR`/`MDR` updates during `EXECUTE`/`MEM`/`WRITEBACK`.',
    ],
  },
};
