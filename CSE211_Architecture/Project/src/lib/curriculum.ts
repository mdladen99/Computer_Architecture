export interface LearnTopic {
  id: string;
  title: string;
  summary: string;
  points: string[];
  example?: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const LEARN_TOPICS: LearnTopic[] = [
  {
    id: 'alu',
    title: '01. What is an ALU?',
    summary: 'The Arithmetic Logic Unit (ALU) is the combinational core inside a CPU that computes arithmetic, bitwise logic, shifts, and comparisons.',
    points: [
      'It holds no permanent memory of its own — outputs depend on inputs and the selected opcode.',
      'Registers hold operands before execution and latch results afterward.',
      'Inside real chips, multiplexers select whether the adder, logic slice, or shifter drives the output bus.',
    ],
  },
  {
    id: '8bit',
    title: '02. What is an 8-Bit System?',
    summary: 'An 8-bit architecture processes data words that are 8 binary digits (1 byte) wide, yielding 2⁸ = 256 distinct patterns.',
    points: [
      'Unsigned interpretation spans 0 (0x00) to 255 (0xFF).',
      'Signed two’s-complement interpretation spans −128 (0x80) to +127 (0x7F).',
      'Every result exceeding 8 bits wraps modulo 256 unless stored in a wider register (like MUL’s 16-bit product).',
    ],
  },
  {
    id: 'binary',
    title: '03. Binary Number System',
    summary: 'Binary is base-2 using digits 0 and 1, where each position represents a power of 2 from 2⁷ (128) down to 2⁰ (1).',
    points: [
      'Bit D7 is the Most Significant Bit (MSB); bit D0 is the Least Significant Bit (LSB).',
      'Every 4 binary bits (one nibble) map directly to 1 hexadecimal digit (0–F).',
    ],
    example: '0001 1110₂ = 16 + 8 + 4 + 2 = 30₁₀ = 0x1E',
  },
  {
    id: 'twos',
    title: '04. Two’s Complement',
    summary: 'Two’s complement encodes signed integers so the same adder hardware works for both positive and negative numbers.',
    points: [
      'To negate a value: invert every bit (one’s complement), then add 1.',
      'MSB (bit D7) carries weight −128 rather than +128.',
      'There is only one representation of zero (00000000₂).',
    ],
    example: '−10: +10 = 00001010 -> invert 11110101 -> +1 = 11110110 (0xF6 = 246 unsigned)',
  },
  {
    id: 'signed-unsigned',
    title: '05. Signed vs Unsigned',
    summary: 'The bit pattern never changes — interpretation depends on the instruction or programmer.',
    points: [
      '0xF6 means 246 unsigned, or −10 signed.',
      '200 + 100 wraps unsigned (CF = 1) while remaining −56 + 100 = +44 signed (OF = 0).',
      'Comparisons like GT/LT must specify signed vs unsigned mode to get accurate answers.',
    ],
  },
  {
    id: 'gates',
    title: '06. Logic Gates',
    summary: 'Logic gates combine Boolean inputs bit by bit with no carries between columns.',
    points: [
      'AND outputs 1 only when both bits are 1 (useful for masking).',
      'OR outputs 1 when either bit is 1 (useful for setting bits).',
      'XOR outputs 1 when bits differ (useful for toggling bits and building adders).',
      'NOT, NAND, NOR, and XNOR form inverted/universal Boolean functions.',
    ],
  },
  {
    id: 'carry-overflow',
    title: '07. Carry vs Overflow',
    summary: 'CF tracks unsigned out-of-range results; OF tracks signed two’s-complement out-of-range results.',
    points: [
      'CF = 1 on ADD when unsigned sum > 255 (carry out of D7).',
      'OF = 1 on ADD when two same-sign inputs produce the opposite sign bit.',
      'Example: 120 + 20 = 140 (−116 signed) sets OF = 1 and CF = 0.',
    ],
  },
  {
    id: 'flags',
    title: '08. Status Flags (SR)',
    summary: 'The Status Flag Register stores single-bit conditions generated during execution.',
    points: [
      'CF (Carry): unsigned carry-out, MUL > 255, or shifted-out bit.',
      'BF (Borrow): unsigned borrow on SUB, DEC, or CMP (A < B).',
      'ZF (Zero): set when the 8-bit result equals 0.',
      'NF (Negative/Sign): mirrors bit D7 of the result.',
      'OF (Overflow): signed two’s-complement range violation.',
      'Operations mark unused flags as N/A so you are never misled by stale bits.',
    ],
  },
  {
    id: 'registers',
    title: '09. CPU Registers',
    summary: 'Registers are ultra-fast storage slots inside the processor.',
    points: [
      'A & B hold operands; ACC & RES store computed outputs.',
      'PC (Program Counter) holds the address of the next instruction to fetch.',
      'IR (Instruction Register) holds the instruction currently being decoded.',
      'SR (Status Register) stores the packed CF/BF/ZF/NF/OF flag bits.',
    ],
  },
  {
    id: 'decode',
    title: '10. Instruction Decoding',
    summary: 'ALU-X uses a custom educational 16-bit instruction word to show how opcodes encode behavior.',
    points: [
      'Bits [15:11] (5 bits): Opcode (0x00–0x1F).',
      'Bits [10:8] (3 bits): Addressing Mode (REG_REG, REG_IMM, SIGNED_REG, SIGNED_IMM).',
      'Bits [7:0] (8 bits): Immediate constant byte (0x00–0xFF).',
    ],
    example: 'ADD A, #20 -> (0x01 << 11) | (0x01 << 8) | 0x14 = 0x0914',
  },
  {
    id: 'fde',
    title: '11. Fetch–Decode–Execute Cycle',
    summary: 'Every instruction advances through three synchronized stages.',
    points: [
      'FETCH: Copy memory[PC] into IR, then increment PC.',
      'DECODE: Split IR into opcode, mode, and immediate; generate control signals.',
      'EXECUTE: Route operands through the ALU, store the result, and update meaningful status flags.',
    ],
  },
  {
    id: 'control-unit',
    title: '12. Control Unit',
    summary: 'The Control Unit orchestrates every register transfer and ALU operation using Boolean control lines.',
    points: [
      'MEM_RD, IR_LD, and PC_INC drive the instruction fetch.',
      'SRC_MUX selects whether Register B or the Immediate byte enters the ALU.',
      'ALU_EN, ALU_OP, RES_WR, and FLAG_WR commit the computation result.',
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'What is the valid range of an 8-bit signed two’s-complement integer?',
    options: ['0 to 255', '−127 to +127', '−128 to +127', '−256 to +255'],
    correctIndex: 2,
    explanation: 'Because the MSB carries weight −128 in two’s complement, the representable range is −128 to +127.',
  },
  {
    id: 2,
    question: 'In 8-bit addition, what is 200 + 100?',
    options: ['Result = 44, CF = 1, OF = 0', 'Result = 255, CF = 0, OF = 1', 'Result = 44, CF = 0, OF = 1', 'Result = 100, CF = 1, OF = 0'],
    correctIndex: 0,
    explanation: '300 mod 256 = 44 (0x2C). CF = 1 because 300 > 255, while OF = 0 because (−56) + (+100) = +44 is valid signed.',
  },
  {
    id: 3,
    question: 'Which condition asserts the Signed Overflow Flag (OF) during addition?',
    options: [
      'The 8-bit result equals 0',
      'Adding two same-sign numbers produces the opposite sign',
      'Unsigned sum exceeds 255',
      'Least significant bit equals 1',
    ],
    correctIndex: 1,
    explanation: 'For example, (+120) + (+20) yields 0x8C (−116 signed), setting OF = 1 even though CF = 0.',
  },
  {
    id: 4,
    question: 'Which register holds the instruction currently being decoded?',
    options: ['Program Counter (PC)', 'Accumulator (ACC)', 'Instruction Register (IR)', 'Status Register (SR)'],
    correctIndex: 2,
    explanation: 'During FETCH, memory[PC] is loaded into IR before PC advances to the next slot.',
  },
  {
    id: 5,
    question: 'What distinguishes Arithmetic Shift Right (ASR) from Logical Shift Right (LSR)?',
    options: [
      'ASR always inserts 0 at bit D7',
      'ASR preserves the original sign bit (bit D7)',
      'ASR shifts left instead of right',
      'ASR clears the Carry Flag',
    ],
    correctIndex: 1,
    explanation: 'ASR copies the original MSB into D7 so negative two’s-complement numbers stay negative when halved.',
  },
  {
    id: 6,
    question: 'What does bitwise 00001100 XOR 00001010 evaluate to?',
    options: ['00001000', '00001110', '00000110', '00000011'],
    correctIndex: 2,
    explanation: 'XOR outputs 1 wherever the two input bits differ (bits D2 and D1).',
  },
  {
    id: 7,
    question: 'Why does ALU-X display a full 16-bit product alongside the 8-bit result for MUL?',
    options: [
      '255 × 255 = 65,025 requires up to 16 bits',
      'All registers in ALU-X are 16-bit',
      'Division depends on the upper byte',
      'To convert signed numbers to floats',
    ],
    correctIndex: 0,
    explanation: 'Multiplying two 8-bit numbers can yield a value up to 65,025 (0xFE01), which cannot fit inside a single byte.',
  },
  {
    id: 8,
    question: 'What happens during the FETCH stage of the Fetch–Decode–Execute cycle?',
    options: [
      'The ALU adds Register A and Register B',
      'The Status Register is cleared to 0',
      'An instruction is read from memory into IR and PC increments',
      'Operands are negated into two’s complement',
    ],
    correctIndex: 2,
    explanation: 'FETCH retrieves the next instruction addressed by PC, latches it into IR, and increments PC.',
  },
  {
    id: 9,
    question: 'Which flag is set when executing 10 − 25 in unsigned 8-bit arithmetic?',
    options: ['BF = 1 (Borrow)', 'OF = 1 (Overflow)', 'ZF = 1 (Zero)', 'None of the flags'],
    correctIndex: 0,
    explanation: 'Because 10 < 25, subtracting requires an unsigned borrow, setting BF = 1 (result = 241 / 0xF1).',
  },
  {
    id: 10,
    question: 'In ALU-X’s custom 16-bit instruction format, which bits store the 5-bit opcode?',
    options: ['Bits [7:0]', 'Bits [10:8]', 'Bits [15:11]', 'Bits [15:0]'],
    correctIndex: 2,
    explanation: 'Bits [15:11] hold the 5-bit opcode (0x00–0x1F), [10:8] hold mode, and [7:0] hold the immediate byte.',
  },
];
