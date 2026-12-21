#ifndef ALUX_ARITHMETIC_H
#define ALUX_ARITHMETIC_H

#include <stdbool.h>
#include <stdint.h>
#include "flags.h"

typedef struct {
    uint8_t result;          /* Low 8-bit result */
    uint16_t full_product;   /* Full 16-bit result for MUL */
    uint8_t quotient;        /* Quotient for DIV */
    uint8_t remainder;       /* Remainder for DIV */
    uint8_t carries[9];      /* Bit-level carries: carries[0]=Cin, carries[8]=Cout */
    uint8_t borrows[9];      /* Bit-level borrows: borrows[0]=Bin, borrows[8]=Bout */
    bool error;              /* True on division by zero */
    char error_msg[64];
    StatusFlags flags;
} ArithResult;

ArithResult arith_add(uint8_t a, uint8_t b);
ArithResult arith_sub(uint8_t a, uint8_t b);
ArithResult arith_mul(uint8_t a, uint8_t b);
ArithResult arith_div(uint8_t a, uint8_t b);
ArithResult arith_inc(uint8_t a);
ArithResult arith_dec(uint8_t a);

#endif /* ALUX_ARITHMETIC_H */
