#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "alu.h"
#include "binary.h"
#include "control_unit.h"
#include "cpu.h"
#include "demo.h"
#include "flags.h"
#include "history.h"
#include "instruction.h"
#include "quiz.h"
#include "registers.h"

static void read_line(const char *prompt, char *buf, size_t size) {
    if (prompt) {
        printf("%s", prompt);
        fflush(stdout);
    }
    if (!fgets(buf, (int)size, stdin)) {
        buf[0] = '\0';
        return;
    }
    size_t len = strlen(buf);
    if (len > 0 && buf[len - 1] == '\n') {
        buf[len - 1] = '\0';
    }
}

static bool prompt_u8(const char *label, uint8_t *out_val) {
    char line[64];
    read_line(label, line, sizeof(line));
    if (!binary_parse_u8(line, out_val)) {
        printf("  [ERROR] Invalid 8-bit value. Use decimal (0..255 or -128..-1), 0xHH, or 0bBBBBBBBB.\n");
        return false;
    }
    return true;
}

static void show_alu_output(const AluOutput *out) {
    printf("\n--- Operation: %s (%s) ---\n", alu_op_name(out->op), alu_op_symbol(out->op));
    printf("%s\n", alu_op_description(out->op));
    if (out->error) {
        printf("[ERROR] %s\n", out->error_msg);
        return;
    }
    if (out->op == ALU_OP_ADD || out->op == ALU_OP_INC) {
        uint8_t eff_b = (out->op == ALU_OP_INC) ? 1u : out->b;
        binary_print_add_trace(out->a, eff_b, out->result, out->carries);
    } else if (out->op == ALU_OP_SUB || out->op == ALU_OP_DEC) {
        uint8_t eff_b = (out->op == ALU_OP_DEC) ? 1u : out->b;
        binary_print_sub_trace(out->a, eff_b, out->result, out->borrows);
    } else if (out->op == ALU_OP_MUL) {
        char b16[17];
        binary_u16_to_str(out->full_product, b16);
        binary_print_value("Input A", out->a);
        binary_print_value("Input B", out->b);
        binary_print_value("8-bit Low", out->result);
        printf("16-bit     Dec: %5u | Hex: 0x%04X | Bin: %s\n",
               (unsigned int)out->full_product, (unsigned int)out->full_product, b16);
    } else if (out->op == ALU_OP_DIV) {
        binary_print_value("Dividend A", out->a);
        binary_print_value("Divisor B", out->b);
        binary_print_value("Quotient", out->quotient);
        binary_print_value("Remainder", out->remainder);
    } else if (alu_op_category(out->op) == ALU_CAT_LOGIC) {
        binary_print_logic_trace(alu_op_symbol(out->op), out->a, out->b, out->result, alu_op_is_unary(out->op) ? 1 : 0);
    } else if (alu_op_category(out->op) == ALU_CAT_COMPARE) {
        binary_print_value("Input A", out->a);
        binary_print_value("Input B", out->b);
        printf("Mode: %s | Comparison %s: %s (result=%u)\n",
               out->signed_mode ? "Signed" : "Unsigned",
               alu_op_symbol(out->op),
               out->compare_true ? "TRUE" : "FALSE",
               (unsigned int)out->result);
    } else {
        binary_print_value("Input A", out->a);
        binary_print_value("Result", out->result);
        printf("Bit shifted/rotated out (CF): %u\n", (unsigned int)out->bit_out);
    }
    flags_print(&out->flags);
    char explain[256];
    flags_explain(&out->flags, explain, (uint32_t)sizeof(explain));
    printf("Flags: %s\n", explain);
}

static void run_alu_interactive(RegisterFile *rf, OperationHistory *hist) {
    printf("\nAvailable Operations:\n");
    for (int op = 1; op < ALU_OP_COUNT; op++) {
        printf("  %2d) %-7s", op, alu_op_name((AluOp)op));
        if (op % 5 == 0) { printf("\n"); }
    }
    printf("\n");

    char line[32];
    read_line("Select operation (1-26): ", line, sizeof(line));
    int op_num = atoi(line);
    if (op_num < 1 || op_num >= ALU_OP_COUNT) {
        printf("  [ERROR] Invalid operation number.\n");
        return;
    }

    AluOp op = (AluOp)op_num;
    uint8_t a = rf->reg_a;
    uint8_t b = rf->reg_b;
    if (!prompt_u8("Operand A (dec, 0xHH, or 0b...): ", &a)) { return; }
    if (!alu_op_is_unary(op)) {
        if (!prompt_u8("Operand B (dec, 0xHH, or 0b...): ", &b)) { return; }
    }

    bool signed_mode = false;
    if (alu_op_category(op) == ALU_CAT_COMPARE) {
        read_line("Signed comparison? (y/n): ", line, sizeof(line));
        signed_mode = (line[0] == 'y' || line[0] == 'Y');
    }

    uint8_t carry_in = rf->sr.cf;
    if (op == ALU_OP_RCL || op == ALU_OP_RCR) {
        read_line("Carry-In bit (0 or 1): ", line, sizeof(line));
        carry_in = (atoi(line) != 0) ? 1u : 0u;
    }

    AluOutput out = alu_execute(op, a, b, carry_in, signed_mode);
    registers_load_a(rf, a);
    if (!alu_op_is_unary(op)) {
        registers_load_b(rf, b);
    }
    if (!out.error) {
        registers_commit_result(rf, out.result, &out.flags);
    }
    history_record(hist, &out);
    show_alu_output(&out);
}

