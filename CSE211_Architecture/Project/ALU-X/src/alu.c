#include "alu.h"
#include "arithmetic.h"
#include "logic.h"
#include "shift_rotate.h"
#include <string.h>

static void copy_arith(AluOutput *out, const ArithResult *ar) {
    out->result = ar->result;
    out->full_product = ar->full_product;
    out->quotient = ar->quotient;
    out->remainder = ar->remainder;
    memcpy(out->carries, ar->carries, sizeof(out->carries));
    memcpy(out->borrows, ar->borrows, sizeof(out->borrows));
    out->error = ar->error;
    memcpy(out->error_msg, ar->error_msg, sizeof(out->error_msg));
    out->flags = ar->flags;
}

AluOutput alu_execute(AluOp op, uint8_t a, uint8_t b, uint8_t carry_in, bool signed_mode) {
    AluOutput out;
    memset(&out, 0, sizeof(out));
    out.op = op;
    out.a = a;
    out.b = b;
    out.carry_in = (carry_in != 0u) ? 1u : 0u;
    out.signed_mode = signed_mode;
    flags_clear(&out.flags);

    switch (op) {
        case ALU_OP_ADD: {
            ArithResult ar = arith_add(a, b);
            copy_arith(&out, &ar);
            break;
        }
        case ALU_OP_SUB: {
            ArithResult ar = arith_sub(a, b);
            copy_arith(&out, &ar);
            break;
        }
        case ALU_OP_MUL: {
            ArithResult ar = arith_mul(a, b);
            copy_arith(&out, &ar);
            break;
        }
        case ALU_OP_DIV: {
            ArithResult ar = arith_div(a, b);
            copy_arith(&out, &ar);
            break;
        }
        case ALU_OP_INC: {
            ArithResult ar = arith_inc(a);
            copy_arith(&out, &ar);
            break;
        }
        case ALU_OP_DEC: {
            ArithResult ar = arith_dec(a);
            copy_arith(&out, &ar);
            break;
        }
        case ALU_OP_AND: {
            LogicResult lr = logic_and(a, b);
            out.result = lr.result;
            out.flags = lr.flags;
            break;
        }
        case ALU_OP_OR: {
            LogicResult lr = logic_or(a, b);
            out.result = lr.result;
            out.flags = lr.flags;
            break;
        }
        case ALU_OP_XOR: {
            LogicResult lr = logic_xor(a, b);
            out.result = lr.result;
            out.flags = lr.flags;
            break;
        }
        case ALU_OP_NOT: {
            LogicResult lr = logic_not(a);
            out.result = lr.result;
            out.flags = lr.flags;
            break;
        }
        case ALU_OP_NAND: {
            LogicResult lr = logic_nand(a, b);
            out.result = lr.result;
            out.flags = lr.flags;
            break;
        }
        case ALU_OP_NOR: {
            LogicResult lr = logic_nor(a, b);
            out.result = lr.result;
            out.flags = lr.flags;
            break;
        }
        case ALU_OP_XNOR: {
            LogicResult lr = logic_xnor(a, b);
            out.result = lr.result;
            out.flags = lr.flags;
            break;
        }
        case ALU_OP_LSL: {
            ShiftResult sr = shift_lsl(a);
            out.result = sr.result;
            out.bit_out = sr.bit_out;
            out.flags = sr.flags;
            break;
        }
        case ALU_OP_LSR: {
            ShiftResult sr = shift_lsr(a);
            out.result = sr.result;
            out.bit_out = sr.bit_out;
            out.flags = sr.flags;
            break;
        }
        case ALU_OP_ASR: {
            ShiftResult sr = shift_asr(a);
            out.result = sr.result;
            out.bit_out = sr.bit_out;
            out.flags = sr.flags;
            break;
        }
        case ALU_OP_ROL: {
            ShiftResult sr = rotate_rol(a);
            out.result = sr.result;
            out.bit_out = sr.bit_out;
            out.flags = sr.flags;
            break;
        }
        case ALU_OP_ROR: {
            ShiftResult sr = rotate_ror(a);
            out.result = sr.result;
            out.bit_out = sr.bit_out;
            out.flags = sr.flags;
            break;
        }
        case ALU_OP_RCL: {
            ShiftResult sr = rotate_rcl(a, out.carry_in);
            out.result = sr.result;
            out.bit_out = sr.bit_out;
            out.flags = sr.flags;
            break;
        }
        case ALU_OP_RCR: {
            ShiftResult sr = rotate_rcr(a, out.carry_in);
            out.result = sr.result;
            out.bit_out = sr.bit_out;
            out.flags = sr.flags;
            break;
        }
        case ALU_OP_CMP_EQ:
        case ALU_OP_CMP_NEQ:
        case ALU_OP_CMP_GT:
        case ALU_OP_CMP_LT:
        case ALU_OP_CMP_GTE:
        case ALU_OP_CMP_LTE: {
            int sa = signed_mode ? (int)(int8_t)a : (int)a;
            int sb = signed_mode ? (int)(int8_t)b : (int)b;
            bool cmp = false;
            if (op == ALU_OP_CMP_EQ) { cmp = (sa == sb); }
            else if (op == ALU_OP_CMP_NEQ) { cmp = (sa != sb); }
            else if (op == ALU_OP_CMP_GT) { cmp = (sa > sb); }
            else if (op == ALU_OP_CMP_LT) { cmp = (sa < sb); }
            else if (op == ALU_OP_CMP_GTE) { cmp = (sa >= sb); }
            else if (op == ALU_OP_CMP_LTE) { cmp = (sa <= sb); }
            out.compare_true = cmp;
            out.result = cmp ? 1u : 0u;
            flags_calc_compare(&out.flags, a, b);
            break;
        }
        case ALU_OP_NOP:
        default:
            out.result = a;
            break;
    }

    return out;
}

