#include "history.h"
#include "binary.h"
#include <stdio.h>
#include <string.h>

void history_init(OperationHistory *hist) {
    history_clear(hist);
}

void history_clear(OperationHistory *hist) {
    if (!hist) {
        return;
    }
    memset(hist, 0, sizeof(*hist));
}

void history_record(OperationHistory *hist, const AluOutput *out) {
    if (!hist || !out) {
        return;
    }
    uint32_t idx = hist->count;
    if (idx >= HISTORY_MAX_ENTRIES) {
        /* Shift older entries down safely (fixed ring-style buffer) */
        memmove(&hist->entries[0], &hist->entries[1],
                (HISTORY_MAX_ENTRIES - 1u) * sizeof(HistoryEntry));
        idx = HISTORY_MAX_ENTRIES - 1u;
    } else {
        hist->count++;
    }

    HistoryEntry *e = &hist->entries[idx];
    (void)snprintf(e->op_name, sizeof(e->op_name), "%s", alu_op_name(out->op));
    e->category = alu_op_category(out->op);
    e->a = out->a;
    e->b = out->b;
    e->result = out->result;
    e->full_product = out->full_product;
    e->flags = out->flags;
    e->error = out->error;

    hist->total_ops++;
    if (e->category == ALU_CAT_ARITHMETIC) { hist->arith_ops++; }
    else if (e->category == ALU_CAT_LOGIC) { hist->logic_ops++; }
    else if (e->category == ALU_CAT_SHIFT_ROTATE) { hist->shift_rotate_ops++; }
    else if (e->category == ALU_CAT_COMPARE) { hist->compare_ops++; }
}

void history_print(const OperationHistory *hist) {
    if (!hist || hist->count == 0u) {
        printf("No operations recorded yet.\n");
        return;
    }
    char bin8[9];
    printf("--------------------------------------------------------------------------\n");
    printf("  #  | Op      |   A |   B | Res | Hex  | Binary   | Flags (SR)\n");
    printf("--------------------------------------------------------------------------\n");
    for (uint32_t i = 0u; i < hist->count; i++) {
        const HistoryEntry *e = &hist->entries[i];
        binary_u8_to_str(e->result, bin8);
        if (e->error) {
            printf("  %2u | %-7s | %3u | %3u | ERR |  --  | -------- | DIV/0\n",
                   (unsigned int)(i + 1u), e->op_name, e->a, e->b);
        } else {
            printf("  %2u | %-7s | %3u | %3u | %3u | 0x%02X | %s | 0x%02X\n",
                   (unsigned int)(i + 1u), e->op_name, e->a, e->b, e->result,
                   e->result, bin8, e->flags.raw);
        }
    }
    printf("--------------------------------------------------------------------------\n");
}

void history_print_summary(const OperationHistory *hist) {
    if (!hist) {
        return;
    }
    printf("Session Summary:\n");
    printf("  Total Operations    : %u\n", (unsigned int)hist->total_ops);
    printf("  Arithmetic Ops      : %u\n", (unsigned int)hist->arith_ops);
    printf("  Logical Ops         : %u\n", (unsigned int)hist->logic_ops);
    printf("  Shift / Rotate Ops  : %u\n", (unsigned int)hist->shift_rotate_ops);
    printf("  Comparison Ops      : %u\n", (unsigned int)hist->compare_ops);
}
