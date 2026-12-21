#include "control_unit.h"
#include <stdio.h>
#include <string.h>

ControlSignals control_unit_decode(const DecodedInstruction *dec) {
    ControlSignals sig;
    memset(&sig, 0, sizeof(sig));
    if (!dec) {
        return sig;
    }

    sig.mem_read = true;
    sig.pc_inc = true;
    sig.ir_load = true;
    sig.alu_op = dec->alu_op;
    sig.src_b_imm = dec->uses_imm;

    if (dec->opcode == OPC_HLT) {
        sig.pc_inc = false;
        sig.halt = true;
    } else if (dec->opcode == OPC_LDI_A) {
        sig.reg_write_a = true;
    } else if (dec->opcode == OPC_LDI_B) {
        sig.reg_write_b = true;
    } else if (dec->opcode == OPC_MOV_RES_A) {
        sig.reg_write_a = true;
    } else if (dec->opcode == OPC_MOV_RES_B) {
        sig.reg_write_b = true;
    } else if (dec->opcode >= OPC_ADD && dec->opcode <= OPC_CMP_LTE) {
        sig.alu_enable = true;
        sig.res_write = true;
        sig.flag_write = true;
    }
    return sig;
}

void control_unit_print(const ControlSignals *sig) {
    if (!sig) {
        return;
    }
    printf("  Control Signals:\n");
    printf("    MEM_RD=%d  IR_LD=%d  PC_INC=%d  ALU_EN=%d  ALU_OP=%s\n",
           sig->mem_read ? 1 : 0, sig->ir_load ? 1 : 0, sig->pc_inc ? 1 : 0,
           sig->alu_enable ? 1 : 0, alu_op_name(sig->alu_op));
    printf("    SRC_MUX=%s  WR_A=%d  WR_B=%d  RES_WR=%d  FLAG_WR=%d  HALT=%d\n",
           sig->src_b_imm ? "IMM8" : "REG_B",
           sig->reg_write_a ? 1 : 0, sig->reg_write_b ? 1 : 0,
           sig->res_write ? 1 : 0, sig->flag_write ? 1 : 0, sig->halt ? 1 : 0);
}
