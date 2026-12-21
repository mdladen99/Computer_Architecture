#ifndef ALUX_LOGIC_H
#define ALUX_LOGIC_H

#include <stdint.h>
#include "flags.h"

typedef struct {
    uint8_t result;
    StatusFlags flags;
} LogicResult;

LogicResult logic_and(uint8_t a, uint8_t b);
LogicResult logic_or(uint8_t a, uint8_t b);
LogicResult logic_xor(uint8_t a, uint8_t b);
LogicResult logic_not(uint8_t a);
LogicResult logic_nand(uint8_t a, uint8_t b);
LogicResult logic_nor(uint8_t a, uint8_t b);
LogicResult logic_xnor(uint8_t a, uint8_t b);

#endif /* ALUX_LOGIC_H */
