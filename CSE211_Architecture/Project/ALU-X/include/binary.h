#ifndef ALUX_BINARY_H
#define ALUX_BINARY_H

#include <stdint.h>

/* Converts an 8-bit unsigned value to a null-terminated binary string (size >= 9) */
void binary_u8_to_str(uint8_t value, char out[9]);

/* Converts a 16-bit unsigned value to a null-terminated binary string (size >= 17) */
void binary_u16_to_str(uint16_t value, char out[17]);

/* Converts an 8-bit value to signed two's-complement interpretation (-128..127) */
int8_t binary_to_signed8(uint8_t value);

/* Parses binary (0b...), hex (0x...), or decimal string into 0..255 */
int binary_parse_u8(const char *text, uint8_t *out_value);

/* Displays value in Decimal, Signed, 8-bit Binary, and Hexadecimal */
void binary_print_value(const char *label, uint8_t value);

/* Displays step-by-step bit-level carry chain for addition */
void binary_print_add_trace(uint8_t a, uint8_t b, uint8_t res, const uint8_t carries[9]);

/* Displays step-by-step bit-level borrow chain for subtraction */
void binary_print_sub_trace(uint8_t a, uint8_t b, uint8_t res, const uint8_t borrows[9]);

/* Displays aligned line-by-line bitwise logic operation */
void binary_print_logic_trace(const char *op_symbol, uint8_t a, uint8_t b, uint8_t res, int unary);

#endif /* ALUX_BINARY_H */
