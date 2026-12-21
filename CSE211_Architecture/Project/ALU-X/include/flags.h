#ifndef ALUX_FLAGS_H
#define ALUX_FLAGS_H

#include <stdbool.h>
#include <stdint.h>

/* Bit positions inside the 8-bit Status Flag Register (SR) */
#define FLAG_BIT_CF (1u << 0) /* Carry Flag */
#define FLAG_BIT_BF (1u << 1) /* Borrow Flag */
#define FLAG_BIT_ZF (1u << 2) /* Zero Flag */
#define FLAG_BIT_NF (1u << 3) /* Negative / Sign Flag */
#define FLAG_BIT_OF (1u << 4) /* Signed Overflow Flag */

typedef struct {
    uint8_t cf;           /* 1 if carry out / shifted out bit = 1 / unsigned mul overflow */
    uint8_t bf;           /* 1 if unsigned borrow occurred (SUB, DEC, CMP) */
    uint8_t zf;           /* 1 if 8-bit result == 0 (or A == B for CMP) */
    uint8_t nf;           /* 1 if MSB (bit 7) of 8-bit result == 1 */
    uint8_t of;           /* 1 if signed two's-complement overflow occurred */
    uint8_t defined_mask; /* Bitmask of FLAG_BIT_* indicating meaningful flags for this op */
    uint8_t raw;          /* Packed 8-bit register value */
} StatusFlags;

void flags_clear(StatusFlags *flags);
void flags_pack(StatusFlags *flags);
void flags_calc_add(StatusFlags *flags, uint8_t a, uint8_t b, uint16_t sum16);
void flags_calc_sub(StatusFlags *flags, uint8_t a, uint8_t b, uint8_t res);
void flags_calc_mul(StatusFlags *flags, uint8_t a, uint8_t b, uint16_t prod16);
void flags_calc_div(StatusFlags *flags, uint8_t quotient);
void flags_calc_logic(StatusFlags *flags, uint8_t res);
void flags_calc_shift_rotate(StatusFlags *flags, uint8_t a, uint8_t res, uint8_t bit_out, bool is_lsl);
void flags_calc_compare(StatusFlags *flags, uint8_t a, uint8_t b);
void flags_print(const StatusFlags *flags);
void flags_explain(const StatusFlags *flags, char *buf, uint32_t buf_size);

#endif /* ALUX_FLAGS_H */