const char *alu_op_name(AluOp op) {
    static const char *const names[ALU_OP_COUNT] = {
        "NOP", "ADD", "SUB", "MUL", "DIV", "INC", "DEC",
        "AND", "OR", "XOR", "NOT", "NAND", "NOR", "XNOR",
        "LSL", "LSR", "ASR", "ROL", "ROR", "RCL", "RCR",
        "CMP_EQ", "CMP_NEQ", "CMP_GT", "CMP_LT", "CMP_GTE", "CMP_LTE"
    };
    if (op >= 0 && op < ALU_OP_COUNT) {
        return names[op];
    }
    return "INVALID";
}

const char *alu_op_symbol(AluOp op) {
    static const char *const symbols[ALU_OP_COUNT] = {
        "NOP", "+", "-", "*", "/", "++", "--",
        "&", "|", "^", "~", "~&", "~|", "~^",
        "<<", ">>", ">>>", "ROL", "ROR", "RCL", "RCR",
        "==", "!=", ">", "<", ">=", "<="
    };
    if (op >= 0 && op < ALU_OP_COUNT) {
        return symbols[op];
    }
    return "?";
}

AluCategory alu_op_category(AluOp op) {
    if (op >= ALU_OP_ADD && op <= ALU_OP_DEC) { return ALU_CAT_ARITHMETIC; }
    if (op >= ALU_OP_AND && op <= ALU_OP_XNOR) { return ALU_CAT_LOGIC; }
    if (op >= ALU_OP_LSL && op <= ALU_OP_RCR) { return ALU_CAT_SHIFT_ROTATE; }
    if (op >= ALU_OP_CMP_EQ && op <= ALU_OP_CMP_LTE) { return ALU_CAT_COMPARE; }
    return ALU_CAT_NONE;
}

const char *alu_op_description(AluOp op) {
    switch (op) {
        case ALU_OP_ADD: return "Adds A and B using an 8-bit ripple-carry adder chain.";
        case ALU_OP_SUB: return "Subtracts B from A with borrow tracking (equivalent to A + ~B + 1).";
        case ALU_OP_MUL: return "Multiplies A and B, distinguishing the 8-bit low byte from the 16-bit product.";
        case ALU_OP_DIV: return "Unsigned integer division producing quotient and remainder with divide-by-zero protection.";
        case ALU_OP_INC: return "Increments operand A by 1.";
        case ALU_OP_DEC: return "Decrements operand A by 1.";
        case ALU_OP_AND: return "Outputs 1 only where both corresponding bits in A and B are 1.";
        case ALU_OP_OR: return "Outputs 1 where at least one corresponding bit in A or B is 1.";
        case ALU_OP_XOR: return "Outputs 1 where corresponding bits in A and B differ.";
        case ALU_OP_NOT: return "Inverts every bit of operand A (one's complement).";
        case ALU_OP_NAND: return "Inverted AND: outputs 0 only where both bits are 1.";
        case ALU_OP_NOR: return "Inverted OR: outputs 1 only where both bits are 0.";
        case ALU_OP_XNOR: return "Inverted XOR: outputs 1 where corresponding bits are equal.";
        case ALU_OP_LSL: return "Shifts bits left by 1, inserts 0 into LSB, and moves MSB into CF.";
        case ALU_OP_LSR: return "Shifts bits right by 1, inserts 0 into MSB, and moves LSB into CF.";
        case ALU_OP_ASR: return "Shifts bits right by 1 while preserving the sign bit (MSB).";
        case ALU_OP_ROL: return "Rotates bits left by 1; MSB wraps to LSB and copies to CF.";
        case ALU_OP_ROR: return "Rotates bits right by 1; LSB wraps to MSB and copies to CF.";
        case ALU_OP_RCL: return "Rotates 9 bits (A + CF) left by 1: CF enters LSB, MSB enters CF.";
        case ALU_OP_RCR: return "Rotates 9 bits (A + CF) right by 1: CF enters MSB, LSB enters CF.";
        case ALU_OP_CMP_EQ: return "Evaluates A == B and updates subtraction-based status flags.";
        case ALU_OP_CMP_NEQ: return "Evaluates A != B and updates subtraction-based status flags.";
        case ALU_OP_CMP_GT: return "Evaluates A > B in unsigned or signed two's-complement mode.";
        case ALU_OP_CMP_LT: return "Evaluates A < B in unsigned or signed two's-complement mode.";
        case ALU_OP_CMP_GTE: return "Evaluates A >= B in unsigned or signed two's-complement mode.";
        case ALU_OP_CMP_LTE: return "Evaluates A <= B in unsigned or signed two's-complement mode.";
        default: return "No operation; passes input through unchanged.";
    }
}

bool alu_op_is_unary(AluOp op) {
    return (op == ALU_OP_INC || op == ALU_OP_DEC || op == ALU_OP_NOT ||
            (op >= ALU_OP_LSL && op <= ALU_OP_RCR));
}
