import React, { useState, useEffect } from 'react';
import { RotateCcw, ArrowLeftRight, AlertTriangle, CheckCircle2, Cpu } from 'lucide-react';
import { MathBlock } from '../MathBlock';

export interface BinaryLabStateSummary {
  bitWidth: 8 | 16;
  operandA: number;
  operandB: number;
  operation: 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'NOT_A' | 'SHL_A' | 'SHR_A';
  shiftAmount: number;
  unsignedResult: number;
  signedResult: number;
  carryFlag: boolean;
  overflowFlag: boolean;
}

interface BinaryBitwiseLabProps {
  onStateChange?: (summary: string) => void;
  externalPreset?: {
    bitWidth?: 8 | 16;
    operandA?: number;
    operandB?: number;
    operation?: BinaryLabStateSummary['operation'];
    showStepByStepTwos?: boolean;
  } | null;
}

export const BinaryBitwiseLab: React.FC<BinaryBitwiseLabProps> = ({
  onStateChange,
  externalPreset,
}) => {
  const [bitWidth, setBitWidth] = useState<8 | 16>(8);
  const [operandA, setOperandA] = useState<number>(0b01101100); // 108
  const [operandB, setOperandB] = useState<number>(0b00110101); // 53
  const [operation, setOperation] = useState<BinaryLabStateSummary['operation']>('ADD');
  const [shiftAmount, setShiftAmount] = useState<number>(1);
  const [showTwosSteps, setShowTwosSteps] = useState<boolean>(true);

  useEffect(() => {
    if (!externalPreset) return;
    const width = externalPreset.bitWidth ?? bitWidth;
    const mask = width === 8 ? 0xff : 0xffff;
    if (externalPreset.bitWidth) setBitWidth(externalPreset.bitWidth);
    if (typeof externalPreset.operandA === 'number') setOperandA(externalPreset.operandA & mask);
    if (typeof externalPreset.operandB === 'number') setOperandB(externalPreset.operandB & mask);
    if (externalPreset.operation) setOperation(externalPreset.operation);
    if (typeof externalPreset.showStepByStepTwos === 'boolean') {
      setShowTwosSteps(externalPreset.showStepByStepTwos);
    }
  }, [externalPreset]);

  const maxMask = bitWidth === 8 ? 0xff : 0xffff;
  const signBitMask = bitWidth === 8 ? 0x80 : 0x8000;
  const modulus = bitWidth === 8 ? 256 : 65536;

  const cleanA = operandA & maxMask;
  const cleanB = operandB & maxMask;

  const toSigned = (val: number): number => {
    const masked = val & maxMask;
    return (masked & signBitMask) !== 0 ? masked - modulus : masked;
  };

  const toBinaryString = (val: number, width: number = bitWidth): string => {
    return (val & maxMask).toString(2).padStart(width, '0');
  };

  const toHexString = (val: number): string => {
    const nibbles = bitWidth / 4;
    return '0x' + (val & maxMask).toString(16).toUpperCase().padStart(nibbles, '0');
  };

  // Compute ALU result and Hardware Flags (CF, OF, SF, ZF)
  const computeALU = () => {
    let raw = 0;
    let carryOut = false;
    let signedOverflow = false;

    const signA = (cleanA & signBitMask) !== 0;
    const signB = (cleanB & signBitMask) !== 0;

    switch (operation) {
      case 'ADD': {
        raw = cleanA + cleanB;
        carryOut = raw > maxMask;
        const resMasked = raw & maxMask;
        const signR = (resMasked & signBitMask) !== 0;
        // Signed overflow occurs if two operands with the SAME sign produce a result with the OPPOSITE sign
        signedOverflow = signA === signB && signR !== signA;
        break;
      }
      case 'SUB': {
        // Hardware subtraction: A + (~B + 1)
        const invertedB = (~cleanB) & maxMask;
        const twosB = (invertedB + 1) & maxMask;
        raw = cleanA + twosB;
        carryOut = cleanA < cleanB; // Borrow in unsigned subtraction
        const resMasked = raw & maxMask;
        const signR = (resMasked & signBitMask) !== 0;
        // Signed overflow in A - B occurs if A and B have DIFFERENT signs and result sign != signA
        signedOverflow = signA !== signB && signR !== signA;
        break;
      }
      case 'AND':
        raw = cleanA & cleanB;
        break;
      case 'OR':
        raw = cleanA | cleanB;
        break;
      case 'XOR':
        raw = cleanA ^ cleanB;
        break;
      case 'NOT_A':
        raw = (~cleanA) & maxMask;
        break;
      case 'SHL_A': {
        const shifted = cleanA << shiftAmount;
        carryOut = (shifted & (1 << bitWidth)) !== 0;
        raw = shifted & maxMask;
        const signR = (raw & signBitMask) !== 0;
        signedOverflow = signA !== signR;
        break;
      }
      case 'SHR_A': {
        carryOut = shiftAmount > 0 ? ((cleanA >> (shiftAmount - 1)) & 1) !== 0 : false;
        raw = (cleanA >>> shiftAmount) & maxMask;
        break;
      }
    }

    const resultMasked = raw & maxMask;
    const zeroFlag = resultMasked === 0;
    const signFlag = (resultMasked & signBitMask) !== 0;

    return {
      resultMasked,
      unsignedVal: resultMasked,
      signedVal: toSigned(resultMasked),
      carryOut,
      signedOverflow,
      zeroFlag,
      signFlag,
    };
  };

  const alu = computeALU();

  useEffect(() => {
    if (onStateChange) {
      const summary = `${bitWidth}-bit ALU Mode | A=${toBinaryString(cleanA)} (${cleanA} unsigned, ${toSigned(cleanA)} signed, ${toHexString(cleanA)}) | B=${toBinaryString(cleanB)} (${cleanB} unsigned, ${toSigned(cleanB)} signed, ${toHexString(cleanB)}) | Op=${operation} | Result=${toBinaryString(alu.resultMasked)} (${alu.unsignedVal} unsigned, ${alu.signedVal} signed, ${toHexString(alu.resultMasked)}) | Flags: CF=${alu.carryOut ? 1 : 0}, OF=${alu.signedOverflow ? 1 : 0}, SF=${alu.signFlag ? 1 : 0}, ZF=${alu.zeroFlag ? 1 : 0}`;
      onStateChange(summary);
    }
  }, [bitWidth, cleanA, cleanB, operation, shiftAmount]);

  const toggleBit = (target: 'A' | 'B', bitIndex: number) => {
    const mask = 1 << bitIndex;
    if (target === 'A') {
      setOperandA((prev) => (prev ^ mask) & maxMask);
    } else {
      setOperandB((prev) => (prev ^ mask) & maxMask);
    }
  };

  const handleWidthSwitch = (newWidth: 8 | 16) => {
    setBitWidth(newWidth);
    if (newWidth === 8) {
      setOperandA((prev) => prev & 0xff);
      setOperandB((prev) => prev & 0xff);
    }
  };

  // Two's complement negation breakdown of Operand A
  const invertedA = (~cleanA) & maxMask;
  const twosCompA = (invertedA + 1) & maxMask;

  // Color channel normalization preview (DaVinci Resolve / After Effects link)
  const normColorA = (cleanA / maxMask).toFixed(4);
  const normColorResult = (alu.unsignedVal / maxMask).toFixed(4);

  const renderBitRow = (
    label: string,
    sublabel: string,
    value: number,
    interactiveTarget?: 'A' | 'B',
    highlightMsb: boolean = true
  ) => {
    const bits = Array.from({ length: bitWidth }, (_, i) => bitWidth - 1 - i);

    return (
      <div className="p-4 rounded-lg bg-slate-900/90 border border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-sm font-semibold text-slate-100">{label}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="text-xs text-slate-400">{sublabel}</span>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
            <span className="text-slate-300">
              Unsigned: <strong className="text-sky-400">{value}</strong>
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-300">
              Signed (2&apos;s): <strong className="text-amber-400">{toSigned(value)}</strong>
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-300">
              Hex: <strong className="text-emerald-400">{toHexString(value)}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-8 sm:grid-cols-8 gap-1.5">
          {bits.map((bitIndex) => {
            const bitVal = (value >> bitIndex) & 1;
            const isMsb = bitIndex === bitWidth - 1;
            const weight = isMsb ? `±${1 << bitIndex}` : `${1 << bitIndex}`;
            const nibbleBoundary = bitIndex % 4 === 0 && bitIndex !== 0;

            return (
              <div
                key={bitIndex}
                className={`flex flex-col items-center ${nibbleBoundary ? 'mr-1.5' : ''}`}
              >
                <span className="text-[10px] font-mono text-slate-500 mb-1 tabular-nums">
                  2^{bitIndex} ({weight})
                </span>
                <button
                  type="button"
                  disabled={!interactiveTarget}
                  onClick={() => interactiveTarget && toggleBit(interactiveTarget, bitIndex)}
                  className={`w-full h-11 rounded-md font-mono text-base font-semibold transition-all flex flex-col items-center justify-center border tabular-nums ${
                    interactiveTarget ? 'cursor-pointer active:scale-95' : 'cursor-default'
                  } ${
                    bitVal === 1
                      ? isMsb && highlightMsb
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                  }`}
                >
                  <span>{bitVal}</span>
                  {isMsb && (
                    <span className="text-[9px] font-sans uppercase tracking-wider text-amber-400/90">
                      Sign
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Nibble to Hex breakdown bar */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-3 flex-wrap">
            <span>4-Bit Hex Nibbles:</span>
            {Array.from({ length: bitWidth / 4 }, (_, idx) => {
              const shift = (bitWidth / 4 - 1 - idx) * 4;
              const nibbleVal = (value >> shift) & 0xf;
              const nibbleBin = nibbleVal.toString(2).padStart(4, '0');
              const nibbleHex = nibbleVal.toString(16).toUpperCase();
              return (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300 tabular-nums"
                >
                  [{nibbleBin} = <strong className="text-emerald-400">0x{nibbleHex}</strong>]
                </span>
              );
            })}
          </div>
          {interactiveTarget && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  interactiveTarget === 'A'
                    ? setOperandA((~cleanA + 1) & maxMask)
                    : setOperandB((~cleanB + 1) & maxMask)
                }
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition-colors whitespace-nowrap shrink-0"
              >
                Negate (-{interactiveTarget}) via 2&apos;s Comp
              </button>
              <button
                type="button"
                onClick={() => (interactiveTarget === 'A' ? setOperandA(0) : setOperandB(0))}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Register Width Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-400 font-medium mb-1">
            <Cpu className="w-4 h-4" />
            <span>Interactive Hardware Register & ALU Visualizer</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            8-Bit & 16-Bit Binary, Hexadecimal & Two&apos;s Complement Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Width Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => handleWidthSwitch(8)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                bitWidth === 8
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              8-Bit Register (uint8 / int8)
            </button>
            <button
              type="button"
              onClick={() => handleWidthSwitch(16)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                bitWidth === 16
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              16-Bit Register (uint16 / int16)
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setBitWidth(8);
              setOperandA(0b01101100);
              setOperandB(0b00110101);
              setOperation('ADD');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Curated Hardware Presets */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-400 font-medium">Diagnostic Scenarios:</span>
        <button
          type="button"
          onClick={() => {
            setBitWidth(8);
            setOperandA(127); // 01111111
            setOperandB(1); // 00000001
            setOperation('ADD');
          }}
          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          Signed Overflow (+127 + 1 = -128)
        </button>
        <button
          type="button"
          onClick={() => {
            setBitWidth(8);
            setOperandA(255); // 11111111 (-1)
            setOperandB(1);
            setOperation('ADD');
          }}
          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          Unsigned Carry (255 + 1 = 0)
        </button>
        <button
          type="button"
          onClick={() => {
            setBitWidth(8);
            setOperandA(42);
            setOperandB(42);
            setOperation('XOR');
          }}
          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          x86 Zero-Idiom (XOR A, A)
        </button>
        <button
          type="button"
          onClick={() => {
            setBitWidth(8);
            setOperandA(200);
            setOperandB(0b11110000);
            setOperation('AND');
          }}
          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          Upper Nibble Bitmask (AND 0xF0)
        </button>
      </div>

      {/* Interactive Bit Rows for Register A and Register B */}
      <div className="space-y-4">
        {renderBitRow(
          'Register A (Primary Operand)',
          'Click any bit cell below to toggle 0 ↔ 1',
          cleanA,
          'A'
        )}

        {/* ALU Operation Selector Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-400 mr-1">ALU Opcode:</span>
            {(
              [
                { id: 'ADD', label: 'A + B (ADD)' },
                { id: 'SUB', label: 'A − B (SUB)' },
                { id: 'AND', label: 'A & B (AND)' },
                { id: 'OR', label: 'A | B (OR)' },
                { id: 'XOR', label: 'A ^ B (XOR)' },
                { id: 'NOT_A', label: '~A (NOT)' },
                { id: 'SHL_A', label: 'A << k (SHL)' },
                { id: 'SHR_A', label: 'A >> k (SHR)' },
              ] as const
            ).map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => setOperation(op.id)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  operation === op.id
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>

          {(operation === 'SHL_A' || operation === 'SHR_A') && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <label htmlFor="shift-slider" className="text-slate-300">
                Shift k = {shiftAmount}
              </label>
              <input
                id="shift-slider"
                type="range"
                min={1}
                max={bitWidth - 1}
                value={shiftAmount}
                onChange={(e) => setShiftAmount(Number(e.target.value))}
                className="w-24 accent-amber-500"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const temp = cleanA;
              setOperandA(cleanB);
              setOperandB(temp);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Swap A ↔ B</span>
          </button>
        </div>

        {operation !== 'NOT_A' &&
          operation !== 'SHL_A' &&
          operation !== 'SHR_A' &&
          renderBitRow(
            'Register B (Secondary Operand)',
            'Click any bit cell below to toggle 0 ↔ 1',
            cleanB,
            'B'
          )}

        {/* Result Register Row */}
        {renderBitRow(
          `ALU Output Register (${operation})`,
          'Computed live by hardware bitwise logic',
          alu.resultMasked
        )}
      </div>

      {/* Hardware RFLAGS & Overflow Diagnostics + Step-by-Step Two's Complement Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
        {/* Left: CPU Status Flags (RFLAGS) & Overflow Explanation */}
        <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-100">
              Hardware Status Flags (x86-64 RFLAGS)
            </h4>
            <span className="text-xs font-mono text-slate-400">Live Condition Codes</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono tabular-nums">
            <div
              className={`p-2.5 rounded border ${
                alu.carryOut
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-semibold">CF = {alu.carryOut ? 1 : 0}</div>
              <div className="text-[11px] font-sans opacity-80">Unsigned Carry</div>
            </div>
            <div
              className={`p-2.5 rounded border ${
                alu.signedOverflow
                  ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-semibold">OF = {alu.signedOverflow ? 1 : 0}</div>
              <div className="text-[11px] font-sans opacity-80">Signed Overflow</div>
            </div>
            <div
              className={`p-2.5 rounded border ${
                alu.signFlag
                  ? 'bg-sky-500/15 border-sky-500/50 text-sky-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-semibold">SF = {alu.signFlag ? 1 : 0}</div>
              <div className="text-[11px] font-sans opacity-80">Sign Flag (MSB)</div>
            </div>
            <div
              className={`p-2.5 rounded border ${
                alu.zeroFlag
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-semibold">ZF = {alu.zeroFlag ? 1 : 0}</div>
              <div className="text-[11px] font-sans opacity-80">Zero Flag</div>
            </div>
          </div>

          {/* Diagnostic Alert Box */}
          <div className="p-3 rounded bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1.5">
            {alu.signedOverflow ? (
              <div className="flex items-start gap-2 text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Signed Two&apos;s Complement Overflow Detected (OF = 1):</strong>{' '}
                  In {bitWidth}-bit signed arithmetic, valid values span{' '}
                  <code className="font-mono">
                    [{-(modulus / 2)}, {modulus / 2 - 1}]
                  </code>
                  . The true signed result crossed this boundary and wrapped around into the sign bit!
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Signed Arithmetic Nominal (OF = 0):</strong>{' '}
                  The result <code className="font-mono">{alu.signedVal}</code> fits cleanly inside a{' '}
                  {bitWidth}-bit signed integer without sign corruption.
                </div>
              </div>
            )}
            <div className="text-slate-400 pt-1 border-t border-slate-800/80">
              DaVinci Resolve / AE Color Channel Equivalence: Register A maps to normalized float{' '}
              <code className="font-mono text-sky-300">{normColorA}</code>; ALU Output maps to{' '}
              <code className="font-mono text-amber-300">{normColorResult}</code>.
            </div>
          </div>
        </div>

        {/* Right: Step-by-Step Two's Complement Proof for Register A */}
        <div className="p-4 rounded-lg bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-100">
              Step-by-Step Two&apos;s Complement Inspector
            </h4>
            <button
              type="button"
              onClick={() => setShowTwosSteps((prev) => !prev)}
              className="text-xs text-sky-400 hover:text-sky-300 font-medium"
            >
              {showTwosSteps ? 'Hide Derivation' : 'Show Derivation'}
            </button>
          </div>

          {showTwosSteps && (
            <div className="space-y-2 text-xs">
              <div className="text-slate-400">
                How hardware computes <code className="font-mono">-A</code> and interprets Register A (
                <code className="font-mono">{toBinaryString(cleanA)}</code>):
              </div>
              <div className="p-2.5 rounded bg-slate-950 border border-slate-800 font-mono space-y-1 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-400">1. Original A:</span>
                  <span className="text-sky-300">
                    {toBinaryString(cleanA)} ({toSigned(cleanA)})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">2. Invert Bits (~A):</span>
                  <span className="text-slate-300">{toBinaryString(invertedA)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">3. Add 1 (~A + 1 = -A):</span>
                  <span className="text-amber-300">
                    {toBinaryString(twosCompA)} ({toSigned(twosCompA)})
                  </span>
                </div>
              </div>
              <div className="text-slate-300">
                <MathBlock
                  displayMode={false}
                  latex={`x_{\\text{signed}} = -b_{${bitWidth - 1}} \\cdot 2^{${bitWidth - 1}} + \\sum_{i=0}^{${bitWidth - 2}} b_i \\cdot 2^i = ${
                    (cleanA & signBitMask) !== 0 ? `-${modulus / 2}` : '0'
                  } + ${cleanA & (signBitMask - 1)} = ${toSigned(cleanA)}`}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
