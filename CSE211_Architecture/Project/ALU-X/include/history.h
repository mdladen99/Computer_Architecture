#ifndef ALUX_HISTORY_H
#define ALUX_HISTORY_H

#include <stdbool.h>
#include <stdint.h>
#include "alu.h"

#define HISTORY_MAX_ENTRIES 64u

typedef struct {
    char op_name[16];
    AluCategory category;
    uint8_t a;
    uint8_t b;
    uint8_t result;
    uint16_t full_product;
    StatusFlags flags;
    bool error;
} HistoryEntry;

typedef struct {
    HistoryEntry entries[HISTORY_MAX_ENTRIES];
    uint32_t count;
    uint32_t total_ops;
    uint32_t arith_ops;
    uint32_t logic_ops;
    uint32_t shift_rotate_ops;
    uint32_t compare_ops;
} OperationHistory;

void history_init(OperationHistory *hist);
void history_clear(OperationHistory *hist);
void history_record(OperationHistory *hist, const AluOutput *out);
void history_print(const OperationHistory *hist);
void history_print_summary(const OperationHistory *hist);

#endif /* ALUX_HISTORY_H */
