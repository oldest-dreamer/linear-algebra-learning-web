import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  HelpCircle,
  Cpu,
  HardDrive,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  Lock,
  Layers,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface OsVirtualMemoryLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type ProcessId = 'procA' | 'procB';
type AccessOp = 'READ' | 'WRITE' | 'EXEC';
type ScenarioPresetId =
  | 'tlb_hit'
  | 'tlb_miss_walk'
  | 'page_fault_swap'
  | 'sigsegv_perm'
  | 'process_isolation';

interface PageTableEntry {
  vpn: number;
  valid: boolean;
  dirty: boolean;
  pfn: number | null;
  swapSlot: string | null;
  perms: 'R-X' | 'RW-' | 'R--' | 'RWX';
  userAccessible: boolean;
  regionLabel: string;
}

interface TlbEntry {
  asid: ProcessId;
  vpn: number;
  pfn: number;
  perms: 'R-X' | 'RW-' | 'R--' | 'RWX';
  userAccessible: boolean;
  lruAge: number;
}

const INITIAL_PAGE_TABLES: Record<ProcessId, PageTableEntry[]> = {
  procA: [
    {
      vpn: 0x0,
      valid: true,
      dirty: false,
      pfn: 0x04,
      swapSlot: null,
      perms: 'R-X',
      userAccessible: true,
      regionLabel: '.text (Browser Code)',
    },
    {
      vpn: 0x1,
      valid: true,
      dirty: false,
      pfn: 0x07,
      swapSlot: null,
      perms: 'R--',
      userAccessible: true,
      regionLabel: '.rodata (Constants)',
    },
    {
      vpn: 0x2,
      valid: true,
      dirty: true,
      pfn: 0x0b,
      swapSlot: null,
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'Heap (DOM Nodes)',
    },
    {
      vpn: 0x3,
      valid: true,
      dirty: false,
      pfn: 0x0e,
      swapSlot: null,
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'Heap (JS Tab Array)',
    },
    {
      vpn: 0x4,
      valid: false,
      dirty: false,
      pfn: null,
      swapSlot: 'SSD_BLK_92',
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'Swapped-Out Tab Cache',
    },
    {
      vpn: 0x5,
      valid: true,
      dirty: true,
      pfn: 0x12,
      swapSlot: null,
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'User Stack (Frame)',
    },
    {
      vpn: 0x6,
      valid: false,
      dirty: false,
      pfn: null,
      swapSlot: 'SSD_BLK_105',
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'mmap() Media Buffer',
    },
    {
      vpn: 0x7,
      valid: true,
      dirty: false,
      pfn: 0x01,
      swapSlot: null,
      perms: 'RWX',
      userAccessible: false,
      regionLabel: 'OS Kernel Page (S-Mode Only)',
    },
  ],
  procB: [
    {
      vpn: 0x0,
      valid: true,
      dirty: false,
      pfn: 0x09,
      swapSlot: null,
      perms: 'R-X',
      userAccessible: true,
      regionLabel: '.text (DaVinci Engine)',
    },
    {
      vpn: 0x1,
      valid: true,
      dirty: false,
      pfn: 0x0c,
      swapSlot: null,
      perms: 'R--',
      userAccessible: true,
      regionLabel: '.rodata (3D LUTs)',
    },
    {
      vpn: 0x2,
      valid: true,
      dirty: true,
      pfn: 0x15,
      swapSlot: null,
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'Heap (4K Timeline Frame)',
    },
    {
      vpn: 0x3,
      valid: true,
      dirty: true,
      pfn: 0x18,
      swapSlot: null,
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'Node Graph Scratch',
    },
    {
      vpn: 0x4,
      valid: false,
      dirty: false,
      pfn: null,
      swapSlot: 'SSD_BLK_401',
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'Swapped-Out RAM Preview',
    },
    {
      vpn: 0x5,
      valid: true,
      dirty: true,
      pfn: 0x1a,
      swapSlot: null,
      perms: 'RW-',
      userAccessible: true,
      regionLabel: 'User Stack',
    },
    {
      vpn: 0x6,
      valid: true,
      dirty: false,
      pfn: 0x1d,
      swapSlot: null,
      perms: 'R--',
      userAccessible: true,
      regionLabel: 'mmap() ProRes 4K Clip',
    },
    {
      vpn: 0x7,
      valid: true,
      dirty: false,
      pfn: 0x01,
      swapSlot: null,
      perms: 'RWX',
      userAccessible: false,
      regionLabel: 'OS Kernel Page (S-Mode Only)',
    },
  ],
};

