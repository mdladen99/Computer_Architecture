export type AluOp =
  | 'NOP'
  | 'ADD'
  | 'SUB'
  | 'MUL'
  | 'DIV'
  | 'INC'
  | 'DEC'
  | 'AND'
  | 'OR'
  | 'XOR'
  | 'NOT'
  | 'NAND'
  | 'NOR'
  | 'XNOR'
  | 'LSL'
  | 'LSR'
  | 'ASR'
  | 'ROL'
  | 'ROR'
  | 'RCL'
  | 'RCR'
  | 'CMP_EQ'
  | 'CMP_NEQ'
  | 'CMP_GT'
  | 'CMP_LT'
  | 'CMP_GTE'
  | 'CMP_LTE';

export type AluCategory = 'ARITHMETIC' | 'LOGIC' | 'SHIFT_ROTATE' | 'COMPARE' | 'NONE';

export interface StatusFlags {
  cf: number;
  bf: number;
  zf: number;
  nf: number;
  of: number;
  defined: {
    cf: boolean;
    bf: boolean;
    zf: boolean;
    nf: boolean;
    of: boolean;
  };
  raw: number;
  reasons: {
    cf: string;
    bf: string;
    zf: string;
    nf: string;
    of: string;
  };
}

export interface AluOutput {
  op: AluOp;
  a: number;
  b: number;
  carryIn: number;
  signedMode: boolean;
  result: number;
  fullProduct: number;
  quotient: number;
  remainder: number;
  carries: number[];
  borrows: number[];
  bitOut: number;
  compareTrue: boolean;
  error: boolean;
  errorMsg: string;
  flags: StatusFlags;
}

export interface RegisterFile {
  regA: number;
  regB: number;
  acc: number;
  result: number;
  pc: number;
  ir: number;
  sr: StatusFlags;
}

export type OpcodeName =
  | 'NOP'
  | 'ADD'
  | 'SUB'
  | 'MUL'
  | 'DIV'
  | 'INC'
  | 'DEC'
  | 'AND'
  | 'OR'
  | 'XOR'
  | 'NOT'
  | 'NAND'
  | 'NOR'
  | 'XNOR'
  | 'LSL'
  | 'LSR'
  | 'ASR'
  | 'ROL'
  | 'ROR'
  | 'RCL'
  | 'RCR'
  | 'CMP_EQ'
  | 'CMP_NEQ'
  | 'CMP_GT'
  | 'CMP_LT'
  | 'CMP_GTE'
  | 'CMP_LTE'
  | 'LDI_A'
  | 'LDI_B'
  | 'MOV_RES_A'
  | 'MOV_RES_B'
  | 'HLT';

export type AddrMode = 0 | 1 | 2 | 3; // 0=REG_REG, 1=REG_IMM, 2=SIGNED_REG, 3=SIGNED_IMM

export interface DecodedInstruction {
  raw: number;
  opcode: number;
  mnemonic: OpcodeName;
  mode: AddrMode;
  modeLabel: string;
  imm: number;
  aluOp: AluOp;
  usesImm: boolean;
  signedMode: boolean;
  disassembly: string;
}

export interface ControlSignals {
  memRead: boolean;
  irLoad: boolean;
  pcInc: boolean;
  aluEnable: boolean;
  aluOp: AluOp;
  srcMux: 'REG_B' | 'IMM8';
  regWriteA: boolean;
  regWriteB: boolean;
  resWrite: boolean;
  flagWrite: boolean;
  halt: boolean;
}

export type CpuStage = 'FETCH' | 'DECODE' | 'EXECUTE';

export interface CpuState {
  regs: RegisterFile;
  memory: number[];
  stage: CpuStage;
  currentInstr: DecodedInstruction | null;
  currentSignals: ControlSignals | null;
  lastAlu: AluOutput | null;
  halted: boolean;
  cycles: number;
  lastEvent: string;
}

export interface HistoryEntry {
  id: string;
  op: AluOp;
  category: AluCategory;
  a: number;
  b: number;
  result: number;
  fullProduct: number;
  flags: StatusFlags;
  error: boolean;
  timestamp: string;
  signedMode: boolean;
}

export interface OpMeta {
  op: AluOp;
  label: string;
  symbol: string;
  category: AluCategory;
  unary: boolean;
  opcode: number;
  description: string;
}

export const OPCODE_TABLE: OpcodeName[] = [
  'NOP',
  'ADD',
  'SUB',
  'MUL',
  'DIV',
  'INC',
  'DEC',
  'AND',
  'OR',
  'XOR',
  'NOT',
  'NAND',
  'NOR',
  'XNOR',
  'LSL',
  'LSR',
  'ASR',
  'ROL',
  'ROR',
  'RCL',
  'RCR',
  'CMP_EQ',
  'CMP_NEQ',
  'CMP_GT',
  'CMP_LT',
  'CMP_GTE',
  'CMP_LTE',
  'LDI_A',
  'LDI_B',
  'MOV_RES_A',
  'MOV_RES_B',
  'HLT',
];

