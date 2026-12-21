#ifndef ALUX_ALU_H
#define ALUX_ALU_H

#include <stdbool.h>
#include <stdint.h>
#include "flags.h"

typedef enum {
    ALU_OP_NOP = 0,
    ALU_OP_ADD,
    ALU_OP_SUB,
    ALU_OP_MUL,
    ALU_OP_DIV,
    ALU_OP_INC,
    ALU_OP_DEC,
    ALU_OP_AND,
    ALU_OP_OR,
    ALU_OP_XOR,
    ALU_OP_NOT,
    ALU_OP_NAND,
    ALU_OP_NOR,
    ALU_OP_XNOR,
    ALU_OP_LSL,
    ALU_OP_LSR,
    ALU_OP_ASR,
    ALU_OP_ROL,
    ALU_OP_ROR,
    ALU_OP_RCL,
    ALU_OP_RCR,
    ALU_OP_CMP_EQ,
    ALU_OP_CMP_NEQ,
    ALU_OP_CMP_GT,
    ALU_OP_CMP_LT,
    ALU_OP_CMP_GTE,
    ALU_OP_CMP_LTE,
    ALU_OP_COUNT
} AluOp;

typedef enum {
    ALU_CAT_NONE = 0,
    ALU_CAT_ARITHMETIC,
    ALU_CAT_LOGIC,
    ALU_CAT_SHIFT_ROTATE,
    ALU_CAT_COMPARE
} AluCategory;

typedef struct {
    AluOp op;
    uint8_t a;
    uint8_t b;
    uint8_t carry_in;
    bool signed_mode;
    uint8_t result;
    uint16_t full_product;
    uint8_t quotient;
    uint8_t remainder;
    uint8_t carries[9];
    uint8_t borrows[9];
    uint8_t bit_out;
    bool compare_true;
    bool error;
    char error_msg[64];
    StatusFlags flags;
} AluOutput;

AluOutput alu_execute(AluOp op, uint8_t a, uint8_t b, uint8_t carry_in, bool signed_mode);
const char *alu_op_name(AluOp op);
const char *alu_op_symbol(AluOp op);
AluCategory alu_op_category(AluOp op);
const char *alu_op_description(AluOp op);
bool alu_op_is_unary(AluOp op);

#endif /* ALUX_ALU_H */