const INITIAL_TLB: TlbEntry[] = [
  { asid: 'procA', vpn: 0x0, pfn: 0x04, perms: 'R-X', userAccessible: true, lruAge: 2 },
  { asid: 'procA', vpn: 0x2, pfn: 0x0b, perms: 'RW-', userAccessible: true, lruAge: 0 },
  { asid: 'procB', vpn: 0x2, pfn: 0x15, perms: 'RW-', userAccessible: true, lruAge: 1 },
  { asid: 'procA', vpn: 0x5, pfn: 0x12, perms: 'RW-', userAccessible: true, lruAge: 3 },
];

interface TrapTimelineStep {
  step: number;
  mode: 'USER' | 'KERNEL';
  title: string;
  registerState: string;
  detail: string;
}

const SYSCALL_STEPS: TrapTimelineStep[] = [
  {
    step: 1,
    mode: 'USER',
    title: '1. User Application Prepares write(fd=1, buf, len=64)',
    registerState: 'Mode=U (Ring 3) | a7/rax = 64 (SYS_write) | a0=1, a1=0x204A, a2=64',
    detail:
      'User process cannot touch the NVMe SSD or display hardware directly. It loads the syscall ID and arguments into ABI registers.',
  },
  {
    step: 2,
    mode: 'USER',
    title: '2. Execute Synchronous Trap Instruction (ecall / syscall)',
    registerState: 'Instruction = ecall | sepc <- PC + 4 | sstatus.SPP <- U-Mode',
    detail:
      'The CPU pipeline halts user instruction fetch, saves the return PC into sepc/rcx, and consults the stvec/LSTAR trap vector.',
  },
  {
    step: 3,
    mode: 'KERNEL',
    title: '3. Privilege Elevation to Kernel Mode & Kernel Stack Switch',
    registerState: 'Mode=S (Ring 0) | PC <- stvec (0xFFFF8000) | SP <- KernelStack',
    detail:
      'Hardware elevates privilege bit to Supervisor/Ring-0 and switches SP away from the untrusted user stack to the per-process Kernel Stack.',
  },
  {
    step: 4,
    mode: 'KERNEL',
    title: '4. OS Kernel Validates User Pointer & Dispatches VFS/Driver',
    registerState: 'Mode=S (Ring 0) | copy_from_user(0x204A) | VFS -> TTY/NVMe Driver',
    detail:
      'The kernel verifies that virtual address 0x204A belongs to User space (preventing kernel memory exploits) and performs the I/O operation.',
  },
  {
    step: 5,
    mode: 'KERNEL',
    title: '5. Write Return Value (a0/rax = 64) & Execute sret / sysret',
    registerState: 'Mode=S -> U | a0/rax = 64 (bytes written) | PC <- sepc',
    detail:
      'The kernel restores saved user registers, places the return code in a0/rax, and executes sret/sysret to drop privilege back to User Mode.',
  },
  {
    step: 6,
    mode: 'USER',
    title: '6. User Process Resumes at PC + 4 with Zero Privilege Leak',
    registerState: 'Mode=U (Ring 3) | PC = Next User Instruction | Return = 64',
    detail:
      'User code continues execution seamlessly without ever having direct access to physical I/O or other processes.',
  },
];

const CONTEXT_SWITCH_STEPS: TrapTimelineStep[] = [
  {
    step: 1,
    mode: 'USER',
    title: '1. Process A (Browser) Running in User Mode; Hardware Timer Fires!',
    registerState: 'Proc=A | Mode=U | CR3/satp=0x1000 | Timer IRQ #32 Asserted',
    detail:
      'Every 1–4 ms, the hardware APIC/CLINT timer raises an asynchronous interrupt so no single while(1) loop can freeze the OS.',
  },
  {
    step: 2,
    mode: 'KERNEL',
    title: '2. CPU Traps to Kernel Timer ISR & Saves Process A Registers to PCB_A',
    registerState: 'Mode=S (Ring 0) | PCB_A.regs <- [x1..x31, PC, SP] | PCB_A.state = READY',
    detail:
      'The OS kernel saves Process A’s exact architectural state (general registers, PC, stack pointer) into Process A’s Process Control Block (PCB).',
  },
  {
    step: 3,
    mode: 'KERNEL',
    title: '3. OS Scheduler (CFS / Round-Robin) Selects Process B (Video Editor)',
    registerState: 'Mode=S (Ring 0) | next_proc = Process B (PID 204) | PCB_B.state = RUNNING',
    detail:
      'The kernel scheduler picks the next runnable process with the lowest virtual runtime (vruntime) from the red-black runqueue.',
  },
  {
    step: 4,
    mode: 'KERNEL',
    title: '4. Swap Page Table Base Register (CR3 / satp <- 0x8000) & Update ASID/TLB',
    registerState: 'Mode=S (Ring 0) | CR3/satp <- 0x8000 (Proc B Page Table) | ASID = B',
    detail:
      'Writing CR3/satp instantly remaps the entire virtual address space to Process B’s physical frames! Non-ASID TLB entries are flushed.',
  },
  {
    step: 5,
    mode: 'KERNEL',
    title: '5. Restore Process B Registers from PCB_B & Execute sret / iretq',
    registerState: 'Mode=S -> U | [x1..x31, PC, SP] <- PCB_B.regs | sret',
    detail:
      'The kernel loads Process B’s saved registers and program counter from PCB_B and returns from the interrupt.',
  },
  {
    step: 6,
    mode: 'USER',
    title: '6. Process B (Video Editor) Runs in User Mode with Isolated Virtual RAM',
    registerState: 'Proc=B | Mode=U | CR3/satp=0x8000 | Virtual 0x204A -> PFN 0x15',
    detail:
      'Process B resumes right where it left off, completely unaware it was paused for millions of clock cycles.',
  },
];

