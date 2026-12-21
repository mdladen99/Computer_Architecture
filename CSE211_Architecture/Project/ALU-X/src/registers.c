#include "registers.h"
#include "binary.h"
#include <stdio.h>
#include <string.h>

void registers_init(RegisterFile *rf) {
    registers_reset(rf);
}

void registers_reset(RegisterFile *rf) {
    if (!rf) {
        return;
    }
    memset(rf, 0, sizeof(*rf));
    flags_clear(&rf->sr);
}

void registers_load_a(RegisterFile *rf, uint8_t value) {
    if (!rf) { return; }
    rf->reg_a = value;
}

void registers_load_b(RegisterFile *rf, uint8_t value) {
    if (!rf) { return; }
    rf->reg_b = value;
}

void registers_load_acc(RegisterFile *rf, uint8_t value) {
    if (!rf) { return; }
    rf->acc = value;
}

void registers_commit_result(RegisterFile *rf, uint8_t value, const StatusFlags *flags) {
    if (!rf) { return; }
    rf->result = value;
    rf->acc = value;
    if (flags) {
        rf->sr = *flags;
    }
}

void registers_print(const RegisterFile *rf) {
    if (!rf) {
        return;
    }
    char bin8[9], bin16[17];
    printf("------------------------------------------------------------------\n");
    printf("  Register  | Dec | Signed | Hex    | Binary\n");
    printf("------------------------------------------------------------------\n");
    binary_u8_to_str(rf->reg_a, bin8);
    printf("  REG A     | %3u | %6d | 0x%02X   | %s\n", rf->reg_a, (int)(int8_t)rf->reg_a, rf->reg_a, bin8);
    binary_u8_to_str(rf->reg_b, bin8);
    printf("  REG B     | %3u | %6d | 0x%02X   | %s\n", rf->reg_b, (int)(int8_t)rf->reg_b, rf->reg_b, bin8);
    binary_u8_to_str(rf->acc, bin8);
    printf("  ACC       | %3u | %6d | 0x%02X   | %s\n", rf->acc, (int)(int8_t)rf->acc, rf->acc, bin8);
    binary_u8_to_str(rf->result, bin8);
    printf("  RES       | %3u | %6d | 0x%02X   | %s\n", rf->result, (int)(int8_t)rf->result, rf->result, bin8);
    binary_u8_to_str(rf->pc, bin8);
    printf("  PC        | %3u | %6u | 0x%02X   | %s\n", rf->pc, (unsigned int)rf->pc, rf->pc, bin8);
    binary_u16_to_str(rf->ir, bin16);
    printf("  IR (16b)  |  -- |     -- | 0x%04X | %s\n", (unsigned int)rf->ir, bin16);
    binary_u8_to_str(rf->sr.raw, bin8);
    printf("  SR (Flag) | %3u |     -- | 0x%02X   | %s\n", rf->sr.raw, rf->sr.raw, bin8);
    printf("------------------------------------------------------------------\n");
    flags_print(&rf->sr);
}
