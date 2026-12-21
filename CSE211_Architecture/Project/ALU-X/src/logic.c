#include "logic.h"

LogicResult logic_and(uint8_t a, uint8_t b) {
    LogicResult r;
    r.result = (uint8_t)(a & b);
    flags_calc_logic(&r.flags, r.result);
    return r;
}

LogicResult logic_or(uint8_t a, uint8_t b) {
    LogicResult r;
    r.result = (uint8_t)(a | b);
    flags_calc_logic(&r.flags, r.result);
    return r;
}

LogicResult logic_xor(uint8_t a, uint8_t b) {
    LogicResult r;
    r.result = (uint8_t)(a ^ b);
    flags_calc_logic(&r.flags, r.result);
    return r;
}

LogicResult logic_not(uint8_t a) {
    LogicResult r;
    r.result = (uint8_t)(~a);
    flags_calc_logic(&r.flags, r.result);
    return r;
}

LogicResult logic_nand(uint8_t a, uint8_t b) {
    LogicResult r;
    r.result = (uint8_t)(~(uint8_t)(a & b));
    flags_calc_logic(&r.flags, r.result);
    return r;
}

LogicResult logic_nor(uint8_t a, uint8_t b) {
    LogicResult r;
    r.result = (uint8_t)(~(uint8_t)(a | b));
    flags_calc_logic(&r.flags, r.result);
    return r;
}

LogicResult logic_xnor(uint8_t a, uint8_t b) {
    LogicResult r;
    r.result = (uint8_t)(~(uint8_t)(a ^ b));
    flags_calc_logic(&r.flags, r.result);
    return r;
}