export const MODE_LABELS: Record<AddrMode, string> = {
  0: 'REG_REG (A, B)',
  1: 'REG_IMM (A, #Imm8)',
  2: 'SIGNED_REG (A, B)',
  3: 'SIGNED_IMM (A, #Imm8)',
};

export const ALU_OPS: OpMeta[] = [
  { op: 'ADD', label: 'ADD', symbol: '+', category: 'ARITHMETIC', unary: false, opcode: 0x01, description: 'Adds A and B using an 8-bit ripple-carry full-adder chain.' },
  { op: 'SUB', label: 'SUB', symbol: '−', category: 'ARITHMETIC', unary: false, opcode: 0x02, description: 'Subtracts B from A with borrow tracking (equivalent to A + ~B + 1).' },
  { op: 'MUL', label: 'MUL', symbol: '×', category: 'ARITHMETIC', unary: false, opcode: 0x03, description: 'Multiplies A and B, distinguishing the low 8-bit result from the full 16-bit product.' },
  { op: 'DIV', label: 'DIV', symbol: '÷', category: 'ARITHMETIC', unary: false, opcode: 0x04, description: 'Unsigned integer division returning quotient and remainder with divide-by-zero protection.' },
  { op: 'INC', label: 'INC', symbol: '+1', category: 'ARITHMETIC', unary: true, opcode: 0x05, description: 'Increments operand A by 1.' },
  { op: 'DEC', label: 'DEC', symbol: '−1', category: 'ARITHMETIC', unary: true, opcode: 0x06, description: 'Decrements operand A by 1.' },

  { op: 'AND', label: 'AND', symbol: '&', category: 'LOGIC', unary: false, opcode: 0x07, description: 'Outputs 1 only where both corresponding bits in A and B are 1.' },
  { op: 'OR', label: 'OR', symbol: '|', category: 'LOGIC', unary: false, opcode: 0x08, description: 'Outputs 1 where at least one corresponding bit in A or B is 1.' },
  { op: 'XOR', label: 'XOR', symbol: '^', category: 'LOGIC', unary: false, opcode: 0x09, description: 'Outputs 1 where corresponding bits in A and B differ.' },
  { op: 'NOT', label: 'NOT', symbol: '~', category: 'LOGIC', unary: true, opcode: 0x0a, description: "Inverts every bit of operand A (one's complement)." },
  { op: 'NAND', label: 'NAND', symbol: '~&', category: 'LOGIC', unary: false, opcode: 0x0b, description: 'Inverted AND: outputs 0 only where both corresponding bits are 1.' },
  { op: 'NOR', label: 'NOR', symbol: '~|', category: 'LOGIC', unary: false, opcode: 0x0c, description: 'Inverted OR: outputs 1 only where both corresponding bits are 0.' },
  { op: 'XNOR', label: 'XNOR', symbol: '~^', category: 'LOGIC', unary: false, opcode: 0x0d, description: 'Inverted XOR: outputs 1 where corresponding bits are identical.' },

  { op: 'LSL', label: 'LSL', symbol: '<<', category: 'SHIFT_ROTATE', unary: true, opcode: 0x0e, description: 'Logical Shift Left: shifts bits left by 1, inserts 0 at LSB, moves MSB to CF.' },
  { op: 'LSR', label: 'LSR', symbol: '>>', category: 'SHIFT_ROTATE', unary: true, opcode: 0x0f, description: 'Logical Shift Right: shifts bits right by 1, inserts 0 at MSB, moves LSB to CF.' },
  { op: 'ASR', label: 'ASR', symbol: '>>>', category: 'SHIFT_ROTATE', unary: true, opcode: 0x10, description: 'Arithmetic Shift Right: shifts right by 1 while preserving the sign bit (MSB).' },
  { op: 'ROL', label: 'ROL', symbol: 'ROL', category: 'SHIFT_ROTATE', unary: true, opcode: 0x11, description: 'Rotate Left: shifts left by 1 and wraps MSB back into LSB and CF.' },
  { op: 'ROR', label: 'ROR', symbol: 'ROR', category: 'SHIFT_ROTATE', unary: true, opcode: 0x12, description: 'Rotate Right: shifts right by 1 and wraps LSB back into MSB and CF.' },
  { op: 'RCL', label: 'RCL', symbol: 'RCL', category: 'SHIFT_ROTATE', unary: true, opcode: 0x13, description: 'Rotate Through Carry Left: 9-bit rotation where CF enters LSB and MSB moves to CF.' },
  { op: 'RCR', label: 'RCR', symbol: 'RCR', category: 'SHIFT_ROTATE', unary: true, opcode: 0x14, description: 'Rotate Through Carry Right: 9-bit rotation where CF enters MSB and LSB moves to CF.' },

  { op: 'CMP_EQ', label: 'EQ', symbol: '==', category: 'COMPARE', unary: false, opcode: 0x15, description: 'Tests whether A equals B and sets subtraction-based flags.' },
  { op: 'CMP_NEQ', label: 'NEQ', symbol: '!=', category: 'COMPARE', unary: false, opcode: 0x16, description: 'Tests whether A does not equal B and sets subtraction-based flags.' },
  { op: 'CMP_GT', label: 'GT', symbol: '>', category: 'COMPARE', unary: false, opcode: 0x17, description: 'Tests A > B using either unsigned or two’s-complement signed interpretation.' },
  { op: 'CMP_LT', label: 'LT', symbol: '<', category: 'COMPARE', unary: false, opcode: 0x18, description: 'Tests A < B using either unsigned or two’s-complement signed interpretation.' },
  { op: 'CMP_GTE', label: 'GTE', symbol: '>=', category: 'COMPARE', unary: false, opcode: 0x19, description: 'Tests A >= B using either unsigned or two’s-complement signed interpretation.' },
  { op: 'CMP_LTE', label: 'LTE', symbol: '<=', category: 'COMPARE', unary: false, opcode: 0x1a, description: 'Tests A <= B using either unsigned or two’s-complement signed interpretation.' },
];

