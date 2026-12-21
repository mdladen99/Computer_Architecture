#ifndef ALUX_REGISTERS_H
#define ALUX_REGISTERS_H

#include <stdint.h>
#include "flags.h"

typedef struct {
    uint8_t reg_a;      /* General-purpose Operand A register */
    uint8_t reg_b;      /* General-purpose Operand B register */
    uint8_t acc;        /* Accumulator register */
    uint8_t result;     /* Last ALU result register */
    uint8_t pc;         /* 8-bit Program Counter (index into memory) */
    uint16_t ir;        /* 16-bit Instruction Register */
    StatusFlags sr;     /* Status / Flag Register */
} RegisterFile;

void registers_init(RegisterFile *rf);
void registers_reset(RegisterFile *rf);
void registers_load_a(RegisterFile *rf, uint8_t value);
void registers_load_b(RegisterFile *rf, uint8_t value);
void registers_load_acc(RegisterFile *rf, uint8_t value);
void registers_commit_result(RegisterFile *rf, uint8_t value, const StatusFlags *flags);
void registers_print(const RegisterFile *rf);

#endif /* ALUX_REGISTERS_H */
