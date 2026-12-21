#ifndef ALUX_INSTRUCTION_H
#define ALUX_INSTRUCTION_H

#include <stdbool.h>
#include <stdint.h>
#include "alu.h"

/*
 * Custom Educational 16-Bit Instruction Word Format (NOT an industry ISA):
 *   Bits [15:11] (5 bits) : Opcode (0x00 .. 0x1F)
 *   Bits [10: 8] (3 bits) : Addressing / Mode
 *                           0 = REG_REG (A op B, unsigned)
 *                           1 = REG_IMM (A op Imm8, unsigned)
 *                           2 = SIGNED_REG (A op B, signed comparison)
 *                           3 = SIGNED_IMM (A op Imm8, signed comparison)
 *   Bits [ 7: 0] (8 bits) : Immediate byte (0x00 .. 0xFF)
 */

typedef enum {
    OPC_NOP       = 0x00,
    OPC_ADD       = 0x01,
    OPC_SUB       = 0x02,
    OPC_MUL       = 0x03,
    OPC_DIV       = 0x04,
    OPC_INC       = 0x05,
    OPC_DEC       = 0x06,
    OPC_AND       = 0x07,
    OPC_OR        = 0x08,
    OPC_XOR       = 0x09,
    OPC_NOT       = 0x0A,
    OPC_NAND      = 0x0B,
    OPC_NOR       = 0x0C,
    OPC_XNOR      = 0x0D,
    OPC_LSL       = 0x0E,
    OPC_LSR       = 0x0F,
    OPC_ASR       = 0x10,
    OPC_ROL       = 0x11,
    OPC_ROR       = 0x12,
    OPC_RCL       = 0x13,
    OPC_RCR       = 0x14,
    OPC_CMP_EQ    = 0x15,
    OPC_CMP_NEQ   = 0x16,
    OPC_CMP_GT    = 0x17,
    OPC_CMP_LT    = 0x18,
    OPC_CMP_GTE   = 0x19,
    OPC_CMP_LTE   = 0x1A,
    OPC_LDI_A     = 0x1B,
    OPC_LDI_B     = 0x1C,
    OPC_MOV_RES_A = 0x1D,
    OPC_MOV_RES_B = 0x1E,
    OPC_HLT       = 0x1F
} Opcode;

typedef enum {
    MODE_REG_REG    = 0,
    MODE_REG_IMM    = 1,
    MODE_SIGNED_REG = 2,
    MODE_SIGNED_IMM = 3
} AddrMode;

typedef struct {
    uint16_t raw;
    Opcode opcode;
    AddrMode mode;
    uint8_t imm;
    AluOp alu_op;
    bool uses_imm;
    bool signed_mode;
    bool valid;
    char mnemonic[16];
    char disassembly[48];
} DecodedInstruction;

uint16_t instruction_encode(Opcode opcode, AddrMode mode, uint8_t imm);
DecodedInstruction instruction_decode(uint16_t raw);
const char *instruction_opcode_name(Opcode opcode);
Opcode instruction_from_alu_op(AluOp op);
void instruction_print(const DecodedInstruction *dec);

#endif /* ALUX_INSTRUCTION_H */
