#include "binary.h"
#include <ctype.h>
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void binary_u8_to_str(uint8_t value, char out[9]) {
    if (!out) {
        return;
    }
    for (int i = 0; i < 8; i++) {
        uint8_t mask = (uint8_t)(1u << (7 - i));
        out[i] = ((value & mask) != 0u) ? '1' : '0';
    }
    out[8] = '\0';
}

void binary_u16_to_str(uint16_t value, char out[17]) {
    if (!out) {
        return;
    }
    for (int i = 0; i < 16; i++) {
        uint16_t mask = (uint16_t)(1u << (15 - i));
        out[i] = ((value & mask) != 0u) ? '1' : '0';
    }
    out[16] = '\0';
}

int8_t binary_to_signed8(uint8_t value) {
    return (int8_t)value;
}

int binary_parse_u8(const char *text, uint8_t *out_value) {
    if (!text || !out_value) {
        return 0;
    }
    while (isspace((unsigned char)*text)) {
        text++;
    }
    if (*text == '\0') {
        return 0;
    }

    char *end = NULL;
    long val = 0;
    errno = 0;

    if (text[0] == '0' && (text[1] == 'b' || text[1] == 'B')) {
        const char *p = text + 2;
        if (*p == '\0') {
            return 0;
        }
        val = strtol(p, &end, 2);
    } else if (text[0] == '0' && (text[1] == 'x' || text[1] == 'X')) {
        const char *p = text + 2;
        if (*p == '\0') {
            return 0;
        }
        val = strtol(p, &end, 16);
    } else {
        val = strtol(text, &end, 10);
    }

    if (errno != 0 || end == text) {
        return 0;
    }
    while (isspace((unsigned char)*end)) {
        end++;
    }
    if (*end != '\0') {
        return 0;
    }
    if (val >= 0 && val <= 255) {
        *out_value = (uint8_t)val;
        return 1;
    }
    if (val >= -128 && val < 0) {
        *out_value = (uint8_t)((int8_t)val);
        return 1;
    }
    return 0;
}

void binary_print_value(const char *label, uint8_t value) {
    char bin[9];
    binary_u8_to_str(value, bin);
    printf("%-10s Dec: %3u | Signed: %4d | Bin: %s | Hex: 0x%02X\n",
           label ? label : "Value",
           (unsigned int)value,
           (int)binary_to_signed8(value),
           bin,
           (unsigned int)value);
}

void binary_print_add_trace(uint8_t a, uint8_t b, uint8_t res, const uint8_t carries[9]) {
    char bin_a[9], bin_b[9], bin_r[9];
    binary_u8_to_str(a, bin_a);
    binary_u8_to_str(b, bin_b);
    binary_u8_to_str(res, bin_r);

    printf("  Carry-in  : ");
    for (int i = 7; i >= 0; i--) {
        printf("%u", (unsigned int)carries[i]);
    }
    printf("  (Final Cout = %u)\n", (unsigned int)carries[8]);
    printf("  Operand A : %s  (%3u / 0x%02X)\n", bin_a, (unsigned int)a, (unsigned int)a);
    printf("+ Operand B : %s  (%3u / 0x%02X)\n", bin_b, (unsigned int)b, (unsigned int)b);
    printf("  ----------: --------\n");
    printf("  Result    : %s  (%3u / 0x%02X, signed %d)\n",
           bin_r, (unsigned int)res, (unsigned int)res, (int)binary_to_signed8(res));
}

void binary_print_sub_trace(uint8_t a, uint8_t b, uint8_t res, const uint8_t borrows[9]) {
    char bin_a[9], bin_b[9], bin_r[9];
    binary_u8_to_str(a, bin_a);
    binary_u8_to_str(b, bin_b);
    binary_u8_to_str(res, bin_r);

    printf("  Borrow-in : ");
    for (int i = 7; i >= 0; i--) {
        printf("%u", (unsigned int)borrows[i]);
    }
    printf("  (Final Borrow Out = %u)\n", (unsigned int)borrows[8]);
    printf("  Operand A : %s  (%3u / 0x%02X)\n", bin_a, (unsigned int)a, (unsigned int)a);
    printf("- Operand B : %s  (%3u / 0x%02X)\n", bin_b, (unsigned int)b, (unsigned int)b);
    printf("  ----------: --------\n");
    printf("  Result    : %s  (%3u / 0x%02X, signed %d)\n",
           bin_r, (unsigned int)res, (unsigned int)res, (int)binary_to_signed8(res));
}

void binary_print_logic_trace(const char *op_symbol, uint8_t a, uint8_t b, uint8_t res, int unary) {
    char bin_a[9], bin_b[9], bin_r[9];
    binary_u8_to_str(a, bin_a);
    binary_u8_to_str(b, bin_b);
    binary_u8_to_str(res, bin_r);

    if (unary) {
        printf("  %s %s  (%3u / 0x%02X)\n", op_symbol ? op_symbol : "~", bin_a, (unsigned int)a, (unsigned int)a);
        printf("    --------\n");
        printf("    %s  (%3u / 0x%02X)\n", bin_r, (unsigned int)res, (unsigned int)res);
    } else {
        printf("    %s  (%3u / 0x%02X)\n", bin_a, (unsigned int)a, (unsigned int)a);
        printf("  %s %s  (%3u / 0x%02X)\n", op_symbol ? op_symbol : "?", bin_b, (unsigned int)b, (unsigned int)b);
        printf("    --------\n");
        printf("    %s  (%3u / 0x%02X)\n", bin_r, (unsigned int)res, (unsigned int)res);
    }
}