export function getOpMeta(op: AluOp): OpMeta {
  return (
    ALU_OPS.find((item) => item.op === op) ?? {
      op: 'NOP',
      label: 'NOP',
      symbol: 'NOP',
      category: 'NONE',
      unary: true,
      opcode: 0x00,
      description: 'No operation; passes input through unchanged.',
    }
  );
}

export function u8(value: number): number {
  return value & 0xff;
}

export function toSigned8(value: number): number {
  const b = u8(value);
  return b >= 128 ? b - 256 : b;
}

export function toBin8(value: number): string {
  return u8(value).toString(2).padStart(8, '0');
}

export function toBin16(value: number): string {
  return (value & 0xffff).toString(2).padStart(16, '0');
}

export function toHex8(value: number): string {
  return `0x${u8(value).toString(16).toUpperCase().padStart(2, '0')}`;
}

export function toHex16(value: number): string {
  return `0x${(value & 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;
}

export function parseU8(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  let parsed: number;
  if (/^0b[01]+$/i.test(trimmed)) {
    parsed = parseInt(trimmed.slice(2), 2);
  } else if (/^0x[0-9a-f]+$/i.test(trimmed)) {
    parsed = parseInt(trimmed.slice(2), 16);
  } else if (/^-?\d+$/.test(trimmed)) {
    parsed = parseInt(trimmed, 10);
  } else {
    return null;
  }
  if (Number.isNaN(parsed)) return null;
  if (parsed >= 0 && parsed <= 255) return parsed;
  if (parsed >= -128 && parsed < 0) return u8(parsed);
  return null;
}

export function emptyFlags(): StatusFlags {
  return {
    cf: 0,
    bf: 0,
    zf: 0,
    nf: 0,
    of: 0,
    defined: { cf: false, bf: false, zf: false, nf: false, of: false },
    raw: 0,
    reasons: {
      cf: 'Not computed yet.',
      bf: 'Not computed yet.',
      zf: 'Not computed yet.',
      nf: 'Not computed yet.',
      of: 'Not computed yet.',
    },
  };
}

function packFlags(cf: number, bf: number, zf: number, nf: number, of: number): number {
  return (cf ? 1 : 0) | (bf ? 2 : 0) | (zf ? 4 : 0) | (nf ? 8 : 0) | (of ? 16 : 0);
}

export function executeAlu(
  op: AluOp,
  rawA: number,
  rawB: number,
  carryIn = 0,
  signedMode = false
): AluOutput {
  const a = u8(rawA);
  const b = u8(rawB);
  const cin = carryIn ? 1 : 0;

  const carries = Array(9).fill(0);
  const borrows = Array(9).fill(0);
  let result = a;
  let fullProduct = a;
  let quotient = 0;
  let remainder = 0;
  let bitOut = 0;
  let compareTrue = false;
  let error = false;
  let errorMsg = '';
  const flags = emptyFlags();

  const runAdd = (lhs: number, rhs: number) => {
    let c = 0;
    carries[0] = 0;
    let r = 0;
    for (let i = 0; i < 8; i++) {
      const ba = (lhs >> i) & 1;
      const bb = (rhs >> i) & 1;
      const sum = ba + bb + c;
      if (sum & 1) r |= 1 << i;
      c = sum >> 1;
      carries[i + 1] = c;
    }
    const sum16 = lhs + rhs;
    result = u8(r);
    fullProduct = sum16;
    const cf = sum16 > 255 ? 1 : 0;
    const zf = result === 0 ? 1 : 0;
    const nf = result & 0x80 ? 1 : 0;
    const of = (~(lhs ^ rhs) & (lhs ^ result) & 0x80) !== 0 ? 1 : 0;
    flags.cf = cf;
    flags.zf = zf;
    flags.nf = nf;
    flags.of = of;
    flags.defined = { cf: true, bf: false, zf: true, nf: true, of: true };
    flags.raw = packFlags(cf, 0, zf, nf, of);
    flags.reasons = {
      cf: cf ? `Unsigned sum ${sum16} exceeds 255 (carry-out from bit D7).` : `Unsigned sum ${sum16} fits within 0–255.`,
      bf: 'Not applicable to addition.',
      zf: zf ? 'Low 8-bit result is 00000000 (0).' : `Low 8-bit result is non-zero (${result}).`,
      nf: nf ? 'MSB (bit D7) is 1, indicating negative in two’s complement.' : 'MSB (bit D7) is 0, indicating non-negative in two’s complement.',
      of: of
        ? `Signed overflow: (${toSigned8(lhs)}) + (${toSigned8(rhs)}) = ${toSigned8(lhs) + toSigned8(rhs)}, outside −128..+127.`
        : `Signed sum ${toSigned8(lhs) + toSigned8(rhs)} fits within −128..+127.`,
    };
  };

  const runSub = (lhs: number, rhs: number) => {
    let br = 0;
    borrows[0] = 0;
    let r = 0;
    for (let i = 0; i < 8; i++) {
      const ba = (lhs >> i) & 1;
      const bb = (rhs >> i) & 1;
      let diff = ba - bb - br;
      if (diff < 0) {
        diff += 2;
        br = 1;
      } else {
        br = 0;
      }
      if (diff & 1) r |= 1 << i;
      borrows[i + 1] = br;
    }
    result = u8(r);
    const bf = lhs < rhs ? 1 : 0;
    const cf = lhs >= rhs ? 1 : 0;
    const zf = result === 0 ? 1 : 0;
    const nf = result & 0x80 ? 1 : 0;
    const of = ((lhs ^ rhs) & (lhs ^ result) & 0x80) !== 0 ? 1 : 0;
    flags.cf = cf;
    flags.bf = bf;
    flags.zf = zf;
    flags.nf = nf;
    flags.of = of;
    flags.defined = { cf: true, bf: true, zf: true, nf: true, of: true };
    flags.raw = packFlags(cf, bf, zf, nf, of);
    flags.reasons = {
      cf: cf ? `Two’s-complement adder carry-out = 1 (A ≥ B, no borrow).` : `Two’s-complement adder carry-out = 0 (A < B, borrow occurred).`,
      bf: bf ? `Unsigned borrow required because ${lhs} < ${rhs}.` : `No borrow required because ${lhs} ≥ ${rhs}.`,
      zf: zf ? 'Difference equals 0 (operands are equal).' : `Difference is non-zero (${result}).`,
      nf: nf ? 'MSB (bit D7) is 1 (negative in two’s complement).' : 'MSB (bit D7) is 0 (non-negative in two’s complement).',
      of: of
        ? `Signed overflow: (${toSigned8(lhs)}) − (${toSigned8(rhs)}) = ${toSigned8(lhs) - toSigned8(rhs)}, outside −128..+127.`
        : `Signed difference ${toSigned8(lhs) - toSigned8(rhs)} fits within −128..+127.`,
    };
  };

  const applyLogicFlags = (r: number) => {
    result = u8(r);
    const zf = result === 0 ? 1 : 0;
    const nf = result & 0x80 ? 1 : 0;
    flags.zf = zf;
    flags.nf = nf;
    flags.defined = { cf: false, bf: false, zf: true, nf: true, of: false };
    flags.raw = packFlags(0, 0, zf, nf, 0);
    flags.reasons = {
      cf: 'Not defined for bitwise logic operations.',
      bf: 'Not defined for bitwise logic operations.',
      zf: zf ? 'All 8 result bits are 0.' : `At least one result bit is 1 (${toHex8(result)}).`,
      nf: nf ? 'MSB (bit D7) is 1.' : 'MSB (bit D7) is 0.',
      of: 'Not defined for bitwise logic operations.',
    };
  };

  const applyShiftFlags = (r: number, bout: number, isLsl: boolean) => {
    result = u8(r);
    bitOut = bout ? 1 : 0;
    const cf = bitOut;
    const zf = result === 0 ? 1 : 0;
    const nf = result & 0x80 ? 1 : 0;
    const of = isLsl && ((a ^ result) & 0x80) !== 0 ? 1 : 0;
    flags.cf = cf;
    flags.zf = zf;
    flags.nf = nf;
    flags.of = of;
    flags.defined = { cf: true, bf: false, zf: true, nf: true, of: isLsl };
    flags.raw = packFlags(cf, 0, zf, nf, of);
    flags.reasons = {
      cf: `Bit shifted/rotated out into CF is ${cf}.`,
      bf: 'Not defined for shift/rotate operations.',
      zf: zf ? 'Shifted 8-bit result is 0.' : `Shifted result is non-zero (${result}).`,
      nf: nf ? 'New MSB (bit D7) is 1.' : 'New MSB (bit D7) is 0.',
      of: isLsl
        ? of
          ? 'Sign bit (D7) changed during single-bit left shift.'
          : 'Sign bit (D7) remained unchanged.'
        : 'Not defined for this shift/rotate operation.',
    };
  };

  switch (op) {
    case 'ADD':
      runAdd(a, b);
      break;
    case 'INC':
      runAdd(a, 1);
      break;
    case 'SUB':
      runSub(a, b);
      break;
    case 'DEC':
      runSub(a, 1);
      break;
    case 'MUL': {
      const prod = a * b;
      const sprod = toSigned8(a) * toSigned8(b);
      fullProduct = prod;
      result = u8(prod);
      const cf = prod > 255 ? 1 : 0;
      const zf = result === 0 ? 1 : 0;
      const nf = result & 0x80 ? 1 : 0;
      const of = sprod < -128 || sprod > 127 ? 1 : 0;
      flags.cf = cf;
      flags.zf = zf;
      flags.nf = nf;
      flags.of = of;
      flags.defined = { cf: true, bf: false, zf: true, nf: true, of: true };
      flags.raw = packFlags(cf, 0, zf, nf, of);
      flags.reasons = {
        cf: cf ? `Full 16-bit product (${prod}) exceeds 8-bit max 255.` : `Product (${prod}) fits inside 8 bits.`,
        bf: 'Not defined for multiplication.',
        zf: zf ? 'Low 8-bit byte of product is 0.' : `Low 8-bit byte is ${result}.`,
        nf: nf ? 'MSB of low 8-bit byte is 1.' : 'MSB of low 8-bit byte is 0.',
        of: of ? `Signed product ${sprod} is outside −128..+127.` : `Signed product ${sprod} fits in −128..+127.`,
      };
      break;
    }
    case 'DIV': {
      if (b === 0) {
        error = true;
        errorMsg = 'Division by zero is undefined. Operand B must be non-zero.';
      } else {
        quotient = Math.floor(a / b);
        remainder = a % b;
        result = quotient;
        const zf = quotient === 0 ? 1 : 0;
        const nf = quotient & 0x80 ? 1 : 0;
        flags.zf = zf;
        flags.nf = nf;
        flags.defined = { cf: false, bf: false, zf: true, nf: true, of: false };
        flags.raw = packFlags(0, 0, zf, nf, 0);
        flags.reasons = {
          cf: 'Not defined for unsigned division.',
          bf: 'Not defined for unsigned division.',
          zf: zf ? 'Quotient is 0.' : `Quotient is ${quotient}.`,
          nf: nf ? 'MSB of quotient is 1.' : 'MSB of quotient is 0.',
          of: 'Not defined for unsigned division.',
        };
      }
      break;
    }
    case 'AND':
      applyLogicFlags(a & b);
      break;
    case 'OR':
      applyLogicFlags(a | b);
      break;
    case 'XOR':
      applyLogicFlags(a ^ b);
      break;
    case 'NOT':
      applyLogicFlags(~a);
      break;
    case 'NAND':
      applyLogicFlags(~(a & b));
      break;
    case 'NOR':
      applyLogicFlags(~(a | b));
      break;
    case 'XNOR':
      applyLogicFlags(~(a ^ b));
      break;
    case 'LSL':
      applyShiftFlags(a << 1, (a >> 7) & 1, true);
      break;
    case 'LSR':
      applyShiftFlags(a >> 1, a & 1, false);
      break;
    case 'ASR':
      applyShiftFlags((a >> 1) | (a & 0x80), a & 1, false);
      break;
    case 'ROL': {
      const msb = (a >> 7) & 1;
      applyShiftFlags((a << 1) | msb, msb, false);
      break;
    }
    case 'ROR': {
      const lsb = a & 1;
      applyShiftFlags((a >> 1) | (lsb << 7), lsb, false);
      break;
    }
    case 'RCL': {
      const msb = (a >> 7) & 1;
      applyShiftFlags((a << 1) | cin, msb, false);
      break;
    }
    case 'RCR': {
      const lsb = a & 1;
      applyShiftFlags((a >> 1) | (cin << 7), lsb, false);
      break;
    }
    case 'CMP_EQ':
    case 'CMP_NEQ':
    case 'CMP_GT':
    case 'CMP_LT':
    case 'CMP_GTE':
    case 'CMP_LTE': {
      const lhs = signedMode ? toSigned8(a) : a;
      const rhs = signedMode ? toSigned8(b) : b;
      if (op === 'CMP_EQ') compareTrue = lhs === rhs;
      else if (op === 'CMP_NEQ') compareTrue = lhs !== rhs;
      else if (op === 'CMP_GT') compareTrue = lhs > rhs;
      else if (op === 'CMP_LT') compareTrue = lhs < rhs;
      else if (op === 'CMP_GTE') compareTrue = lhs >= rhs;
      else compareTrue = lhs <= rhs;
      runSub(a, b);
      result = compareTrue ? 1 : 0;
      break;
    }
    case 'NOP':
    default:
      result = a;
      break;
  }

  return {
    op,
    a,
    b,
    carryIn: cin,
    signedMode,
    result,
    fullProduct,
    quotient,
    remainder,
    carries,
    borrows,
    bitOut,
    compareTrue,
    error,
    errorMsg,
    flags,
  };
}

export function createInitialRegisters(): RegisterFile {
  return {
    regA: 10,
    regB: 20,
    acc: 0,
    result: 0,
    pc: 0,
    ir: 0,
    sr: emptyFlags(),
  };
}

export function encodeInstruction(opcode: number, mode: AddrMode, imm: number): number {
  return (((opcode & 0x1f) << 11) | ((mode & 0x07) << 8) | (imm & 0xff)) & 0xffff;
}

export function decodeInstruction(raw: number): DecodedInstruction {
  const word = raw & 0xffff;
  const opcode = (word >> 11) & 0x1f;
  const mode = ((word >> 8) & 0x03) as AddrMode;
  const imm = word & 0xff;
  const mnemonic = OPCODE_TABLE[opcode] ?? 'NOP';
  const aluOp: AluOp =
    opcode >= 0x01 && opcode <= 0x1a ? (mnemonic as AluOp) : 'NOP';
  const usesImm = mode === 1 || mode === 3 || mnemonic === 'LDI_A' || mnemonic === 'LDI_B';
  const signedMode = mode === 2 || mode === 3;
  const unaryAlu = aluOp !== 'NOP' && getOpMeta(aluOp).unary;

  let disassembly: string = mnemonic;
  if (mnemonic === 'LDI_A' || mnemonic === 'LDI_B') {
    disassembly = `${mnemonic} #${imm} (${toHex8(imm)})`;
  } else if (unaryAlu) {
    disassembly = `${mnemonic} A`;
  } else if (aluOp !== 'NOP') {
    const suffix = signedMode ? ' (signed)' : '';
    disassembly = usesImm ? `${mnemonic} A, #${imm}${suffix}` : `${mnemonic} A, B${suffix}`;
  }

  return {
    raw: word,
    opcode,
    mnemonic,
    mode,
    modeLabel: MODE_LABELS[mode],
    imm,
    aluOp,
    usesImm,
    signedMode,
    disassembly,
  };
}

