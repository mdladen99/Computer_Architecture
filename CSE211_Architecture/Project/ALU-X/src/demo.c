#include "demo.h"
#include "alu.h"
#include "binary.h"
#include <stdio.h>

typedef struct {
    const char *title;
    AluOp op;
    uint8_t a;
    uint8_t b;
    bool signed_mode;
} DemoCase;

void demo_run_all(RegisterFile *rf, OperationHistory *hist) {
    static const DemoCase cases[] = {
        { "Normal Addition",            ALU_OP_ADD,    10u,  20u, false },
        { "Carry Generation",           ALU_OP_ADD,   200u, 100u, false },
        { "Signed Two's-Comp Overflow", ALU_OP_ADD,   120u,  20u, true  },
        { "Subtraction with Borrow",    ALU_OP_SUB,    10u,  25u, false },
        { "Zero Result",                ALU_OP_SUB,    42u,  42u, false },
        { "Negative Signed Result",     ALU_OP_SUB,    15u,  40u, true  },
        { "Bitwise XOR Masking",        ALU_OP_XOR,  0xAAu, 0x0Fu, false },
        { "Logical Shift Left",         ALU_OP_LSL,  0x91u,   0u, false },
        { "16-Bit Multiplication",      ALU_OP_MUL,    20u,  15u, false },
        { "Division w/ Remainder",      ALU_OP_DIV,    47u,   5u, false },
        { "Signed Comparison (-10<5)",  ALU_OP_CMP_LT, 246u,  5u, true  }
    };
    const size_t n = sizeof(cases) / sizeof(cases[0]);

    printf("\n=== ALU-X Automated Demonstration Mode (%u scenarios) ===\n", (unsigned int)n);
    for (size_t i = 0; i < n; i++) {
        const DemoCase *dc = &cases[i];
        AluOutput out = alu_execute(dc->op, dc->a, dc->b, 0u, dc->signed_mode);
        printf("\n[%u] %s: %s (A=%u, B=%u)\n",
               (unsigned int)(i + 1u), dc->title, alu_op_name(dc->op),
               (unsigned int)dc->a, (unsigned int)dc->b);
        if (dc->op == ALU_OP_ADD) {
            binary_print_add_trace(dc->a, dc->b, out.result, out.carries);
        } else if (dc->op == ALU_OP_SUB) {
            binary_print_sub_trace(dc->a, dc->b, out.result, out.borrows);
        } else if (dc->op == ALU_OP_MUL) {
            char b16[17];
            binary_u16_to_str(out.full_product, b16);
            printf("  8-bit Low Result : %u (0x%02X)\n", out.result, out.result);
            printf("  16-bit Product   : %u (0x%04X / %s)\n",
                   (unsigned int)out.full_product, (unsigned int)out.full_product, b16);
        } else if (dc->op == ALU_OP_DIV) {
            printf("  Quotient: %u | Remainder: %u\n", out.quotient, out.remainder);
        } else if (alu_op_category(dc->op) == ALU_CAT_LOGIC) {
            binary_print_logic_trace(alu_op_symbol(dc->op), dc->a, dc->b, out.result, alu_op_is_unary(dc->op) ? 1 : 0);
        } else if (alu_op_category(dc->op) == ALU_CAT_COMPARE) {
            printf("  Result: %s (Boolean %u)\n", out.compare_true ? "TRUE" : "FALSE", out.result);
        } else {
            binary_print_value("Input A", dc->a);
            binary_print_value("Result", out.result);
            printf("  Shifted-Out Bit (CF): %u\n", out.bit_out);
        }
        flags_print(&out.flags);
        if (rf) {
            registers_load_a(rf, dc->a);
            registers_load_b(rf, dc->b);
            registers_commit_result(rf, out.result, &out.flags);
        }
        if (hist) {
            history_record(hist, &out);
        }
    }
}

void demo_show_architecture(void) {
    printf("\n=== ALU-X Conceptual Datapath Architecture ===\n\n");
    printf("  +-------------------+      +-------------------+\n");
    printf("  |  Input A Register |      |  Input B Register |\n");
    printf("  +---------+---------+      +---------+---------+\n");
    printf("            |                          |\n");
    printf("            |         +----------------+  <-- [Control Unit / Opcode Decoder]\n");
    printf("            |         |  MUX (B / Imm) |\n");
    printf("            v         v                |\n");
    printf("  +------------------------------------+----------+\n");
    printf("  |         ALU Operation Selection               |\n");
    printf("  |  [Arithmetic Unit | Logic Unit | Shift Unit]  |\n");
    printf("  +--------------------+--------------------------+\n");
    printf("                       |\n");
    printf("                       v\n");
    printf("             +---------+---------+\n");
    printf("             |  Result Register  |\n");
    printf("             +---------+---------+\n");
    printf("                       |\n");
    printf("                       v\n");
    printf("        +--------------+--------------+\n");
    printf("        | Status Flag Register (SR)   |\n");
    printf("        |  CF   BF   ZF   NF   OF     |\n");
    printf("        +-----------------------------+\n\n");
    printf("Key Digital Building Blocks:\n");
    printf("  - Half Adder   : Adds 2 bits (Sum = A^B, Carry = A&B).\n");
    printf("  - Full Adder   : Adds A + B + Cin; chained 8x for an 8-bit ripple adder.\n");
    printf("  - Logic Gates  : AND, OR, XOR, NOT, NAND, NOR, XNOR operate in parallel per bit.\n");
    printf("  - Multiplexer  : Routes either Register B or Imm8, and selects final ALU output.\n");
    printf("  - Data Bus     : Transfers 8-bit words between registers and the ALU.\n");
    printf("  - Control Unit : Decodes the 16-bit instruction word into active control signals.\n");
}

void demo_run_step_by_step(void) {
    uint8_t a = 0x5Au; /* 90 */
    uint8_t b = 0x2Du; /* 45 */
    AluOutput out = alu_execute(ALU_OP_ADD, a, b, 0u, false);
    printf("\n=== Step-by-Step Bit Addition Walkthrough: 90 + 45 ===\n");
    for (int bit = 0; bit < 8; bit++) {
        uint8_t ba = (uint8_t)(((unsigned int)a >> bit) & 1u);
        uint8_t bb = (uint8_t)(((unsigned int)b >> bit) & 1u);
        uint8_t cin = out.carries[bit];
        uint8_t cout = out.carries[bit + 1];
        uint8_t sum = (uint8_t)(((unsigned int)out.result >> bit) & 1u);
        printf("  Bit %d: A=%u + B=%u + Cin=%u  ->  Sum=%u, Cout=%u\n",
               bit, ba, bb, cin, sum, cout);
    }
    binary_print_add_trace(a, b, out.result, out.carries);
    flags_print(&out.flags);
}
