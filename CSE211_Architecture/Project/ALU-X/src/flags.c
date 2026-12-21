#include "flags.h"
#include <stdio.h>

void flags_clear(StatusFlags *flags) {
    if (!flags) {
        return;
    }
    flags->cf = 0u;
    flags->bf = 0u;
    flags->zf = 0u;
    flags->nf = 0u;
    flags->of = 0u;
    flags->defined_mask = 0u;
    flags->raw = 0u;
}

void flags_pack(StatusFlags *flags) {
    if (!flags) {
        return;
    }
    uint8_t val = 0u;
    if (flags->cf) { val = (uint8_t)(val | FLAG_BIT_CF); }
    if (flags->bf) { val = (uint8_t)(val | FLAG_BIT_BF); }
    if (flags->zf) { val = (uint8_t)(val | FLAG_BIT_ZF); }
    if (flags->nf) { val = (uint8_t)(val | FLAG_BIT_NF); }
    if (flags->of) { val = (uint8_t)(val | FLAG_BIT_OF); }
    flags->raw = val;
}

void flags_calc_add(StatusFlags *flags, uint8_t a, uint8_t b, uint16_t sum16) {
    uint8_t res = (uint8_t)((unsigned int)sum16 & 0xFFu);
    flags_clear(flags);
    flags->cf = (sum16 > 0xFFu) ? 1u : 0u;
    flags->zf = (res == 0u) ? 1u : 0u;
    flags->nf = (((unsigned int)res & 0x80u) != 0u) ? 1u : 0u;
    /* Signed overflow occurs when A and B share a sign bit that differs from res */
    flags->of = (((~((unsigned int)a ^ (unsigned int)b)) & ((unsigned int)a ^ (unsigned int)res) & 0x80u) != 0u) ? 1u : 0u;
    flags->defined_mask = (uint8_t)(FLAG_BIT_CF | FLAG_BIT_ZF | FLAG_BIT_NF | FLAG_BIT_OF);
    flags_pack(flags);
}

void flags_calc_sub(StatusFlags *flags, uint8_t a, uint8_t b, uint8_t res) {
    flags_clear(flags);
    /* BF = 1 when unsigned A < B (borrow required) */
    flags->bf = (a < b) ? 1u : 0u;
    /* CF stores two's-complement adder carry-out: A + (~B) + 1 >= 256 (i.e. A >= B) */
    flags->cf = (a >= b) ? 1u : 0u;
    flags->zf = (res == 0u) ? 1u : 0u;
    flags->nf = (((unsigned int)res & 0x80u) != 0u) ? 1u : 0u;
    /* Signed overflow occurs when A and B have opposite signs and res sign != A sign */
    flags->of = ((((unsigned int)a ^ (unsigned int)b) & ((unsigned int)a ^ (unsigned int)res) & 0x80u) != 0u) ? 1u : 0u;
    flags->defined_mask = (uint8_t)(FLAG_BIT_CF | FLAG_BIT_BF | FLAG_BIT_ZF | FLAG_BIT_NF | FLAG_BIT_OF);
    flags_pack(flags);
}

void flags_calc_mul(StatusFlags *flags, uint8_t a, uint8_t b, uint16_t prod16) {
    uint8_t res = (uint8_t)((unsigned int)prod16 & 0xFFu);
    int16_t sa = (int16_t)(int8_t)a;
    int16_t sb = (int16_t)(int8_t)b;
    int16_t sprod = (int16_t)(sa * sb);

    flags_clear(flags);
    /* CF = 1 if unsigned 16-bit product exceeds 8-bit capacity (0..255) */
    flags->cf = (prod16 > 0xFFu) ? 1u : 0u;
    flags->zf = (res == 0u) ? 1u : 0u;
    flags->nf = (((unsigned int)res & 0x80u) != 0u) ? 1u : 0u;
    /* OF = 1 if signed product falls outside two's-complement 8-bit range (-128..127) */
    flags->of = (sprod < -128 || sprod > 127) ? 1u : 0u;
    flags->defined_mask = (uint8_t)(FLAG_BIT_CF | FLAG_BIT_ZF | FLAG_BIT_NF | FLAG_BIT_OF);
    flags_pack(flags);
}