export const OsVirtualMemoryLab: React.FC<OsVirtualMemoryLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'mmu_tlb' | 'syscall_switch'>('mmu_tlb');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1 State: MMU, TLB & Page Table Simulator
  const [activeProc, setActiveProc] = useState<ProcessId>('procA');
  const [virtualAddr, setVirtualAddr] = useState<number>(0x204a);
  const [accessOp, setAccessOp] = useState<AccessOp>('READ');
  const [activePreset, setActivePreset] = useState<ScenarioPresetId>('tlb_hit');
  const [pageTables, setPageTables] =
    useState<Record<ProcessId, PageTableEntry[]>>(INITIAL_PAGE_TABLES);
  const [tlb, setTlb] = useState<TlbEntry[]>(INITIAL_TLB);
  const [nextFreePfn, setNextFreePfn] = useState<number>(0x1e);
  const [lastTranslationNote, setLastTranslationNote] = useState<string>(
    'Preset 1 loaded: VPN 0x2 is cached in TLB Entry #1 -> 1-Cycle Fast TLB Hit!'
  );

  // Tab 2 State: Syscall vs. Context Switch Timeline
  const [trapScenario, setTrapScenario] = useState<'syscall' | 'context_switch'>('syscall');
  const [trapStep, setTrapStep] = useState<number>(1);
  const [isTrapPlaying, setIsTrapPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Extract 4-bit VPN (bits 15..12) and 12-bit Page Offset (bits 11..0) for 4 KB (4096 B) pages
  const vpn = (virtualAddr >> 12) & 0x7; // clamp to 0..7 for our 8-page table
  const pageOffset = virtualAddr & 0xfff;
  const clampedVAddr = (vpn << 12) | pageOffset;

  const currentPte = pageTables[activeProc][vpn];
  const matchingTlbIdx = tlb.findIndex(
    (entry) => entry.asid === activeProc && entry.vpn === vpn
  );
  const isTlbHit = matchingTlbIdx !== -1 && currentPte.valid;

  // Check permissions
  const hasPermissionFault = (() => {
    if (!currentPte.userAccessible) return true; // Kernel page accessed from User Mode
    if (accessOp === 'WRITE' && !currentPte.perms.includes('W')) return true;
    if (accessOp === 'EXEC' && !currentPte.perms.includes('X')) return true;
    return false;
  })();

  const isPageFault = !currentPte.valid;
  const resolvedPfn = currentPte.pfn ?? 0x00;
  const physicalAddr = (resolvedPfn << 12) | pageOffset;

  const translationOutcome = hasPermissionFault
    ? 'SIGSEGV (Permission Fault -> Kernel Trap!)'
    : isPageFault
    ? 'PAGE FAULT (Valid=0 -> OS Disk Swap-In Required!)'
    : isTlbHit
    ? 'FAST TLB HIT (~1 Cycle)'
    : 'TLB MISS -> PAGE TABLE WALK (~40 Cycles)';

  const latencyCycles = hasPermissionFault
    ? 500
    : isPageFault
    ? 10000000
    : isTlbHit
    ? 1
    : 40;

  // Apply 1-Click Scenario Presets
  const applyPreset = (preset: ScenarioPresetId) => {
    setActivePreset(preset);
    if (preset === 'tlb_hit') {
      setActiveProc('procA');
      setVirtualAddr(0x204a);
      setAccessOp('READ');
      setLastTranslationNote(
        'Fast TLB Hit: Process A Virtual 0x204A -> VPN 0x2 hits in TLB -> PFN 0x0B -> Physical 0x0B04A in 1 cycle!'
      );
    } else if (preset === 'tlb_miss_walk') {
      setActiveProc('procA');
      setVirtualAddr(0x3180);
      setAccessOp('READ');
      setLastTranslationNote(
        'TLB Miss -> Hardware MMU walks Process A Page Table (CR3=0x1000) at index VPN=0x3 -> finds PFN 0x0E (~40 cycles).'
      );
    } else if (preset === 'page_fault_swap') {
      setActiveProc('procA');
      setVirtualAddr(0x42c0);
      setAccessOp('READ');
      setLastTranslationNote(
        'Page Fault (Valid = 0)! VPN 0x4 currently lives on NVMe Swap (SSD_BLK_92). Click "Resolve Page Fault / Update TLB" to swap it into RAM!'
      );
    } else if (preset === 'sigsegv_perm') {
      setActiveProc('procA');
      setVirtualAddr(0x0104);
      setAccessOp('WRITE');
      setLastTranslationNote(
        'Permission Violation (SIGSEGV)! VPN 0x0 (.text code segment) has permissions R-X (Read/Execute only). Writing triggers a protection fault!'
      );
    } else if (preset === 'process_isolation') {
      const nextProc: ProcessId = activeProc === 'procA' ? 'procB' : 'procA';
      setActiveProc(nextProc);
      setVirtualAddr(0x204a);
      setAccessOp('READ');
      setLastTranslationNote(
        `Process Isolation: Both Process A and Process B access the EXACT same Virtual Address 0x204A (VPN 0x2, Offset 0x04A), but Process A maps to PFN 0x0B while Process B maps to PFN 0x15!`
      );
    }
  };

  // Interactive Action: Resolve Page Fault (Swap-In from SSD) or Fill TLB on Miss
  const handleExecuteMmuStep = () => {
    if (hasPermissionFault) {
      setLastTranslationNote(
        `OS Kernel sent SIGSEGV (Segmentation Fault) to ${
          activeProc === 'procA' ? 'Process A' : 'Process B'
        }: Illegal ${accessOp} on ${
          !currentPte.userAccessible ? 'Kernel-Only (U=0)' : currentPte.perms
        } page VPN 0x${vpn}!`
      );
      return;
    }

    if (isPageFault) {
      const allocatedPfn = nextFreePfn;
      setNextFreePfn((p) => p + 1);
      setPageTables((prev) => {
        const updatedList = prev[activeProc].map((entry) =>
          entry.vpn === vpn
            ? {
                ...entry,
                valid: true,
                dirty: accessOp === 'WRITE',
                pfn: allocatedPfn,
              }
            : entry
        );
        return { ...prev, [activeProc]: updatedList };
      });
      // Also insert into TLB
      setTlb((prev) => {
        const aged = prev.map((e) => ({ ...e, lruAge: e.lruAge + 1 }));
        aged.sort((a, b) => a.lruAge - b.lruAge);
        const kept = aged.slice(0, 3);
        return [
          {
            asid: activeProc,
            vpn,
            pfn: allocatedPfn,
            perms: currentPte.perms,
            userAccessible: currentPte.userAccessible,
            lruAge: 0,
          },
          ...kept,
        ];
      });
      setLastTranslationNote(
        `OS Page-Fault Handler swapped ${currentPte.swapSlot} from SSD into Physical Frame PFN 0x${allocatedPfn
          .toString(16)
          .toUpperCase()
          .padStart(2, '0')}, set Valid=1, loaded TLB, and restarted the instruction!`
      );
      return;
    }

    if (!isTlbHit && currentPte.pfn !== null) {
      const pfnVal = currentPte.pfn;
      setTlb((prev) => {
        const aged = prev.map((e) => ({ ...e, lruAge: e.lruAge + 1 }));
        aged.sort((a, b) => a.lruAge - b.lruAge);
        const kept = aged.slice(0, 3);
        return [
          {
            asid: activeProc,
            vpn,
            pfn: pfnVal,
            perms: currentPte.perms,
            userAccessible: currentPte.userAccessible,
            lruAge: 0,
          },
          ...kept,
        ];
      });
      setLastTranslationNote(
        `MMU Hardware Page Table Walk completed: cached [ASID=${activeProc}, VPN=0x${vpn} -> PFN=0x${pfnVal
          .toString(16)
          .toUpperCase()
          .padStart(2, '0')}] into TLB!`
      );
      return;
    }

    setLastTranslationNote(
      `Fast 1-Cycle TLB Hit verified: Virtual 0x${clampedVAddr
        .toString(16)
        .toUpperCase()
        .padStart(4, '0')} -> Physical 0x${physicalAddr
        .toString(16)
        .toUpperCase()
        .padStart(5, '0')} (Offset 0x${pageOffset
        .toString(16)
        .toUpperCase()
        .padStart(3, '0')} unchanged!).`
    );
  };

  // Reset Page Tables & TLB
  const handleResetMmu = () => {
    setPageTables(INITIAL_PAGE_TABLES);
    setTlb(INITIAL_TLB);
    setNextFreePfn(0x1e);
    applyPreset('tlb_hit');
  };

  // Auto-play for Tab 2 Timeline
  const activeTimeline =
    trapScenario === 'syscall' ? SYSCALL_STEPS : CONTEXT_SWITCH_STEPS;

  useEffect(() => {
    if (!isTrapPlaying) return;
    const timer = window.setInterval(() => {
      setTrapStep((prev) => {
        if (prev >= activeTimeline.length) {
          setIsTrapPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => window.clearInterval(timer);
  }, [isTrapPlaying, activeTimeline.length]);

  // Report state to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'mmu_tlb') {
      onStateChange(
        `OsVirtualMemoryLab[Tab1]: Proc=${activeProc}, VAddr=0x${clampedVAddr
          .toString(16)
          .toUpperCase()
          .padStart(4, '0')} [VPN=0x${vpn}|Offset=0x${pageOffset
          .toString(16)
          .toUpperCase()
          .padStart(3, '0')}], Op=${accessOp}, Outcome=${translationOutcome}, PAddr=${
          !isPageFault && !hasPermissionFault
            ? `0x${physicalAddr.toString(16).toUpperCase().padStart(5, '0')}`
            : 'TRAPPED'
        }`
      );
    } else {
      const curr = activeTimeline[trapStep - 1];
      onStateChange(
        `OsVirtualMemoryLab[Tab2]: Scenario=${trapScenario}, Step=${trapStep}/${activeTimeline.length} (${curr.mode} Mode: ${curr.title})`
      );
    }
  }, [
    activeTab,
    activeProc,
    clampedVAddr,
    vpn,
    pageOffset,
    accessOp,
    translationOutcome,
    isPageFault,
    hasPermissionFault,
    physicalAddr,
    trapScenario,
    trapStep,
    activeTimeline,
    onStateChange,
  ]);

  const vpnBinary = vpn.toString(2).padStart(4, '0');
  const offsetBinary = pageOffset.toString(2).padStart(12, '0');
  const pfnBinary = resolvedPfn.toString(2).padStart(8, '0');

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
            <Cpu className="w-4 h-4" />
            <span>INTERACTIVE SYSTEMS LAB · CH. 31 OS PROCESSES, SYSCALLS & VIRTUAL MEMORY</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            MMU Virtual-to-Physical Address Translator (TLB + Page Table) & Syscall/Context-Switch Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('mmu_tlb')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'mmu_tlb'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 1: MMU [VPN | Offset], TLB & Page Faults
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('syscall_switch')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'syscall_switch'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 2: Syscall Trap & Context Switch Timeline
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHints((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHints ? 'Hide MMU Formulas' : 'Hint Overlay'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: VIRTUAL-TO-PHYSICAL ADDRESS TRANSLATION (TLB + PAGE TABLE)
         ==================================================================== */}
      {activeTab === 'mmu_tlb' && (
        <div className="space-y-5">
          {/* 1-Click Scenario Presets Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'tlb_hit', label: '1. Fast TLB Hit (~1 cyc)' },
                  { id: 'tlb_miss_walk', label: '2. TLB Miss → Page Walk (~40 cyc)' },
                  { id: 'page_fault_swap', label: '3. Page Fault (Disk Swap-In)' },
                  { id: 'sigsegv_perm', label: '4. SIGSEGV Permission Trap' },
                  { id: 'process_isolation', label: '5. Process A ↔ B Isolation (0x204A)' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                    activePreset === p.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExecuteMmuStep}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-mono font-bold transition-colors"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>
                  {isPageFault
                    ? 'Swap-In Page From SSD & Retry'
                    : !isTlbHit && !hasPermissionFault
                    ? 'Walk Page Table & Fill TLB'
                    : 'Execute MMU Translation'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleResetMmu}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Process Selector, Virtual Page Selector & Operation Mode */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Active Process Selector */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="text-[11px] font-mono text-slate-400">
                ACTIVE PROCESS & PAGE TABLE BASE (CR3 / satp)
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveProc('procA')}
                  className={`p-2 rounded-lg text-left font-mono text-xs border transition-colors ${
                    activeProc === 'procA'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div>Process A: Browser</div>
                  <div className="text-[10px] text-sky-400">CR3 = 0x1000</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveProc('procB')}
                  className={`p-2 rounded-lg text-left font-mono text-xs border transition-colors ${
                    activeProc === 'procB'
                      ? 'bg-purple-500/20 border-purple-400 text-purple-200 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div>Process B: DaVinci</div>
                  <div className="text-[10px] text-purple-400">CR3 = 0x8000</div>
                </button>
              </div>
            </div>

            {/* Virtual Page (VPN) & Offset Selector */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>SELECT VIRTUAL PAGE (VPN 0x0..0x7)</span>
                <span className="text-sky-400">4 KB Page (12-bit Offset)</span>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVirtualAddr((v << 12) | pageOffset)}
                    className={`py-1.5 rounded text-xs font-mono font-bold border ${
                      vpn === v
                        ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Access Operation Selector (READ / WRITE / EXEC) */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="text-[11px] font-mono text-slate-400">
                CPU MEMORY ACCESS TYPE (U-MODE / RING 3)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['READ', 'WRITE', 'EXEC'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setAccessOp(op)}
                    className={`py-2 rounded-lg text-xs font-mono font-semibold border ${
                      accessOp === op
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Visual Binary Address Slicer: Virtual [VPN | Offset] ---> Physical [PFN | Offset] */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 items-center font-mono text-xs">
              {/* Virtual Address Box */}
              <div className="lg:col-span-5 p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    VIRTUAL ADDRESS (16-Bit Scaled / 4 KB Page):{' '}
                    <strong className="text-sky-400">
                      0x{clampedVAddr.toString(16).toUpperCase().padStart(4, '0')}
                    </strong>
                  </span>
                  <span>{currentPte.regionLabel}</span>
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-4 p-2 rounded-lg bg-amber-500/15 border border-amber-500/40">
                    <div className="text-[10px] text-amber-300 font-semibold">
                      VPN (4b): 0x{vpn.toString(16).toUpperCase()}
                    </div>
                    <div className="text-sm font-bold text-amber-200 tracking-widest mt-0.5">
                      {vpnBinary}
                    </div>
                  </div>
                  <div className="col-span-8 p-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40">
                    <div className="text-[10px] text-emerald-300 font-semibold">
                      PAGE OFFSET (12b): 0x{pageOffset.toString(16).toUpperCase().padStart(3, '0')}
                    </div>
                    <div className="text-sm font-bold text-emerald-200 tracking-widest mt-0.5">
                      {offsetBinary}
                    </div>
                  </div>
                </div>
              </div>

              {/* Arrow + MMU Outcome Badge */}
              <div className="lg:col-span-1 flex flex-col items-center justify-center text-center">
                <ArrowRight className="w-6 h-6 text-sky-400" />
                <span className="text-[10px] text-slate-400 mt-1">MMU</span>
              </div>

              {/* Physical Address Box */}
              <div className="lg:col-span-5 p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    PHYSICAL RAM ADDRESS:{' '}
                    <strong
                      className={
                        hasPermissionFault || isPageFault ? 'text-rose-400' : 'text-emerald-400'
                      }
                    >
                      {hasPermissionFault
                        ? 'TRAPPED (SIGSEGV)'
                        : isPageFault
                        ? `ON DISK (${currentPte.swapSlot})`
                        : `0x${physicalAddr.toString(16).toUpperCase().padStart(5, '0')}`}
                    </strong>
                  </span>
                  <span>Latency: ~{latencyCycles.toLocaleString()} cyc</span>
                </div>

                <div className="grid grid-cols-12 gap-2">
                  <div
                    className={`col-span-5 p-2 rounded-lg border ${
                      hasPermissionFault || isPageFault
                        ? 'bg-rose-500/15 border-rose-500/40'
                        : 'bg-sky-500/15 border-sky-500/40'
                    }`}
                  >
                    <div className="text-[10px] text-sky-300 font-semibold">
                      PFN (8b):{' '}
                      {isPageFault
                        ? 'SWAP'
                        : `0x${resolvedPfn.toString(16).toUpperCase().padStart(2, '0')}`}
                    </div>
                    <div className="text-sm font-bold text-sky-200 tracking-widest mt-0.5">
                      {isPageFault ? '--------' : pfnBinary}
                    </div>
                  </div>
                  <div className="col-span-7 p-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40">
                    <div className="text-[10px] text-emerald-300 font-semibold">
                      IDENTICAL OFFSET (12b): 0x
                      {pageOffset.toString(16).toUpperCase().padStart(3, '0')}
                    </div>
                    <div className="text-sm font-bold text-emerald-200 tracking-widest mt-0.5">
                      {offsetBinary}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Status Banner */}
            <div
              className={`p-3 rounded-lg border text-xs font-mono flex flex-wrap items-center justify-between gap-2 ${
                hasPermissionFault || isPageFault
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : isTlbHit
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {hasPermissionFault || isPageFault ? (
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <span>{lastTranslationNote}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-950/80 font-bold">
                {translationOutcome}
              </span>
            </div>
          </div>

          {/* Side-by-Side: 4-Entry LRU TLB Cache & Process Page Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* 4-Entry LRU TLB */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono font-bold text-slate-200">
                  1. HARDWARE TLB CACHE (4-Entry Fully-Assoc LRU)
                </h4>
                <span className="text-[11px] font-mono text-sky-400">~1 Cycle Hit</span>
              </div>
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                    <th className="py-1.5 px-2">ASID</th>
                    <th className="py-1.5 px-2">VPN</th>
                    <th className="py-1.5 px-2">PFN</th>
                    <th className="py-1.5 px-2">Perms</th>
                    <th className="py-1.5 px-2">LRU</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {tlb.map((entry, idx) => {
                    const isMatched =
                      entry.asid === activeProc && entry.vpn === vpn && currentPte.valid;
                    return (
                      <tr
                        key={idx}
                        className={
                          isMatched
                            ? 'bg-emerald-500/20 text-emerald-200 font-bold'
                            : 'bg-slate-950/40 text-slate-300'
                        }
                      >
                        <td className="py-1.5 px-2">
                          {entry.asid === 'procA' ? 'Proc A' : 'Proc B'}
                        </td>
                        <td className="py-1.5 px-2 text-amber-300">0x{entry.vpn}</td>
                        <td className="py-1.5 px-2 text-sky-300">
                          0x{entry.pfn.toString(16).toUpperCase().padStart(2, '0')}
                        </td>
                        <td className="py-1.5 px-2">{entry.perms}</td>
                        <td className="py-1.5 px-2 text-slate-400">age {entry.lruAge}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="text-[11px] text-slate-400">
                Notice the <strong>ASID (Address Space ID)</strong> tag: it lets the TLB distinguish Process A’s VPN 0x2 from Process B’s VPN 0x2!
              </p>
            </div>

            {/* Active Process Page Table in RAM */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono font-bold text-slate-200">
                  2. {activeProc === 'procA' ? 'PROCESS A (CR3=0x1000)' : 'PROCESS B (CR3=0x8000)'}{' '}
                  PAGE TABLE
                </h4>
                <span className="text-[11px] font-mono text-amber-300">
                  Click any row to inspect VPN
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                      <th className="py-1.5 px-2">VPN</th>
                      <th className="py-1.5 px-2">V</th>
                      <th className="py-1.5 px-2">D</th>
                      <th className="py-1.5 px-2">Perms</th>
                      <th className="py-1.5 px-2">U/K</th>
                      <th className="py-1.5 px-2">PFN / Swap Target</th>
                      <th className="py-1.5 px-2">Segment Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {pageTables[activeProc].map((pte) => {
                      const isSelected = pte.vpn === vpn;
                      return (
                        <tr
                          key={pte.vpn}
                          onClick={() => setVirtualAddr((pte.vpn << 12) | pageOffset)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-sky-500/20 text-slate-100 font-semibold'
                              : 'bg-slate-950/40 hover:bg-slate-900 text-slate-300'
                          }`}
                        >
                          <td className="py-1.5 px-2 text-amber-300">0x{pte.vpn}</td>
                          <td className="py-1.5 px-2">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] ${
                                pte.valid
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-rose-500/20 text-rose-300 font-bold'
                              }`}
                            >
                              {pte.valid ? '1' : '0'}
                            </span>
                          </td>
                          <td className="py-1.5 px-2">{pte.dirty ? '1' : '0'}</td>
                          <td className="py-1.5 px-2">{pte.perms}</td>
                          <td className="py-1.5 px-2">
                            {pte.userAccessible ? (
                              <span className="text-sky-300">U</span>
                            ) : (
                              <span className="text-rose-400 font-bold">K</span>
                            )}
                          </td>
                          <td className="py-1.5 px-2">
                            {pte.valid && pte.pfn !== null ? (
                              <span className="text-emerald-300">
                                PFN 0x{pte.pfn.toString(16).toUpperCase().padStart(2, '0')}
                              </span>
                            ) : (
                              <span className="text-rose-300 flex items-center gap-1">
                                <HardDrive className="w-3 h-3" />
                                {pte.swapSlot}
                              </span>
                            )}
                          </td>
                          <td className="py-1.5 px-2 text-[11px] text-slate-400">
                            {pte.regionLabel}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: USER/KERNEL SYSCALL TRAP & PREEMPTIVE CONTEXT SWITCH ANIMATOR
         ==================================================================== */}
      {activeTab === 'syscall_switch' && (
        <div className="space-y-4">
          {/* Scenario Selector & Stepper */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsTrapPlaying(false);
                  setTrapScenario('syscall');
                  setTrapStep(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  trapScenario === 'syscall'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                1. Synchronous System Call Trap (write() via ecall / syscall)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTrapPlaying(false);
                  setTrapScenario('context_switch');
                  setTrapStep(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  trapScenario === 'context_switch'
                    ? 'bg-purple-500/20 border-purple-400 text-purple-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                2. Preemptive Timer Interrupt Context Switch (Proc A → Proc B)
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsTrapPlaying(false);
                  setTrapStep(1);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsTrapPlaying(false);
                  setTrapStep((p) => (p < activeTimeline.length ? p + 1 : 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800 text-xs font-mono font-semibold"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>
                  Step ({trapStep}/{activeTimeline.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (trapStep >= activeTimeline.length) setTrapStep(1);
                  setIsTrapPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-mono font-semibold"
              >
                {isTrapPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Auto-Play Trap</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Dual-Lane Hardware Privilege Boundary Visualizer */}
          <div className="grid grid-cols-1 gap-2.5">
            {activeTimeline.map((item) => {
              const isCurrent = item.step === trapStep;
              const isCompleted = item.step <= trapStep;
              const isKernel = item.mode === 'KERNEL';
              return (
                <div
                  key={item.step}
                  onClick={() => setTrapStep(item.step)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isCurrent
                      ? isKernel
                        ? 'bg-rose-500/15 border-rose-400 shadow-sm'
                        : 'bg-sky-500/15 border-sky-400 shadow-sm'
                      : isCompleted
                      ? 'bg-slate-900/80 border-slate-800'
                      : 'bg-slate-950/40 border-slate-900 opacity-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          isKernel
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        }`}
                      >
                        {isKernel
                          ? 'KERNEL MODE (Ring 0 / S-Mode)'
                          : 'USER MODE (Ring 3 / U-Mode)'}
                      </span>
                      <h5 className="text-xs sm:text-sm font-bold text-slate-100">
                        {item.title}
                      </h5>
                    </div>
                    <span className="text-[11px] font-mono text-amber-300">
                      {item.registerState}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Hint Overlay Panel */}
      {showHints && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-amber-200">
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              1. VIRTUAL-TO-PHYSICAL BIT-SPLIT EQUATIONS:
            </div>
            <MathBlock
              latex={`k = \\log_2(\\text{PageSize}) = \\log_2(4096) = 12\\text{ bits}`}
            />
            <MathBlock
              latex={`\\text{PA} = (\\text{PFN} \\ll 12) \\mid (\\text{VA} \\;\\&\\; \\texttt{0xFFF})`}
            />
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              2. WHY PAGE OFFSET BITS NEVER CHANGE:
            </div>
            <p className="text-[11px] text-amber-100/90">
              Because every Virtual Page and every Physical Frame is exact $4096$-byte aligned ($2^{12}$), the relative byte position $0..4095$ inside the page is identical in both virtual and physical RAM! The MMU only translates the upper VPN bits into PFN bits.
            </p>
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              3. EMAT & THE 10,000,000-CYCLE PAGE FAULT CLIFF:
            </div>
            <MathBlock
              latex={`\\text{EMAT} = t_{\\text{TLB}} + \\text{MR}_{\\text{TLB}}\\cdot t_{\\text{walk}} + p_{\\text{fault}}\\cdot t_{\\text{SSD}}`}
            />
            <p className="text-[11px] text-amber-100/90 mt-1">
              A TLB hit takes ~1 cycle, a 4-level page walk takes ~40 cycles, and an SSD page fault takes ~10,000,000 cycles—explaining why RAM preview exhaustion causes thrashing!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