export function decodeControlSignals(dec: DecodedInstruction): ControlSignals {
  const isAlu = dec.opcode >= 0x01 && dec.opcode <= 0x1a;
  return {
    memRead: true,
    irLoad: true,
    pcInc: dec.mnemonic !== 'HLT',
    aluEnable: isAlu,
    aluOp: dec.aluOp,
    srcMux: dec.usesImm ? 'IMM8' : 'REG_B',
    regWriteA: dec.mnemonic === 'LDI_A' || dec.mnemonic === 'MOV_RES_A',
    regWriteB: dec.mnemonic === 'LDI_B' || dec.mnemonic === 'MOV_RES_B',
    resWrite: isAlu,
    flagWrite: isAlu,
    halt: dec.mnemonic === 'HLT',
  };
}

export function defaultProgramWords(): number[] {
  return [
    encodeInstruction(0x1b, 1, 25),   // LDI_A #25
    encodeInstruction(0x1c, 1, 17),   // LDI_B #17
    encodeInstruction(0x01, 0, 0),    // ADD A, B -> 42
    encodeInstruction(0x1d, 0, 0),    // MOV_RES_A -> A = 42
    encodeInstruction(0x0e, 0, 0),    // LSL A -> RES = 84
    encodeInstruction(0x02, 1, 100),  // SUB A, #100 -> 198 (-58, BF=1)
    encodeInstruction(0x09, 1, 0x0f), // XOR A, #0x0F -> 37
    encodeInstruction(0x1f, 0, 0),    // HLT
  ];
}

