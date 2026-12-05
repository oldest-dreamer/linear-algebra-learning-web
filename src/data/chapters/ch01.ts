import { ChapterContent } from '../../types/curriculum';
import { getChapterMeta } from '../curriculumMap';

export const ch01Content: ChapterContent = {
  meta: getChapterMeta(1)!,
  overview:
    'Every instruction executed by an x86-64 processor, every pointer in C++20, and every 8-bit, 16-bit, or 32-bit color channel inside DaVinci Resolve and Adobe After Effects ultimately reduces to patterns of high and low voltages across CMOS transistors. In this foundational chapter, you will master positional radix systems, instantaneous binary-to-hexadecimal nibble mapping, why hardware engineers rejected Sign-Magnitude in favor of Two’s Complement arithmetic, and how to diagnose unsigned carry (CF) versus signed two’s complement overflow (OF) at the ALU gate level.',
  learningObjectives: [
    'Derive the polynomial expansion of any integer in base-10, base-2 (binary), and base-16 (hexadecimal), and explain why MOSFET transistors operate reliably in bistable saturation/cutoff states.',
    'Convert arbitrarily wide binary words to and from hexadecimal by partitioning into 4-bit nibbles without passing through decimal.',
    'Prove why Two’s Complement allows a single ripple-carry or carry-lookahead adder circuit to perform both addition and subtraction with zero special-case sign hardware.',
    'Distinguish Unsigned Carry (CF = 1) from Signed Two’s Complement Overflow (OF = 1) and predict exact wrap-around failure modes in C++ and video color buffers.',
  ],
  sections: [
    {
      id: 'ch01-sec1',
      title: '01. Positional Radix Systems & Why Silicon Uses Base-2',
      summary:
        'From decimal polynomial weights to bistable CMOS voltage margins and Noise Margin immunity.',
      paragraphs: [
        'When you write the number **508** in everyday decimal (base-10), you are writing shorthand for a polynomial sum of powers of 10: $5 \\cdot 10^2 + 0 \\cdot 10^1 + 8 \\cdot 10^0$. In general, any non-negative integer represented in radix (base) $R$ with digits $d_{n-1}d_{n-2}\\dots d_1d_0$ evaluates to $\\sum_{i=0}^{n-1} d_i \\cdot R^i$, where each digit satisfies $0 \\le d_i < R$.',
        'Why don’t CPU architects build base-10 transistors that store ten distinct voltage levels (say, $0.0\\text{ V}, 0.1\\text{ V}, \\dots, 0.9\\text{ V}$)? The physical culprit is **thermal noise, capacitive crosstalk, and manufacturing variance**. At clock speeds exceeding $5\\text{ GHz}$ ($0.2\\text{ nanoseconds}$ per cycle) and core voltages around $1.1\\text{ V}$, trying to distinguish ten tiny $100\\text{ mV}$ bands would cause catastrophic bit flips whenever an adjacent wire switched state.',
        'Instead, modern processors use **CMOS (Complementary Metal-Oxide-Semiconductor)** MOSFETs operating as bistable switches: either fully **OFF** (cutoff region, near $0\\text{ V}$ = logic `0`) or fully **ON** (saturated conduction, near $V_{DD}$ = logic `1`). A wide forbidden zone in the middle provides massive **noise margins**, allowing billions of transistors to switch trillions of times per second without losing numerical integrity.',
      ],
      keyFormulas: [
        {
          label: 'General Radix-R Polynomial Value',
          latex: 'V_{\\text{unsigned}} = \\sum_{i=0}^{n-1} d_i \\cdot R^i \\quad (0 \\le d_i < R)',
          explanation:
            'Every digit position i carries weight R^i. In binary (R=2), weights double each step leftward: 1, 2, 4, 8, 16, 32, 64, 128...',
        },
        {
          label: '8-Bit Unsigned Range & Modulus',
          latex: 'V_{\\text{uint8}} \\in [0, 2^8 - 1] = [0, 255], \\quad |\\text{States}| = 2^n',
          explanation:
            'An n-bit register encodes exactly 2^n distinct patterns. If all patterns are non-negative, the maximum representable value is 2^n - 1.',
        },
      ],
      realWorldCallout: {
        domain: 'DaVinci Resolve & After Effects Color Bit Depth',
        headline: 'Why 8-Bit Video Banding Disappears in 10-Bit & 16-Bit Pipelines',
        body: 'In an 8-bit RGB video composition, each color channel (R, G, B) is stored as an unsigned 8-bit integer in [0, 255]—only 256 discrete brightness steps from pure black to peak white. Stretching a sky gradient across a 1920-pixel monitor forces 7–8 adjacent pixels to share the exact same integer value, creating visible stair-step "Mach banding". Switching After Effects or DaVinci Resolve to 16-bit integer mode raises each channel to 2^16 = 65,536 tonal steps, eliminating visible quantization.',
      },
      interactivePrompt:
        'In the Binary & Bitwise Lab below, toggle bits 7, 6, 3, and 2 ON in Register A (01101100) and verify how 64 + 32 + 8 + 4 sums to 108.',
    },
    {
      id: 'ch01-sec2',
      title: '02. Hexadecimal (Base-16) & The 4-Bit Nibble Isomorphism',
      summary:
        'Why systems programmers, debuggers, and memory dumps group binary bits into 4-bit hexadecimal nibbles.',
      paragraphs: [
        'Reading a 64-bit memory pointer like `011111111111101011010010010100001100000000000000` is humanly impossible. Yet converting binary to base-10 obscures the underlying bit positions because $10$ is not a power of $2$.',
        'Because $16 = 2^4$, **every single hexadecimal digit (0–9, A–F) maps one-to-one with an exact 4-bit binary group called a nibble**. A single 8-bit byte (`uint8_t`) is always exactly **two hex digits** (`0x00` to `0xFF`). A 32-bit RGBA pixel (`uint32_t`) is always **eight hex digits** (`0xRRGGBBAA`).',
        'To convert any binary string to hexadecimal, you never divide by 16 or compute decimal intermediates: simply partition the bits into groups of 4 starting from the rightmost Least Significant Bit (LSB) and translate each nibble independently (`0000`=`0`, ..., `1001`=`9`, `1010`=`A` (10), `1011`=`B` (11), `1100`=`C` (12), `1101`=`D` (13), `1110`=`E` (14), `1111`=`F` (15)).',
      ],
      keyFormulas: [
        {
          label: 'Byte-to-Nibble Hex Decomposition',
          latex: '\\text{Byte } B = (b_7 b_6 b_5 b_4)_2 \\cdot 16^1 + (b_3 b_2 b_1 b_0)_2 \\cdot 16^0 = \\text{0x}H_{\\text{high}}H_{\\text{low}}',
          explanation:
            'The upper nibble (bits 7..4) gives the high hex digit; the lower nibble (bits 3..0) gives the low hex digit.',
        },
      ],
      realWorldCallout: {
        domain: 'Hex Color Codes & Memory Alignment',
        headline: 'Unpacking #FF8040 with Bit Shifts and Masks',
        body: 'When a compositor or GPU shader reads a packed 24-bit hex color `0xFF8040`, it extracts the Red, Green, and Blue bytes in a single clock cycle using bitwise shifts and nibble masks: `R = (color >> 16) & 0xFF` (`0xFF` = 255), `G = (color >> 8) & 0xFF` (`0x80` = 128), and `B = color & 0xFF` (`0x40` = 64).',
      },
    },
    {
      id: 'ch01-sec3',
      title: '03. Signed Integers: Why Hardware Uses Two’s Complement',
      summary:
        'The fatal flaws of Sign-Magnitude and Ones’ Complement, and the negative-MSB genius of Two’s Complement.',
      paragraphs: [
        'How should a CPU encode negative numbers? A naive first attempt is **Sign-Magnitude**: reserve the Most Significant Bit (MSB, bit $n-1$) as a sign flag (`0` = `+`, `1` = `-`) and keep the remaining $n-1$ bits as the magnitude. Unfortunately, Sign-Magnitude is a hardware disaster for two reasons: (1) it wastes a bit pattern on **two zeros** (`+0 = 00000000` and `-0 = 10000000`), and (2) adding `5 + (-3)` with an ordinary binary adder produces the wrong answer unless the ALU includes complex comparator and subtractor circuitry.',
        '**Two’s Complement** solves both problems simultaneously by changing the mathematical weight of the Most Significant Bit ($b_{n-1}$) from $+2^{n-1}$ to **$-2^{n-1}$**, while all lower bits ($b_{n-2} \\dots b_0$) retain their positive weights $+2^i$.',
        'Under Two’s Complement, there is only **one zero** (`00000000`), `-1` is encoded as all ones (`11111111 = -128 + 127 = -1`), and negating any integer $x$ is achieved identically in hardware via **bitwise invert plus one**: $-x \\equiv \\sim x + 1 \\pmod{2^n}$. Best of all, the **exact same physical logic gates** that add two unsigned integers also add signed Two’s Complement integers and compute subtraction $A - B = A + (\\sim B + 1)$!',
      ],
      keyFormulas: [
        {
          label: 'Two’s Complement Signed Valuation Formula',
          latex: 'V_{\\text{int}n} = -b_{n-1}\\cdot 2^{n-1} + \\sum_{i=0}^{n-2} b_i \\cdot 2^i',
          explanation:
            'In 8-bit Two’s Complement, bit 7 carries weight -128. Every other bit carries positive weight (+64, +32, +16, +8, +4, +2, +1).',
        },
        {
          label: 'Two’s Complement Negation Identity & Asymmetric Range',
          latex: '-x = (\\sim x) + 1, \\quad V_{\\text{int}n} \\in [-2^{n-1},\\; 2^{n-1} - 1]',
          explanation:
            'For 8 bits, the range is [-128, +127]. Notice the asymmetry: -128 (10000000) has no positive counterpart +128 in 8 bits, so negating -128 overflows back to -128!',
        },
      ],
      realWorldCallout: {
        domain: 'x86-64 ALU Design & Die Area Efficiency',
        headline: 'One Adder Circuit for uint8, int8, ADD, and SUB',
        body: 'In an x86-64 processor, the instruction `ADD AL, BL` does not know or care whether your C++ program declared `uint8_t` or `int8_t`. The ALU performs the exact same transistor bit addition and sets both the Carry Flag (`CF`, for unsigned wrap) and the Overflow Flag (`OF`, for signed wrap) simultaneously.',
      },
      interactivePrompt:
        'Click "Negate (-A) via 2\'s Comp" in the lab below and watch how inverting every bit of A and adding 1 produces the exact additive inverse.',
    },
    {
      id: 'ch01-sec4',
      title: '04. Bitwise Operators, Unsigned Carry (CF) & Signed Overflow (OF)',
      summary:
        'Mastering AND, OR, XOR, NOT, bit shifts, and predicting when fixed-width registers wrap around.',
      paragraphs: [
        'Because registers have a fixed bit width $n$, arithmetic operates modulo $2^n$. When an unsigned addition exceeds $2^n - 1$ (e.g., $255 + 1 = 256 \\equiv 0 \\pmod{256}$), a carry bit falls off the left end of the register, setting the hardware **Carry Flag (`CF = 1`)**.',
        '**Signed Two’s Complement Overflow (`OF = 1`)** is completely distinct from `CF`. Signed overflow happens when the true mathematical result falls outside $[-2^{n-1}, 2^{n-1}-1]$. You can detect `OF = 1` by a simple invariant: **adding two numbers with the SAME sign bit produces a result with the OPPOSITE sign bit** (either `Positive + Positive = Negative`, like $127 + 1 = -128$, or `Negative + Negative = Positive`, like $-100 + (-50) = +106$). Adding two numbers with different signs can NEVER trigger signed overflow.',
        'Meanwhile, bitwise logical operators manipulate individual bit lanes in parallel: `AND (&)` clears bits where the mask is 0, `OR (|)` forces bits to 1, `XOR (^)` selectively toggles bits (and satisfies $A \\oplus A = 0$), left shift `A << k` multiplies by $2^k$, and arithmetic right shift `A >> k` divides signed integers by $2^k$ by replicating the sign bit (sign extension).',
      ],
      keyFormulas: [
        {
          label: 'Signed Overflow Detection Logic (ALU Hardware Equation)',
          latex: '\\text{OF} = (A_{n-1} \\land B_{n-1} \\land \\neg R_{n-1}) \\lor (\\neg A_{n-1} \\land \\neg B_{n-1} \\land R_{n-1}) = C_{\\text{in, MSB}} \\oplus C_{\\text{out, MSB}}',
          explanation:
            'Hardware detects signed overflow by XORing the carry into the sign bit with the carry out of the sign bit.',
        },
      ],
      realWorldCallout: {
        domain: 'Compositing Math & Integer Wrap Bugs',
        headline: 'Why Adding Two Bright 8-Bit Pixels Without Saturation Turns White Into Black',
        body: 'If you add two 8-bit pixel brightness values `200 + 100` using standard wrapping integer arithmetic (`uint8_t`), the sum `300` wraps modulo 256 to `44`—turning a bright highlight into a dark shadow! That is why video engines use saturating SIMD instructions (`PADDUSB` in x86 SSE/AVX) or 32-bit float pipelines that clamp or preserve headroom above 1.0.',
      },
    },
  ],
  workedExamples: [
    {
      id: 'ch01-ex1',
      title: 'Two’s Complement Decoding & Negation Proof',
      sourceStyle: 'MIT 6.004 / Computer Architecture Exam Problem',
      problemStatement:
        'An 8-bit CPU register holds the hexadecimal value `0xD6`. (a) Write its 8-bit binary representation. (b) Compute its unsigned decimal value. (c) Compute its signed 8-bit Two’s Complement decimal value using both the negative-MSB weight formula and the invert-plus-one magnitude check.',
      givenData: [
        'Register width: n = 8 bits',
        'Hexadecimal content: 0xD6',
        'Hex digits: D = 13, 6 = 6',
      ],
      steps: [
        {
          stepTitle: 'Step 1: Expand Hex Nibbles to 8-Bit Binary',
          explanation:
            'Each hex digit maps directly to a 4-bit nibble. Since D = 13 = 8 + 4 + 1 -> 1101 and 6 = 4 + 2 -> 0110:',
          latex: '\\text{0xD6} = (1101\\;0110)_2',
        },
        {
          stepTitle: 'Step 2: Evaluate Unsigned Decimal Value',
          explanation:
            'Sum the positive powers of 2 where bits equal 1 (positions 7, 6, 4, 2, 1):',
          latex: 'V_{\\text{unsigned}} = 2^7 + 2^6 + 2^4 + 2^2 + 2^1 = 128 + 64 + 16 + 4 + 2 = 214',
        },
        {
          stepTitle: 'Step 3: Evaluate Signed Two’s Complement Value via Negative MSB Weight',
          explanation:
            'In 8-bit Two’s Complement, bit 7 carries weight -128 instead of +128, while bits 6..0 carry positive weights:',
          latex: 'V_{\\text{signed}} = -128 + (64 + 16 + 4 + 2) = -128 + 86 = -42',
        },
        {
          stepTitle: 'Step 4: Cross-Verify by Negating (~x + 1) to Find Magnitude',
          explanation:
            'Since MSB = 1, the number is negative. Invert all bits of 11010110 to get 00101001, then add 1:',
          latex: '|x| = (0010\\;1001)_2 + 1 = (0010\\;1010)_2 = 32 + 8 + 2 = 42 \\implies x = -42',
        },
      ],
      finalAnswer: 'Binary: 11010110 | Unsigned: 214 | Signed Two’s Complement: -42',
      takeaway:
        'Notice that V_unsigned - 256 = 214 - 256 = -42. Any n-bit pattern with MSB = 1 satisfies V_signed = V_unsigned - 2^n.',
    },
    {
      id: 'ch01-ex2',
      title: 'Hardware Subtraction via Two’s Complement & RFLAGS Analysis',
      sourceStyle: 'University CSE Hardware ALU Problem',
      problemStatement:
        'Show how an 8-bit ALU computes the subtraction `35 - 78` using only an 8-bit adder and bitwise inversion. Determine the 8-bit binary result, signed decimal value, Carry Flag (`CF`), Overflow Flag (`OF`), and Sign Flag (`SF`).',
      givenData: ['Operand A = 35 (00100011₂)', 'Operand B = 78 (01001110₂)', 'Operation: A - B = A + (~B + 1)'],
      steps: [
        {
          stepTitle: 'Step 1: Form the Two’s Complement of Operand B (-78)',
          explanation: 'Start with B = 01001110₂. Invert every bit (~B = 10110001₂) and add 1:',
          latex: '-B = \\sim(0100\\;1110)_2 + 1 = (1011\\;0001)_2 + 1 = (1011\\;0010)_2 \\quad (-128 + 32 + 16 + 2 = -78)',
        },
        {
          stepTitle: 'Step 2: Add A + (-B) in the 8-Bit Binary Adder',
          explanation: 'Add 00100011₂ (35) and 10110010₂ (-78) bit by bit from right to left:',
          latex: '(0010\\;0011)_2 + (1011\\;0010)_2 = (1101\\;0101)_2 = \\text{0xD5}',
        },
        {
          stepTitle: 'Step 3: Decode Result and Status Flags',
          explanation:
            'Evaluate 11010101₂ in signed Two’s Complement: -128 + 64 + 16 + 4 + 1 = -43. Because A (+35) and -B (-78) had opposite signs, signed overflow is impossible (OF = 0). Because unsigned 35 < 78 required a borrow, x86 sets CF = 1, and MSB = 1 sets SF = 1.',
          latex: '\\text{Result} = -43, \\quad \\text{CF} = 1\\;(\\text{unsigned borrow}), \\quad \\text{OF} = 0, \\quad \\text{SF} = 1',
        },
      ],
      finalAnswer: '11010101₂ (0xD5 = -43 signed), CF = 1, OF = 0, SF = 1, ZF = 0',
      takeaway:
        'An ALU never needs a separate subtractor circuit: feeding B through XOR/NOT gates and setting the initial carry-in bit C_0 = 1 turns any adder into a subtractor!',
    },
    {
      id: 'ch01-ex3',
      title: 'Diagnosing Signed Overflow vs. Unsigned Carry',
      sourceStyle: 'MIT 6.004 / Systems Programming Trap Analysis',
      problemStatement:
        'Two 8-bit registers hold `A = 0x5A` (90) and `B = 0x4B` (75). The CPU executes `ADD A, B`. Compute the 8-bit result and determine whether the addition is valid for (a) `uint8_t` and (b) `int8_t`.',
      givenData: ['A = 0x5A = 01011010₂ = 90', 'B = 0x4B = 01001011₂ = 75'],
      steps: [
        {
          stepTitle: 'Step 1: Perform 8-Bit Addition',
          explanation: 'Add the two binary patterns:',
          latex: '(0101\\;1010)_2 + (0100\\;1011)_2 = (1010\\;0101)_2 = \\text{0xA5}',
        },
        {
          stepTitle: 'Step 2: Check Unsigned Validity (CF)',
          explanation:
            'No carry exited bit 7 (90 + 75 = 165 <= 255). Thus CF = 0, and 165 is 100% valid for an unsigned uint8_t.',
          latex: 'V_{\\text{uint8}} = 128 + 32 + 4 + 1 = 165, \\quad \\text{CF} = 0\\;(\\text{Valid Unsigned})',
        },
        {
          stepTitle: 'Step 3: Check Signed Validity (OF)',
          explanation:
            'Both inputs had MSB = 0 (positive: +90 and +75), yet the output 10100101₂ has MSB = 1! In 8-bit signed arithmetic, 165 exceeds +127 and wraps around to 165 - 256 = -91. Thus OF = 1.',
          latex: 'V_{\\text{int8}} = -128 + 37 = -91, \\quad \\text{OF} = 1\\;(\\text{Signed Overflow!})',
        },
      ],
      finalAnswer: 'Result = 0xA5 | Valid for uint8_t (165, CF=0) | Overflow for int8_t (-91, OF=1)',
      takeaway:
        'CF and OF are completely independent: 0x5A + 0x4B has CF = 0 but OF = 1. Conversely, 0xFF (-1) + 0x02 (+2) = 0x01 (+1) has CF = 1 but OF = 0!',
    },
    {
      id: 'ch01-ex4',
      title: 'Bitwise RGBA Channel Packing & DaVinci 10-Bit Normalization',
      sourceStyle: 'Graphics Engine & Video Pipeline Engineering',
      problemStatement:
        'A 32-bit packed RGBA pixel is stored as `uint32_t pixel = 0x3AC8FF80` in `0xRRGGBBAA` order. (a) Write bitwise C++ expressions to extract R, G, B, and A as `uint8_t` values in `[0, 255]`. (b) If the Green channel is upgraded to a 10-bit DaVinci Resolve video pipeline (`[0, 1023]`), what 10-bit integer corresponds to the same normalized float brightness?',
      givenData: ['pixel = 0x3AC8FF80', 'Format: bits 31..24 = R, 23..16 = G, 15..8 = B, 7..0 = A'],
      steps: [
        {
          stepTitle: 'Step 1: Shift and Mask Each 8-Bit Byte',
          explanation:
            'Right-shift each byte into the lowest 8 bits (bits 7..0) and apply `& 0xFF` to zero out higher bits:',
          latex: 'R = (\\text{pixel} \\gg 24) \\mathbin{\\&} \\text{0xFF} = \\text{0x3A} = 58, \\quad G = (\\text{pixel} \\gg 16) \\mathbin{\\&} \\text{0xFF} = \\text{0xC8} = 200',
        },
        {
          stepTitle: 'Step 2: Extract Blue and Alpha',
          explanation: 'Similarly for bits 15..8 and bits 7..0:',
          latex: 'B = (\\text{pixel} \\gg 8) \\mathbin{\\&} \\text{0xFF} = \\text{0xFF} = 255, \\quad A = \\text{pixel} \\mathbin{\\&} \\text{0xFF} = \\text{0x80} = 128',
        },
        {
          stepTitle: 'Step 3: Map Normalized Green Intensity to 10-Bit Integer Space',
          explanation:
            'In 8-bit, G = 200 represents normalized intensity 200 / 255. In a 10-bit container, the maximum value is 2^10 - 1 = 1023:',
          latex: 'g_{\\text{norm}} = \\frac{200}{255} \\approx 0.784314 \\implies G_{10\\text{-bit}} = \\text{round}(0.784314 \\times 1023) = 802',
        },
      ],
      finalAnswer: 'R = 58 (0x3A), G = 200 (0xC8), B = 255 (0xFF), A = 128 (0x80) | 10-Bit Green = 802',
      takeaway:
        'When normalizing an n-bit unsigned integer channel to [0.0, 1.0], always divide by (2^n - 1)—i.e., 255 for 8-bit, 1023 for 10-bit, and 65535 for 16-bit.',
    },
  ],
  codeSamples: [
    {
      language: 'cpp20',
      label: 'C++20 Bitwise ALU & Two’s Complement Engine',
      filename: 'twos_complement_alu.cpp',
      compilerNotes: 'Compile with: g++ -std=c++20 -O2 -Wall twos_complement_alu.cpp',
      code: `#include <iostream>
#include <cstdint>
#include <bitset>
#include <iomanip>

struct AluResult8 {
    uint8_t raw_bits;
    uint8_t unsigned_val;
    int8_t  signed_val;
    bool    cf; // Unsigned Carry / Borrow Flag
    bool    of; // Signed Two's Complement Overflow Flag
    bool    sf; // Sign Flag (MSB)
    bool    zf; // Zero Flag
};

// Simulates an 8-bit hardware adder/subtractor using Two's Complement
AluResult8 simulate_alu_add_sub(uint8_t a, uint8_t b, bool is_subtract) {
    // In hardware subtraction A - B, we invert B and set carry_in = 1
    uint8_t operand_b = is_subtract ? static_cast<uint8_t>(~b) : b;
    uint16_t carry_in = is_subtract ? 1u : 0u;

    uint16_t full_sum = static_cast<uint16_t>(a) + static_cast<uint16_t>(operand_b) + carry_in;
    uint8_t  res      = static_cast<uint8_t>(full_sum & 0xFFu);

    bool sign_a = (a & 0x80u) != 0;
    bool sign_b = (b & 0x80u) != 0;
    bool sign_r = (res & 0x80u) != 0;

    // Unsigned carry (or borrow on subtraction)
    bool cf = is_subtract ? (a < b) : (full_sum > 0xFFu);

    // Signed overflow rules:
    // ADD: A and B have same sign, but Result has opposite sign
    // SUB: A and B have different signs, and Result sign != A sign
    bool of = is_subtract
        ? ((sign_a != sign_b) && (sign_r != sign_a))
        : ((sign_a == sign_b) && (sign_r != sign_a));

    return AluResult8{
        res,
        res,
        static_cast<int8_t>(res),
        cf,
        of,
        sign_r,
        res == 0
    };
}

// Unpacks a 32-bit RGBA hex color and normalizes to 32-bit float [0.0f, 1.0f]
void inspect_rgba_channel(uint32_t rgba_hex) {
    uint8_t r = (rgba_hex >> 24) & 0xFFu;
    uint8_t g = (rgba_hex >> 16) & 0xFFu;
    uint8_t b = (rgba_hex >> 8)  & 0xFFu;
    uint8_t a =  rgba_hex        & 0xFFu;

    std::cout << "Packed Hex: 0x" << std::hex << std::uppercase << rgba_hex << std::dec << "\\n"
              << "  R=" << +r << " (" << std::fixed << std::setprecision(4) << (r / 255.0f) << ")\\n"
              << "  G=" << +g << " (" << (g / 255.0f) << ")\\n"
              << "  B=" << +b << " (" << (b / 255.0f) << ")\\n"
              << "  A=" << +a << " (" << (a / 255.0f) << ")\\n";
}

int main() {
    auto r1 = simulate_alu_add_sub(127, 1, false); // +127 + 1 -> -128 (OF=1)
    std::cout << "127 + 1 -> bits=" << std::bitset<8>(r1.raw_bits)
              << " | uint8=" << +r1.unsigned_val
              << " | int8="  << +r1.signed_val
              << " | CF=" << r1.cf << " OF=" << r1.of << "\\n";

    inspect_rgba_channel(0x3AC8FF80u);
    return 0;
}`,
      annotations: [
        {
          lines: '16-20',
          title: 'Unified Hardware Adder/Subtractor Logic',
          explanation:
            'Instead of building a separate subtractor circuit, hardware feeds B through NOT gates (~b) and sets the lowest carry-in bit C_0 = 1, computing A + (~B + 1) = A - B.',
        },
        {
          lines: '29-34',
          title: 'Exact Signed Overflow (OF) Invariant',
          explanation:
            'Checks the MSBs (bit 7, mask 0x80) of both inputs and the output. Signed overflow occurs in addition if and only if both inputs share a sign bit that differs from the output sign bit.',
        },
        {
          lines: '48-52',
          title: 'Zero-Branch Nibble & Byte Extraction',
          explanation:
            'Right-shifting by multiples of 8 bits and masking with 0xFF extracts individual color channels in a single CPU register cycle.',
        },
      ],
    },
    {
      language: 'python',
      label: 'Python Arbitrary-Precision vs. Fixed-Width Register Simulator',
      filename: 'twos_complement_alu.py',
      compilerNotes: 'Run with: python3 twos_complement_alu.py',
      code: `from dataclasses import dataclass

@dataclass
class AluFlags:
    raw_bits: str
    hex_val: str
    unsigned_val: int
    signed_val: int
    cf: bool
    of: bool
    sf: bool
    zf: bool

def to_signed_twos(val: int, bits: int = 8) -> int:
    """Converts an n-bit unsigned integer into its signed Two's Complement value."""
    mask = (1 << bits) - 1
    val &= mask
    sign_bit = 1 << (bits - 1)
    return val - (1 << bits) if (val & sign_bit) else val

def simulate_alu(a: int, b: int, op: str = "ADD", bits: int = 8) -> AluFlags:
    """
    Note: Python integers have infinite precision by default!
    To model real CPU registers, we explicitly mask with (1 << bits) - 1.
    """
    mask = (1 << bits) - 1
    sign_mask = 1 << (bits - 1)
    a_clean = a & mask
    b_clean = b & mask

    sign_a = bool(a_clean & sign_mask)
    sign_b = bool(b_clean & sign_mask)

    if op == "ADD":
        full = a_clean + b_clean
        res = full & mask
        cf = full > mask
        sign_r = bool(res & sign_mask)
        of = (sign_a == sign_b) and (sign_r != sign_a)
    elif op == "SUB":
        twos_b = ((~b_clean) + 1) & mask
        res = (a_clean + twos_b) & mask
        cf = a_clean < b_clean
        sign_r = bool(res & sign_mask)
        of = (sign_a != sign_b) and (sign_r != sign_a)
    else:
        raise ValueError(f"Unsupported op: {op}")

    return AluFlags(
        raw_bits=f"{res:0{bits}b}",
        hex_val=f"0x{res:0{bits // 4}X}",
        unsigned_val=res,
        signed_val=to_signed_twos(res, bits),
        cf=cf,
        of=of,
        sf=bool(res & sign_mask),
        zf=(res == 0),
    )

if __name__ == "__main__":
    print("Signed Overflow Test (+127 + 1):", simulate_alu(127, 1, "ADD", 8))
    print("Subtraction Test (35 - 78):", simulate_alu(35, 78, "SUB", 8))`,
      annotations: [
        {
          lines: '14-19',
          title: 'Modeling Fixed-Width Registers in Python',
          explanation:
            'Because Python int automatically allocates more bytes instead of overflowing, we apply bitwise mask `(1 << bits) - 1` and subtract `2^bits` whenever the MSB (`1 << (bits - 1)`) is set.',
        },
        {
          lines: '39-44',
          title: 'Two’s Complement Subtraction in Fixed Bit Width',
          explanation:
            'Computes `((~b_clean) + 1) & mask` and adds it to `a_clean`, proving that Two’s Complement subtraction works identically across any register width `bits`.',
        },
      ],
    },
    {
      language: 'x86_64',
      label: 'x86-64 Assembly Preview (Step 2 Bridge)',
      filename: 'alu_flags_preview.asm',
      compilerNotes: 'Intel syntax x86-64 preview showing how C++ lowers to hardware instructions',
      code: `; x86-64 Assembly Preview: How the CPU executes 8-bit ADD, SUB, and Bitmasking
section .text
global inspect_alu_flags

inspect_alu_flags:
    mov al, 127          ; AL = 01111111b (+127)
    add al, 1            ; AL = 10000000b (-128 in int8, 128 in uint8)
                         ; Hardware sets: OF = 1 (signed overflow!), CF = 0, SF = 1, ZF = 0

    mov ecx, 0x3AC8FF80  ; Packed 32-bit RGBA color
    shr ecx, 16          ; Shift Green byte (0xC8) down into CL (bits 7..0)
    and ecx, 0xFF        ; Mask out upper bits -> ECX = 200
    ret`,
      annotations: [
        {
          lines: '6-8',
          title: 'Single-Cycle ADD Updates RFLAGS Automatically',
          explanation:
            'Executing `add al, 1` updates AL and simultaneously latches CF, OF, SF, and ZF in the RFLAGS register.',
        },
      ],
    },
  ],
  practiceQuestions: [
    {
      id: 'ch01-q1',
      number: 1,
      title: 'Hexadecimal Nibble Decoding to Signed Two’s Complement',
      category: 'University Exam · Representation',
      prompt:
        'An 8-bit signed register (`int8_t`) contains the hexadecimal value `0xE4`. What is its signed decimal value in Two’s Complement?',
      placeholder: 'e.g. -28',
      expectedKeywords: ['-28'],
      acceptedAnswers: ['-28', '-28.0'],
      hint1: {
        title: 'Visual Nibble Breakdown',
        nudge:
          'Convert each hex digit of 0xE4 into a 4-bit nibble first: E = 14 = 1110₂ and 4 = 0100₂. Since the leftmost bit (bit 7) is 1, its weight is -128.',
        labActionLabel: 'Load 0xE4 (228) into Register A in the Lab above',
      },
      hint2: {
        title: 'Negative-MSB Formula Setup',
        skeleton: 'Apply the 8-bit Two’s Complement sum with bit 7 weighted at -128:',
        latex: 'V = -128 + 64 + 32 + 4 = ?',
      },
      fullSolution: {
        explanation:
          '0xE4 in binary is 11100100₂. Using Two’s Complement weights: -128 + 64 + 32 + 0 + 0 + 4 + 0 + 0 = -128 + 100 = -28. (Equivalently, unsigned 228 - 256 = -28).',
        latex: '\\text{0xE4} = (1110\\;0100)_2 \\implies -128 + 64 + 32 + 4 = -28',
        finalValue: '-28',
      },
    },
    {
      id: 'ch01-q2',
      number: 2,
      title: 'Asymmetric Range of Two’s Complement',
      category: 'MIT 6.004 · Edge Case Trap',
      prompt:
        'In an 8-bit signed Two’s Complement register (`int8_t`), there is exactly ONE non-zero value $x$ such that computing its Two’s Complement negation `(~x + 1)` overflows and returns $x$ itself (`-x == x`). What is that signed decimal value?',
      placeholder: 'e.g. -128',
      expectedKeywords: ['-128', '0x80', '10000000'],
      acceptedAnswers: ['-128'],
      hint1: {
        title: 'Inspect the 8-Bit Signed Range Boundaries',
        nudge:
          'The 8-bit signed range is [-128, +127]. Notice that +128 does not exist in 8-bit signed integers! Test bit 7 = 1 with all other bits = 0 (10000000₂) in the lab and click "Negate (-A)".',
      },
      hint2: {
        title: 'Bitwise Invert-Plus-One on 10000000₂',
        skeleton: 'Invert 10000000₂ to get 01111111₂ (+127), then add 1 in 8 bits:',
        latex: '\\sim(1000\\;0000)_2 + 1 = (0111\\;1111)_2 + 1 = (1000\\;0000)_2',
      },
      fullSolution: {
        explanation:
          'Because 0 (00000000₂) takes one spot in the non-negative half, the 8-bit signed range is asymmetric: [-128, +127]. Negating -128 (10000000₂) yields ~10000000₂ + 1 = 01111111₂ + 1 = 10000000₂ = -128, setting OF = 1.',
        latex: '-(-128) \\equiv 128 \\equiv -128 \\pmod{256}',
        finalValue: '-128',
      },
    },
    {
      id: 'ch01-q3',
      number: 3,
      title: 'Separating Carry Flag (CF) from Overflow Flag (OF)',
      category: 'Hardware ALU · Status Flags',
      prompt:
        'An 8-bit ALU adds `A = 0xFF` (`11111111₂`, which is 255 unsigned or -1 signed) and `B = 0x05` (`00000101₂`, which is 5). After `ADD A, B`, what are the values of the Carry Flag (`CF`) and Signed Overflow Flag (`OF`)? Answer in the format `CF=1, OF=0`.',
      placeholder: 'e.g. CF=1, OF=0',
      expectedKeywords: ['cf=1', 'of=0'],
      acceptedAnswers: ['cf=1, of=0', 'cf=1 of=0', '1, 0'],
      hint1: {
        title: 'Compare Unsigned Sum vs. Signed Sum',
        nudge:
          'In unsigned arithmetic, 255 + 5 = 260, which exceeds 255 and wraps to 4. In signed arithmetic, (-1) + (+5) = +4, which is well inside [-128, +127].',
      },
      hint2: {
        title: 'Check MSB Signs of Inputs',
        skeleton:
          'Can signed overflow (OF) ever occur when adding a negative number (MSB=1) and a positive number (MSB=0)?',
        latex: '255 + 5 = 260 = 256 \\cdot 1 + 4 \\implies \\text{CF}=?, \\quad (-1) + 5 = +4 \\implies \\text{OF}=?',
      },
      fullSolution: {
        explanation:
          'Adding 11111111₂ + 00000101₂ produces a carry out of bit 7 (so CF = 1) and leaves 00000100₂ (4) in the 8-bit register. Since the signed calculation (-1) + 5 = +4 is completely valid and the operands had opposite signs, signed overflow does NOT occur (OF = 0).',
        latex: '\\text{Result} = (0000\\;0100)_2 = 4, \\quad \\text{CF} = 1, \\quad \\text{OF} = 0',
        finalValue: 'CF=1, OF=0',
      },
    },
    {
      id: 'ch01-q4',
      number: 4,
      title: 'Bitmasking an RGBA Pixel in After Effects / C++',
      category: 'Applied Systems & Graphics',
      prompt:
        'Given a 32-bit packed integer `uint32_t color = 0x129A4FFF` stored as `0xRRGGBBAA`, what is the unsigned decimal value (0 to 255) of the **Green** channel extracted by `(color >> 16) & 0xFF`?',
      placeholder: 'e.g. 154',
      expectedKeywords: ['154', '0x9a'],
      acceptedAnswers: ['154'],
      hint1: {
        title: 'Identify Which Byte Holds Green',
        nudge:
          'Shifting right by 16 bits (`>> 16`) drops the lowest 2 bytes (`4F` and `FF`, which are 16 bits total), moving `0x129A` to the bottom. Then `& 0xFF` keeps only the lowest byte `0x9A`.',
      },
      hint2: {
        title: 'Convert Hex 0x9A to Decimal',
        skeleton: 'In base-16, A = 10. Compute:',
        latex: '9 \\times 16^1 + 10 \\times 16^0 = ?',
      },
      fullSolution: {
        explanation:
          '`color >> 16` shifts `0x129A4FFF` right by 16 bits (4 hex digits), yielding `0x0000129A`. Masking with `& 0xFF` isolates the low byte `0x9A`. In decimal, `9 * 16 + 10 = 144 + 10 = 154`.',
        latex: '\\text{0x9A} = 9 \\cdot 16 + 10 = 154',
        finalValue: '154',
      },
    },
    {
      id: 'ch01-q5',
      number: 5,
      title: 'DaVinci Resolve 16-Bit Color Quantization Step',
      category: 'Applied Color Science · Bit Depth',
      prompt:
        'An 8-bit video channel has $2^8 = 256$ levels (`0` to `255`). A 16-bit integer video channel in DaVinci Resolve or After Effects has $2^{16}$ levels (`0` to `65535`). How many times more discrete tonal levels does a single 16-bit channel have compared to an 8-bit channel?',
      placeholder: 'e.g. 256',
      expectedKeywords: ['256'],
      acceptedAnswers: ['256', '256x'],
      hint1: {
        title: 'Laws of Exponents in Base-2',
        nudge: 'Every additional bit doubles the number of discrete states. Moving from 8 bits to 16 bits adds 8 new bits.',
      },
      hint2: {
        title: 'Ratio of State Counts',
        skeleton: 'Divide the total states of a 16-bit channel by the total states of an 8-bit channel:',
        latex: '\\frac{2^{16}}{2^8} = 2^{16 - 8} = 2^8 = ?',
      },
      fullSolution: {
        explanation:
          'Adding 8 bits multiplies the number of representable levels by 2^8 = 256 (from 256 states to 65,536 states per channel). Across 3 RGB channels, total colors jump from 16.77 million (2^24) to 281.47 trillion (2^48).',
        latex: '\\frac{2^{16}}{2^8} = 2^8 = 256',
        finalValue: '256',
      },
    },
    {
      id: 'ch01-q6',
      number: 6,
      title: 'Interactive ALU Lab Challenge: Finding the Bitwise XOR Mask',
      category: 'Interactive Lab · Bitwise XOR',
      prompt:
        'Use the Binary & Bitwise Lab in Stage 1: Set Register A to `0xAA` (`10101010₂`, unsigned 170) and select the `XOR` opcode. What unsigned decimal value in Register B is required so that `A ^ B` produces `0xFF` (`11111111₂`, all ones)?',
      placeholder: 'e.g. 85',
      expectedKeywords: ['85', '0x55', '01010101'],
      acceptedAnswers: ['85', '0x55'],
      hint1: {
        title: 'Truth Table of Exclusive-OR (XOR)',
        nudge:
          'XOR outputs 1 whenever the two input bits DIFFER. To turn 10101010₂ into 11111111₂, Register B must have 1s wherever Register A has 0s, and 0s wherever Register A has 1s.',
      },
      hint2: {
        title: 'Evaluate 01010101₂ in Decimal',
        skeleton: 'Sum the even powers of 2 (positions 6, 4, 2, 0):',
        latex: 'B = (0101\\;0101)_2 = \\text{0x55} = 64 + 16 + 4 + 1 = ?',
      },
      fullSolution: {
        explanation:
          'Because `10101010₂ ^ 01010101₂ = 11111111₂`, the required mask is `01010101₂` (`0x55`), which equals `64 + 16 + 4 + 1 = 85` in decimal.',
        latex: '\\text{0xAA} \\oplus \\text{0x55} = \\text{0xFF} \\implies B = \\text{0x55} = 85',
        finalValue: '85',
      },
    },
  ],
  miniProject: {
    title: '8-Bit Binary & Two’s Complement ALU + Saturating Pixel Blender',
    tagline:
      'Build a cycle-accurate 8-bit software ALU that computes RFLAGS (`CF`, `OF`, `SF`, `ZF`) and compares wrapping integer addition against saturating video compositing.',
    overview:
      'Standard C++ and hardware `ADD` instructions wrap around modulo 256 on overflow, which is ideal for Two’s Complement pointers and counters but catastrophic when adding pixel brightness values in an 8-bit image buffer. In this mini-project, you will implement both a hardware-accurate 8-bit Two’s Complement ALU with full RFLAGS diagnostics AND a branchless saturating pixel adder.',
    specifications: [
      'Implement `alu_add8(uint8_t a, uint8_t b, bool sub)` returning the 8-bit result and exact `CF`, `OF`, `SF`, and `ZF` hardware flags.',
      'Implement `twos_negate8(uint8_t x)` using only bitwise NOT (`~`) and `+ 1`, flagging overflow if `x == 0x80` (`-128`).',
      'Implement `saturating_add_u8(uint8_t p1, uint8_t p2)` that clamps sums exceeding 255 to `255` instead of wrapping modulo 256.',
      'Verify all 4 test cases below in your local C++20 or Python environment and check off each verification item to unlock the Boss Gate.',
    ],
    cppStarterCode: `#include <iostream>
#include <cstdint>
#include <cassert>

struct Flags8 {
    uint8_t result;
    bool cf, of, sf, zf;
};

Flags8 alu_add8(uint8_t a, uint8_t b, bool sub = false) {
    uint8_t eff_b = sub ? static_cast<uint8_t>(~b) : b;
    uint16_t cin  = sub ? 1u : 0u;
    uint16_t sum  = static_cast<uint16_t>(a) + eff_b + cin;
    uint8_t  res  = static_cast<uint8_t>(sum & 0xFFu);

    bool sa = (a & 0x80u) != 0;
    bool sb = (b & 0x80u) != 0;
    bool sr = (res & 0x80u) != 0;

    bool cf = sub ? (a < b) : (sum > 0xFFu);
    bool of = sub ? ((sa != sb) && (sr != sa)) : ((sa == sb) && (sr != sa));
    return { res, cf, of, sr, res == 0 };
}

uint8_t saturating_add_u8(uint8_t p1, uint8_t p2) {
    uint16_t sum = static_cast<uint16_t>(p1) + p2;
    return sum > 255u ? 255u : static_cast<uint8_t>(sum);
}

int main() {
    auto t1 = alu_add8(100, 50, false);
    assert(t1.result == 150 && !t1.cf && t1.of); // +100 + +50 = -106 signed overflow!
    assert(saturating_add_u8(200, 120) == 255);  // Clamped highlight instead of wrapping to 64
    std::cout << "All ALU & Saturating Compositor tests passed!\\n";
    return 0;
}`,
    pythonStarterCode: `def alu_add8(a: int, b: int, sub: bool = False) -> dict:
    a &= 0xFF
    b &= 0xFF
    eff_b = (~b) & 0xFF if sub else b
    cin = 1 if sub else 0
    full = a + eff_b + cin
    res = full & 0xFF

    sa, sb, sr = bool(a & 0x80), bool(b & 0x80), bool(res & 0x80)
    cf = (a < b) if sub else (full > 0xFF)
    of = ((sa != sb) and (sr != sa)) if sub else ((sa == sb) and (sr != sa))
    signed_res = res - 256 if sr else res
    return {"res": res, "signed": signed_res, "cf": cf, "of": of, "sf": sr, "zf": res == 0}

def saturating_add_u8(p1: int, p2: int) -> int:
    return min(255, (p1 & 0xFF) + (p2 & 0xFF))

if __name__ == "__main__":
    t1 = alu_add8(100, 50, sub=False)
    assert t1["res"] == 150 and not t1["cf"] and t1["of"] and t1["signed"] == -106
    assert saturating_add_u8(200, 120) == 255
    print("All ALU & Saturating Compositor tests passed!")`,
    testCases: [
      {
        id: 'tc1',
        input: 'alu_add8(100, 50, sub=false)',
        expectedOutput: 'res = 150 (0x96), signed = -106, CF = 0, OF = 1, SF = 1, ZF = 0',
        rationale:
          'Unsigned 100 + 50 = 150 fits in [0, 255] (CF=0), but signed +100 + +50 crosses +127 into negative territory (OF=1).',
      },
      {
        id: 'tc2',
        input: 'alu_add8(255, 1, sub=false)',
        expectedOutput: 'res = 0 (0x00), signed = 0, CF = 1, OF = 0, SF = 0, ZF = 1',
        rationale:
          'Unsigned 255 + 1 wraps to 0 (CF=1, ZF=1), whereas signed (-1) + (+1) = 0 has zero signed overflow (OF=0).',
      },
      {
        id: 'tc3',
        input: 'alu_add8(20, 60, sub=true)',
        expectedOutput: 'res = 216 (0xD8), signed = -40, CF = 1, OF = 0, SF = 1, ZF = 0',
        rationale:
          '20 - 60 = -40 in signed Two’s Complement (216 - 256 = -40), with an unsigned borrow (CF=1) and valid signed result (OF=0).',
      },
      {
        id: 'tc4',
        input: 'saturating_add_u8(200, 120)',
        expectedOutput: '255 (0xFF) instead of wrapping to 64 (0x40)',
        rationale:
          'Prevents bright 8-bit video pixels from wrapping around into dark shadows during additive blending.',
      },
    ],
    verificationChecklist: [
      {
        id: 'ch01-chk1',
        label: 'Verified Unified Adder/Subtractor via Two’s Complement (~B + 1)',
        verificationDetail:
          'Confirmed that A - B is computed by inverting B and setting carry_in = 1 without any separate subtraction truth table.',
      },
      {
        id: 'ch01-chk2',
        label: 'Verified Independence of Carry Flag (CF) and Overflow Flag (OF)',
        verificationDetail:
          'Tested cases where CF=0, OF=1 (100 + 50) and CF=1, OF=0 (255 + 1) and verified distinct flag outputs.',
      },
      {
        id: 'ch01-chk3',
        label: 'Verified -128 (0x80) Negation Edge Case',
        verificationDetail:
          'Confirmed that ~0x80 + 1 produces 0x80 (-128) because +128 cannot be represented in 8-bit Two’s Complement.',
      },
      {
        id: 'ch01-chk4',
        label: 'Verified Saturating 8-Bit Pixel Addition vs. Modulo-256 Wrap',
        verificationDetail:
          'Confirmed that saturating addition clamps 200 + 120 to 255 (pure white) instead of wrapping to 64.',
      },
    ],
  },
  bossGateConfig: {
    bossTitle: 'Chapter 1 Boss Gate: The Silicon Radix & Two’s Complement Trial',
    examinerPersona:
      'Professor Vance — Strict MIT 6.004 Hardware Architecture & Color Pipeline Examiner',
    syllabusTopics: [
      'Positional radix systems and why CMOS transistors use binary voltage thresholds with noise margins',
      'Direct 4-bit nibble mapping between binary and hexadecimal',
      'Two’s Complement negative-MSB weight (-2^(n-1)) and invert-plus-one negation (~x + 1)',
      'Why Two’s Complement allows a single adder circuit to handle both signed and unsigned addition and subtraction',
      'Distinguishing Unsigned Carry (CF) from Signed Overflow (OF)',
      '8-bit vs 10-bit vs 16-bit color channel quantization and bitwise RGB unpacking in DaVinci Resolve / After Effects',
    ],
    questionBlueprints: {
      q1ConceptualFocus:
        'Ask the student to explain WHY modern CPUs use Two’s Complement instead of Sign-Magnitude for signed integers (specifically contrasting the two-zeros issue and why a single hardware adder can compute A - B via ~B + 1), AND how the CPU distinguishes Unsigned Carry (CF) from Signed Overflow (OF).',
      q2CalculationFocus:
        'Generate a fresh, unseen 8-bit hexadecimal value with MSB=1 (e.g., 0xC9, 0xB7, 0xD3, or 0xE6—pick one at random) and ask the student to: (1) write its 8-bit binary nibble breakdown, (2) calculate both its unsigned decimal value and its signed Two’s Complement decimal value, and (3) determine whether adding a specific positive 8-bit number to another positive 8-bit number triggers CF, OF, or both.',
      q3AppliedScenarioFocus:
        'Present an applied video compositing / systems bug: an engineer writes an 8-bit additive glow node in C++ for After Effects/DaVinci using `uint8_t out = pixelA + pixelB;` where `pixelA = 0xD0` (208) and `pixelB = 0x60` (96). Ask the student what wrapped 8-bit value and visual artifact appear on screen, why it happens mathematically modulo 256, and how upgrading bit depth or using saturating arithmetic fixes it.',
    },
    gradingRubric: [
      'Question 1 passes ONLY if the student clearly explains how Two’s Complement unifies addition/subtraction in one adder circuit (or eliminates dual zeros) AND accurately distinguishes unsigned carry out of the MSB (CF) from signed sign-bit corruption (OF).',
      'Question 2 passes ONLY if the student calculates the exact binary bits, unsigned value, and negative signed Two’s Complement value (and flag states) accurately with their own work.',
      'Question 3 passes ONLY if the student computes the exact modulo-256 wrap result (e.g., 208 + 96 = 304 -> 304 - 256 = 48), explains why bright highlights suddenly turn dark on screen, and states the saturating clamp or float/16-bit headroom fix.',
    ],
  },
};
