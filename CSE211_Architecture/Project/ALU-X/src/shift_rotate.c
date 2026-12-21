#include "shift_rotate.h"

ShiftResult shift_lsl(uint8_t a) {
    ShiftResult r;
    r.bit_out = (uint8_t)(((unsigned int)a >> 7) & 1u);
    r.result = (uint8_t)(((unsigned int)a << 1) & 0xFFu);
    flags_calc_shift_rotate(&r.flags, a, r.result, r.bit_out, true);
    return r;
}

ShiftResult shift_lsr(uint8_t a) {
    ShiftResult r;
    r.bit_out = (uint8_t)((unsigned int)a & 1u);
    r.result = (uint8_t)((unsigned int)a >> 1);
    flags_calc_shift_rotate(&r.flags, a, r.result, r.bit_out, false);
    return r;
}

ShiftResult shift_asr(uint8_t a) {
    ShiftResult r;
    uint8_t sign = (uint8_t)((unsigned int)a & 0x80u);
    r.bit_out = (uint8_t)((unsigned int)a & 1u);
    r.result = (uint8_t)(((unsigned int)a >> 1) | (unsigned int)sign);
    flags_calc_shift_rotate(&r.flags, a, r.result, r.bit_out, false);
    return r;
}

ShiftResult rotate_rol(uint8_t a) {
    ShiftResult r;
    r.bit_out = (uint8_t)(((unsigned int)a >> 7) & 1u);
    r.result = (uint8_t)((((unsigned int)a << 1) & 0xFFu) | (unsigned int)r.bit_out);
    flags_calc_shift_rotate(&r.flags, a, r.result, r.bit_out, false);
    return r;
}

ShiftResult rotate_ror(uint8_t a) {
    ShiftResult r;
    r.bit_out = (uint8_t)((unsigned int)a & 1u);
    r.result = (uint8_t)(((unsigned int)a >> 1) | ((unsigned int)r.bit_out << 7));
    flags_calc_shift_rotate(&r.flags, a, r.result, r.bit_out, false);
    return r;
}

ShiftResult rotate_rcl(uint8_t a, uint8_t carry_in) {
    ShiftResult r;
    uint8_t cin = (carry_in != 0u) ? 1u : 0u;
    r.bit_out = (uint8_t)(((unsigned int)a >> 7) & 1u);
    r.result = (uint8_t)((((unsigned int)a << 1) & 0xFFu) | (unsigned int)cin);
    flags_calc_shift_rotate(&r.flags, a, r.result, r.bit_out, false);
    return r;
}

ShiftResult rotate_rcr(uint8_t a, uint8_t carry_in) {
    ShiftResult r;
    uint8_t cin = (carry_in != 0u) ? 1u : 0u;
    r.bit_out = (uint8_t)((unsigned int)a & 1u);
    r.result = (uint8_t)(((unsigned int)a >> 1) | ((unsigned int)cin << 7));
    flags_calc_shift_rotate(&r.flags, a, r.result, r.bit_out, false);
    return r;
}