export function createInitialCpuState(): CpuState {
  return {
    regs: {
      regA: 0,
      regB: 0,
      acc: 0,
      result: 0,
      pc: 0,
      ir: 0,
      sr: emptyFlags(),
    },
    memory: defaultProgramWords(),
    stage: 'FETCH',
    currentInstr: null,
    currentSignals: null,
    lastAlu: null,
    halted: false,
    cycles: 0,
    lastEvent: 'Ready to fetch instruction at PC = 0.',
  };
}

export function stepCpuStage(prev: CpuState): CpuState {
  if (prev.halted) return prev;
  const next: CpuState = {
    ...prev,
    regs: { ...prev.regs, sr: { ...prev.regs.sr } },
    memory: [...prev.memory],
  };

  if (next.stage === 'FETCH') {
    if (next.regs.pc >= next.memory.length) {
      next.halted = true;
      next.lastEvent = 'End of program memory reached. CPU halted.';
      return next;
    }
    const word = next.memory[next.regs.pc];
    const fetchedPc = next.regs.pc;
    next.regs.ir = word;
    next.regs.pc = u8(next.regs.pc + 1);
    next.stage = 'DECODE';
    next.lastEvent = `FETCH: Read ${toHex16(word)} from memory[${fetchedPc}] into IR, then incremented PC to ${next.regs.pc}.`;
    return next;
  }

  if (next.stage === 'DECODE') {
    const dec = decodeInstruction(next.regs.ir);
    const sig = decodeControlSignals(dec);
    next.currentInstr = dec;
    next.currentSignals = sig;
    next.stage = 'EXECUTE';
    next.lastEvent = `DECODE: Opcode 0x${dec.opcode.toString(16).toUpperCase().padStart(2, '0')} decoded as "${dec.disassembly}". Control signals generated.`;
    return next;
  }

  // EXECUTE
  const dec = next.currentInstr;
  const sig = next.currentSignals;
  next.cycles += 1;
  if (!dec || !sig) {
    next.stage = 'FETCH';
    return next;
  }

  if (sig.halt) {
    next.halted = true;
    next.lastEvent = `EXECUTE: HLT asserted. Execution stopped after ${next.cycles} instructions.`;
  } else if (dec.mnemonic === 'LDI_A') {
    next.regs.regA = dec.imm;
    next.lastEvent = `EXECUTE: Loaded immediate ${dec.imm} (${toHex8(dec.imm)}) into Register A.`;
  } else if (dec.mnemonic === 'LDI_B') {
    next.regs.regB = dec.imm;
    next.lastEvent = `EXECUTE: Loaded immediate ${dec.imm} (${toHex8(dec.imm)}) into Register B.`;
  } else if (dec.mnemonic === 'MOV_RES_A') {
    next.regs.regA = next.regs.result;
    next.lastEvent = `EXECUTE: Copied RES (${next.regs.result}) into Register A.`;
  } else if (dec.mnemonic === 'MOV_RES_B') {
    next.regs.regB = next.regs.result;
    next.lastEvent = `EXECUTE: Copied RES (${next.regs.result}) into Register B.`;
  } else if (sig.aluEnable) {
    const rhs = sig.srcMux === 'IMM8' ? dec.imm : next.regs.regB;
    const out = executeAlu(dec.aluOp, next.regs.regA, rhs, next.regs.sr.cf, dec.signedMode);
    next.lastAlu = out;
    if (out.error) {
      next.lastEvent = `EXECUTE ERROR: ${out.errorMsg}`;
    } else {
      next.regs.result = out.result;
      next.regs.acc = out.result;
      next.regs.sr = out.flags;
      next.lastEvent = `EXECUTE: Ran ${dec.disassembly} -> RES=${out.result} (${toHex8(out.result)}), SR=${toHex8(out.flags.raw)}.`;
    }
  } else {
    next.lastEvent = `EXECUTE: ${dec.mnemonic} completed.`;
  }

  next.stage = 'FETCH';
  return next;
}

