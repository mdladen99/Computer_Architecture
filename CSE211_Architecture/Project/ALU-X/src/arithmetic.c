#include "arithmetic.h"
#include <stdio.h>
#include <string.h>

static void init_arith(ArithResult *r) {
    memset(r, 0, sizeof(*r));
    flags_clear(&r->flags);
}

ArithResult arith_add(uint8_t a, uint8_t b) {
    ArithResult r;
    init_arith(&r);

    uint8_t carry = 0u;
    r.carries[0] = 0u;
    uint8_t res = 0u;

    for (int i = 0; i < 8; i++) {
        uint8_t bit_a = (uint8_t)(((unsigned int)a >> i) & 1u);
        uint8_t bit_b = (uint8_t)(((unsigned int)b >> i) & 1u);
        uint8_t sum = (uint8_t)(bit_a + bit_b + carry);
        if ((unsigned int)sum & 1u) {
            res = (uint8_t)((unsigned int)res | (1u << i));
        }
        carry = (uint8_t)(((unsigned int)sum >> 1) & 1u);
        r.carries[i + 1] = carry;
    }

    uint16_t sum16 = (uint16_t)((uint16_t)a + (uint16_t)b);
    r.result = res;
    r.full_product = sum16;
    flags_calc_add(&r.flags, a, b, sum16);
    return r;
}

ArithResult arith_sub(uint8_t a, uint8_t b) {
    ArithResult r;
    init_arith(&r);

    uint8_t borrow = 0u;
    r.borrows[0] = 0u;
    uint8_t res = 0u;

    for (int i = 0; i < 8; i++) {
        int bit_a = (int)(((unsigned int)a >> i) & 1u);
        int bit_b = (int)(((unsigned int)b >> i) & 1u);
        int diff = bit_a - bit_b - (int)borrow;
        if (diff < 0) {
            diff += 2;
            borrow = 1u;
        } else {
            borrow = 0u;
        }
        if (diff & 1) {
            res = (uint8_t)((unsigned int)res | (1u << i));
        }
        r.borrows[i + 1] = borrow;
    }

    r.result = res;
    flags_calc_sub(&r.flags, a, b, res);
    return r;
}

ArithResult arith_mul(uint8_t a, uint8_t b) {
    ArithResult r;
    init_arith(&r);

    uint16_t prod = (uint16_t)((uint16_t)a * (uint16_t)b);
    r.full_product = prod;
    r.result = (uint8_t)(prod & 0xFFu);
    flags_calc_mul(&r.flags, a, b, prod);
    return r;
}

ArithResult arith_div(uint8_t a, uint8_t b) {
    ArithResult r;
    init_arith(&r);

    if (b == 0u) {
        r.error = true;
        (void)snprintf(r.error_msg, sizeof(r.error_msg), "Division by zero is undefined.");
        return r;
    }

    r.quotient = (uint8_t)(a / b);
    r.remainder = (uint8_t)(a % b);
    r.result = r.quotient;
    flags_calc_div(&r.flags, r.quotient);
    return r;
}

ArithResult arith_inc(uint8_t a) {
    return arith_add(a, 1u);
}

ArithResult arith_dec(uint8_t a) {
    return arith_sub(a, 1u);
}