static void run_decoder_interactive(void) {
    char line[64];
    read_line("Enter 16-bit instruction in hex (e.g. 0x0914 for ADD A,#20): ", line, sizeof(line));
    char *end = NULL;
    unsigned long raw_ul = strtoul(line, &end, 0);
    if (end == line || raw_ul > 0xFFFFul) {
        printf("  [ERROR] Invalid 16-bit instruction.\n");
        return;
    }
    DecodedInstruction dec = instruction_decode((uint16_t)raw_ul);
    ControlSignals sig = control_unit_decode(&dec);
    printf("\n");
    instruction_print(&dec);
    control_unit_print(&sig);
}

static void run_cpu_menu(CpuState *cpu) {
    char line[32];
    for (;;) {
        printf("\n=== CPU Fetch-Decode-Execute Cycle (Cycles=%u, Stage=%s, %s) ===\n",
               (unsigned int)cpu->cycles,
               cpu->stage == CPU_STAGE_FETCH ? "FETCH" : (cpu->stage == CPU_STAGE_DECODE ? "DECODE" : "EXECUTE"),
               cpu->halted ? "HALTED" : "RUNNING");
        cpu_print_memory(cpu);
        registers_print(&cpu->regs);
        printf("  1) Step Single Stage (F -> D -> E)\n");
        printf("  2) Step Full Instruction\n");
        printf("  3) Reset CPU & Reload Default Program\n");
        printf("  0) Back to Main Menu\n");
        read_line("Choice: ", line, sizeof(line));
        int ch = atoi(line);
        if (ch == 1) { (void)cpu_step_stage(cpu, true); }
        else if (ch == 2) { (void)cpu_step_instruction(cpu, true); }
        else if (ch == 3) { cpu_init(cpu); printf("  CPU reset and program reloaded.\n"); }
        else if (ch == 0) { break; }
    }
}

static void print_banner(void) {
    printf("\n====================================================================\n");
    printf("  ALU-X: Interactive 8-Bit Computer Architecture Simulator (C11)\n");
    printf("  Educational Software Simulator  |  Custom 16-bit Instruction Word\n");
    printf("====================================================================\n");
}

int main(void) {
    CpuState cpu;
    OperationHistory hist;
    cpu_init(&cpu);
    history_init(&hist);

    char line[32];
    print_banner();

    for (;;) {
        printf("\nMain Menu:\n");
        printf("  1) Execute ALU Operation (Arithmetic, Logic, Shift, Rotate, Compare)\n");
        printf("  2) Inspect Registers & Status Flags\n");
        printf("  3) Decode 16-bit Instruction & Control Signals\n");
        printf("  4) CPU Fetch-Decode-Execute Simulator\n");
        printf("  5) View Conceptual ALU Architecture Diagram\n");
        printf("  6) Step-by-Step Binary Addition Walkthrough\n");
        printf("  7) Operation History & Session Summary\n");
        printf("  8) Automated Demonstration Mode (11 Scenarios)\n");
        printf("  9) Learning Guide\n");
        printf(" 10) Interactive Architecture Quiz\n");
        printf(" 11) Reset Registers & Clear History\n");
        printf("  0) Exit\n");
        read_line("Select option: ", line, sizeof(line));

        int choice = atoi(line);
        switch (choice) {
            case 1: run_alu_interactive(&cpu.regs, &hist); break;
            case 2: registers_print(&cpu.regs); break;
            case 3: run_decoder_interactive(); break;
            case 4: run_cpu_menu(&cpu); break;
            case 5: demo_show_architecture(); break;
            case 6: demo_run_step_by_step(); break;
            case 7:
                history_print(&hist);
                history_print_summary(&hist);
                break;
            case 8: demo_run_all(&cpu.regs, &hist); break;
            case 9: learn_show_menu(); break;
            case 10: quiz_run_interactive(); break;
            case 11:
                cpu_init(&cpu);
                history_clear(&hist);
                printf("  Registers reset and operation history cleared.\n");
                break;
            case 0:
                printf("Exiting ALU-X. Goodbye.\n");
                return 0;
            default:
                printf("  [ERROR] Please select a valid menu option (0-11).\n");
                break;
        }
    }
}