export interface DemoScenario {
  id: string;
  title: string;
  op: AluOp;
  a: number;
  b: number;
  signedMode: boolean;
  carryIn?: number;
  summary: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  { id: 'normal-add', title: 'Normal Addition', op: 'ADD', a: 10, b: 20, signedMode: false, summary: 'Clean 8-bit sum with no carry or overflow.' },
  { id: 'carry-gen', title: 'Carry Generation', op: 'ADD', a: 200, b: 100, signedMode: false, summary: 'Unsigned sum 300 wraps to 44 (0x2C); CF=1 while signed OF=0.' },
  { id: 'signed-ovf', title: 'Signed Overflow', op: 'ADD', a: 120, b: 20, signedMode: true, summary: '(+120) + (+20) flips sign to −116; OF=1 while CF=0.' },
  { id: 'sub-borrow', title: 'Subtraction with Borrow', op: 'SUB', a: 10, b: 25, signedMode: false, summary: '10 < 25 forces unsigned borrow (BF=1) and negative result (−15 / 0xF1).' },
  { id: 'zero-res', title: 'Zero Result', op: 'SUB', a: 42, b: 42, signedMode: false, summary: 'Equal operands produce 0x00 and assert Zero Flag (ZF=1).' },
  { id: 'neg-signed', title: 'Negative Signed Result', op: 'SUB', a: 15, b: 40, signedMode: true, summary: '15 − 40 = −25 (0xE7 in two’s complement), asserting NF=1.' },
  { id: 'logic-xor', title: 'Bitwise XOR Masking', op: 'XOR', a: 0xaa, b: 0x0f, signedMode: false, summary: 'Flips the lower nibble while preserving the upper nibble.' },
  { id: 'shift-lsl', title: 'Logical Shift Left', op: 'LSL', a: 0x91, b: 0, signedMode: false, summary: 'Shifts MSB (1) into CF and shifts a 0 into LSB.' },
  { id: 'mul-16bit', title: '16-Bit Multiplication', op: 'MUL', a: 20, b: 15, signedMode: false, summary: 'Full product is 300 (0x012C); low 8-bit byte holds 44 (0x2C) with CF=1.' },
  { id: 'div-rem', title: 'Division with Remainder', op: 'DIV', a: 47, b: 5, signedMode: false, summary: '47 ÷ 5 yields Quotient = 9 and Remainder = 2.' },
  { id: 'cmp-signed', title: 'Signed Comparison', op: 'CMP_LT', a: 246, b: 5, signedMode: true, summary: '0xF6 is −10 signed (< 5 = TRUE), but 246 unsigned (< 5 = FALSE).' },
];

