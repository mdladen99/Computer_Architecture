#ifndef ALUX_CONTROL_UNIT_H
#define ALUX_CONTROL_UNIT_H

#include <stdbool.h>
#include <stdint.h>
#include "alu.h"
#include "instruction.h"

typedef struct {
    bool mem_read;      /* Fetch instruction from memory */
    bool pc_inc;        /* Increment program counter */
    bool ir_load;       /* Latch instruction into IR */
    bool alu_enable;    /* Activate ALU execution unit */
    AluOp alu_op;       /* Control bus operation selector */
    bool src_b_imm;     /* Multiplexer: 0=Reg B, 1=Immediate */
    bool reg_write_a;   /* Write to Register A */
    bool reg_write_b;   /* Write to Register B */
    bool res_write;     /* Write ALU output to Result/ACC */
    bool flag_write;    /* Update Status Flag Register */
    bool halt;          /* Stop Fetch-Decode-Execute loop */
} ControlSignals;

ControlSignals control_unit_decode(const DecodedInstruction *dec);
void control_unit_print(const ControlSignals *sig);

#endif /* ALUX_CONTROL_UNIT_H */
