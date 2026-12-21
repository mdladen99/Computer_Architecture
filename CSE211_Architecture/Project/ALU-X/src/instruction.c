#include "instruction.h"
#include "binary.h"
#include <stdio.h>
#include <string.h>

uint16_t instruction_encode(Opcode opcode, AddrMode mode, uint8_t imm) {
    uint16_t op_bits = (uint16_t)(((uint16_t)opcode & 0x1Fu) << 11);
    uint16_t mode_bits = (uint16_t)(((uint16_t)mode & 0x07u) << 8);
    return (uint16_t)(op_bits | mode_bits | (uint16_t)imm);
}

const char *instruction_opcode_name(Opcode opcode) {
    switch (opcode) {
        case OPC_NOP: return "NOP";
        case OPC_ADD: return "ADD";
        case OPC_SUB: return "SUB";
        case OPC_MUL: return "MUL";
        case OPC_DIV: return "DIV";
        case OPC_INC: return "INC";
        case OPC_DEC: return "DEC";
        case OPC_AND: return "AND";
        case OPC_OR: return "OR";
        case OPC_XOR: return "XOR";
        case OPC_NOT: return "NOT";
        case OPC_NAND: return "NAND";
        case OPC_NOR: return "NOR";
        case OPC_XNOR: return "XNOR";
        case OPC_LSL: return "LSL";
        case OPC_LSR: return "LSR";
        case OPC_ASR: return "ASR";
        case OPC_ROL: return "ROL";
        case OPC_ROR: return "ROR";
        case OPC_RCL: return "RCL";
        case OPC_RCR: return "RCR";
        case OPC_CMP_EQ: return "CMP_EQ";
        case OPC_CMP_NEQ: return "CMP_NEQ";
        case OPC_CMP_GT: return "CMP_GT";
        case OPC_CMP_LT: return "CMP_LT";
        case OPC_CMP_GTE: return "CMP_GTE";
        case OPC_CMP_LTE: return "CMP_LTE";
        case OPC_LDI_A: return "LDI_A";
        case OPC_LDI_B: return "LDI_B";
        case OPC_MOV_RES_A: return "MOV_RES_A";
        case OPC_MOV_RES_B: return "MOV_RES_B";
        case OPC_HLT: return "HLT";
        default: return "UNKNOWN";
    }
}

Opcode instruction_from_alu_op(AluOp op) {
    switch (op) {
        case ALU_OP_ADD: return OPC_ADD;
        case ALU_OP_SUB: return OPC_SUB;
        case ALU_OP_MUL: return OPC_MUL;
        case ALU_OP_DIV: return OPC_DIV;
        case ALU_OP_INC: return OPC_INC;
        case ALU_OP_DEC: return OPC_DEC;
        case ALU_OP_AND: return OPC_AND;
        case ALU_OP_OR: return OPC_OR;
        case ALU_OP_XOR: return OPC_XOR;
        case ALU_OP_NOT: return OPC_NOT;
        case ALU_OP_NAND: return OPC_NAND;
        case ALU_OP_NOR: return OPC_NOR;
        case ALU_OP_XNOR: return OPC_XNOR;
        case ALU_OP_LSL: return OPC_LSL;
        case ALU_OP_LSR: return OPC_LSR;
        case ALU_OP_ASR: return OPC_ASR;
        case ALU_OP_ROL: return OPC_ROL;
        case ALU_OP_ROR: return OPC_ROR;
        case ALU_OP_RCL: return OPC_RCL;
        case ALU_OP_RCR: return OPC_RCR;
        case ALU_OP_CMP_EQ: return OPC_CMP_EQ;
        case ALU_OP_CMP_NEQ: return OPC_CMP_NEQ;
        case ALU_OP_CMP_GT: return OPC_CMP_GT;
        case ALU_OP_CMP_LT: return OPC_CMP_LT;
        case ALU_OP_CMP_GTE: return OPC_CMP_GTE;
        case ALU_OP_CMP_LTE: return OPC_CMP_LTE;
        case ALU_OP_NOP:
        default: return OPC_NOP;
    }
}

static AluOp opcode_to_alu_op(Opcode opcode) {
    if (opcode >= OPC_ADD && opcode <= OPC_CMP_LTE) {
        return (AluOp)(ALU_OP_ADD + (int)(opcode - OPC_ADD));
    }
    return ALU_OP_NOP;
}

DecodedInstruction instruction_decode(uint16_t raw) {
    DecodedInstruction dec;
    memset(&dec, 0, sizeof(dec));
    dec.raw = raw;
    dec.opcode = (Opcode)(((unsigned int)raw >> 11) & 0x1Fu);
    dec.mode = (AddrMode)(((unsigned int)raw >> 8) & 0x07u);
    dec.imm = (uint8_t)((unsigned int)raw & 0xFFu);
    dec.alu_op = opcode_to_alu_op(dec.opcode);
    dec.uses_imm = (dec.mode == MODE_REG_IMM || dec.mode == MODE_SIGNED_IMM ||
                    dec.opcode == OPC_LDI_A || dec.opcode == OPC_LDI_B);
    dec.signed_mode = (dec.mode == MODE_SIGNED_REG || dec.mode == MODE_SIGNED_IMM);
    dec.valid = ((unsigned int)dec.opcode <= (unsigned int)OPC_HLT);

    (void)snprintf(dec.mnemonic, sizeof(dec.mnemonic), "%s", instruction_opcode_name(dec.opcode));

    if (dec.opcode == OPC_NOP || dec.opcode == OPC_HLT ||
        dec.opcode == OPC_MOV_RES_A || dec.opcode == OPC_MOV_RES_B) {
        (void)snprintf(dec.disassembly, sizeof(dec.disassembly), "%s", dec.mnemonic);
    } else if (dec.opcode == OPC_LDI_A) {
        (void)snprintf(dec.disassembly, sizeof(dec.disassembly), "LDI_A #%u (0x%02X)", (unsigned int)dec.imm, (unsigned int)dec.imm);
    } else if (dec.opcode == OPC_LDI_B) {
        (void)snprintf(dec.disassembly, sizeof(dec.disassembly), "LDI_B #%u (0x%02X)", (unsigned int)dec.imm, (unsigned int)dec.imm);
    } else if (alu_op_is_unary(dec.alu_op)) {
        (void)snprintf(dec.disassembly, sizeof(dec.disassembly), "%s A", dec.mnemonic);
    } else if (dec.uses_imm) {
        (void)snprintf(dec.disassembly, sizeof(dec.disassembly), "%s A, #%u%s",
                       dec.mnemonic, (unsigned int)dec.imm, dec.signed_mode ? " (signed)" : "");
    } else {
        (void)snprintf(dec.disassembly, sizeof(dec.disassembly), "%s A, B%s",
                       dec.mnemonic, dec.signed_mode ? " (signed)" : "");
    }
    return dec;
}

void instruction_print(const DecodedInstruction *dec) {
    if (!dec) {
        return;
    }
    char bin16[17];
    binary_u16_to_str(dec->raw, bin16);
    printf("  Instruction : 0x%04X  |  Bin: %.5s %.3s %.8s\n",
           (unsigned int)dec->raw, bin16, bin16 + 5, bin16 + 8);
    printf("  Fields      : Opcode=0x%02X (%s)  Mode=%u  Imm8=%u (0x%02X)\n",
           (unsigned int)dec->opcode, dec->mnemonic, (unsigned int)dec->mode,
           (unsigned int)dec->imm, (unsigned int)dec->imm);
    printf("  Decoded     : %s\n", dec->disassembly);
}