export const ARCHITECTURE_BLOCKS = [
  {
    id: 'regA',
    name: 'Input A Register',
    role: 'Stores the primary 8-bit operand feeding the left ALU input bus.',
    detail: 'In hardware, this is an 8-bit bank of D flip-flops triggered by the clock when the write-enable signal (WR_A) is asserted.',
  },
  {
    id: 'regB',
    name: 'Input B Register',
    role: 'Stores the secondary 8-bit operand for two-input operations.',
    detail: 'Outputs to the operand multiplexer, allowing instructions to choose either Register B or an immediate byte from the instruction word.',
  },
  {
    id: 'control',
    name: 'Control Unit / Decoder',
    role: 'Decodes the 16-bit opcode into simulated control signals.',
    detail: 'Generates ALU_OP, SRC_MUX, MEM_RD, IR_LD, PC_INC, RES_WR, and FLAG_WR so the datapath coordinates each Fetch–Decode–Execute step.',
  },
  {
    id: 'mux',
    name: 'Multiplexer (MUX)',
    role: 'Selects which data source enters the ALU and which functional unit drives the output.',
    detail: 'Acts like a digital selector switch controlled by SRC_MUX (Reg B vs Immediate) and ALU_OP (Arithmetic vs Logic vs Shift).',
  },
  {
    id: 'fullAdder',
    name: 'Full Adder',
    role: 'Adds three single bits: Aᵢ, Bᵢ, and carry-in Cᵢ.',
    detail: 'Produces Sum = A ⊕ B ⊕ Cᵢ and Carry-out = (A · B) + (Cᵢ · (A ⊕ B)). Chaining 8 full adders forms an 8-bit ripple-carry adder.',
  },
  {
    id: 'halfAdder',
    name: 'Half Adder',
    role: 'Adds two single bits with no carry-in input.',
    detail: 'Produces Sum = A ⊕ B and Carry = A · B. Two half adders plus an OR gate build a single full adder.',
  },
  {
    id: 'gates',
    name: 'Logic Gates',
    role: 'Perform parallel bit-by-bit Boolean operations.',
    detail: 'Eight parallel gate slices evaluate AND, OR, XOR, NOT, NAND, NOR, and XNOR independently with zero carry propagation between bits.',
  },
  {
    id: 'bus',
    name: '8-Bit Data Bus',
    role: 'Shared pathway carrying 8-bit words between registers and the ALU.',
    detail: 'Each wire represents one binary bit (D7 down to D0). Simultaneous routing lets an entire byte move in a single transfer cycle.',
  },
  {
    id: 'result',
    name: 'Result Register & ACC',
    role: 'Latches the 8-bit output produced by the selected ALU unit.',
    detail: 'Separating the output latch from the input registers prevents combinational feedback loops during execution.',
  },
  {
    id: 'flags',
    name: 'Status Flag Register (SR)',
    role: 'Captures metadata bits describing the outcome of the last operation.',
    detail: 'Holds CF (Carry), BF (Borrow), ZF (Zero), NF (Sign), and OF (Signed Overflow). Each operation explicitly marks which flags are meaningful.',
  },
];
