#ifndef ALUX_SHIFT_ROTATE_H
#define ALUX_SHIFT_ROTATE_H

#include <stdint.h>
#include "flags.h"

typedef struct {
    uint8_t result;
    uint8_t bit_out;
    StatusFlags flags;
} ShiftResult;

ShiftResult shift_lsl(uint8_t a);
ShiftResult shift_lsr(uint8_t a);
ShiftResult shift_asr(uint8_t a);
ShiftResult rotate_rol(uint8_t a);
ShiftResult rotate_ror(uint8_t a);
ShiftResult rotate_rcl(uint8_t a, uint8_t carry_in);
ShiftResult rotate_rcr(uint8_t a, uint8_t carry_in);

#endif /* ALUX_SHIFT_ROTATE_H */