void flags_calc_div(StatusFlags *flags, uint8_t quotient) {
    flags_clear(flags);
    flags->zf = (quotient == 0u) ? 1u : 0u;
    flags->nf = (((unsigned int)quotient & 0x80u) != 0u) ? 1u : 0u;
    /* CF, BF, OF are undefined for unsigned integer division */
    flags->defined_mask = (uint8_t)(FLAG_BIT_ZF | FLAG_BIT_NF);
    flags_pack(flags);
}

void flags_calc_logic(StatusFlags *flags, uint8_t res) {
    flags_clear(flags);
    flags->zf = (res == 0u) ? 1u : 0u;
    flags->nf = (((unsigned int)res & 0x80u) != 0u) ? 1u : 0u;
    /* CF, BF, OF do not apply to pure bitwise logic operations */
    flags->defined_mask = (uint8_t)(FLAG_BIT_ZF | FLAG_BIT_NF);
    flags_pack(flags);
}

void flags_calc_shift_rotate(StatusFlags *flags, uint8_t a, uint8_t res, uint8_t bit_out, bool is_lsl) {
    flags_clear(flags);
    flags->cf = (bit_out != 0u) ? 1u : 0u;
    flags->zf = (res == 0u) ? 1u : 0u;
    flags->nf = (((unsigned int)res & 0x80u) != 0u) ? 1u : 0u;
    flags->defined_mask = (uint8_t)(FLAG_BIT_CF | FLAG_BIT_ZF | FLAG_BIT_NF);
    if (is_lsl) {
        flags->of = ((((unsigned int)a ^ (unsigned int)res) & 0x80u) != 0u) ? 1u : 0u;
        flags->defined_mask = (uint8_t)(flags->defined_mask | FLAG_BIT_OF);
    }
    flags_pack(flags);
}

void flags_calc_compare(StatusFlags *flags, uint8_t a, uint8_t b) {
    uint8_t diff = (uint8_t)(a - b);
    flags_calc_sub(flags, a, b, diff);
}

void flags_print(const StatusFlags *flags) {
    if (!flags) {
        return;
    }
    printf("SR = 0x%02X  | ", (unsigned int)flags->raw);
    printf("CF:%s ", (flags->defined_mask & FLAG_BIT_CF) ? (flags->cf ? "1" : "0") : "-");
    printf("BF:%s ", (flags->defined_mask & FLAG_BIT_BF) ? (flags->bf ? "1" : "0") : "-");
    printf("ZF:%s ", (flags->defined_mask & FLAG_BIT_ZF) ? (flags->zf ? "1" : "0") : "-");
    printf("NF:%s ", (flags->defined_mask & FLAG_BIT_NF) ? (flags->nf ? "1" : "0") : "-");
    printf("OF:%s\n", (flags->defined_mask & FLAG_BIT_OF) ? (flags->of ? "1" : "0") : "-");
}

void flags_explain(const StatusFlags *flags, char *buf, uint32_t buf_size) {
    if (!flags || !buf || buf_size == 0u) {
        return;
    }
    (void)snprintf(
        buf,
        (size_t)buf_size,
        "CF=%s(%s), BF=%s(%s), ZF=%s(%s), NF=%s(%s), OF=%s(%s)",
        (flags->defined_mask & FLAG_BIT_CF) ? (flags->cf ? "1" : "0") : "N/A",
        (flags->defined_mask & FLAG_BIT_CF) ? (flags->cf ? "carry/bit-out" : "no carry") : "unused",
        (flags->defined_mask & FLAG_BIT_BF) ? (flags->bf ? "1" : "0") : "N/A",
        (flags->defined_mask & FLAG_BIT_BF) ? (flags->bf ? "borrow" : "no borrow") : "unused",
        (flags->defined_mask & FLAG_BIT_ZF) ? (flags->zf ? "1" : "0") : "N/A",
        (flags->defined_mask & FLAG_BIT_ZF) ? (flags->zf ? "zero" : "non-zero") : "unused",
        (flags->defined_mask & FLAG_BIT_NF) ? (flags->nf ? "1" : "0") : "N/A",
        (flags->defined_mask & FLAG_BIT_NF) ? (flags->nf ? "negative MSB" : "positive MSB") : "unused",
        (flags->defined_mask & FLAG_BIT_OF) ? (flags->of ? "1" : "0") : "N/A",
        (flags->defined_mask & FLAG_BIT_OF) ? (flags->of ? "signed overflow" : "signed valid") : "unused"
    );
}
