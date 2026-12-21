#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "alu.h"
#include "binary.h"
#include "control_unit.h"
#include "cpu.h"
#include "flags.h"
#include "history.h"
#include "instruction.h"
#include "quiz.h"
#include "registers.h"

static uint32_t g_passed = 0u;
static uint32_t g_failed = 0u;

static void check(int cond, const char *name) {
    if (cond) {
        g_passed++;
    } else {
        g_failed++;
        printf("FAIL: %s\n", name);
    }
}

static void test_arithmetic(void) {
    AluOutput r;

    r = alu_execute(ALU_OP_ADD, 10u, 20u, 0u, false);
    check(r.result == 30u && r.flags.cf == 0u && r.flags.of == 0u && r.flags.zf == 0u && r.flags.nf == 0u,
          "ADD 10+20");

    r = alu_execute(ALU_OP_ADD, 200u, 100u, 0u, false);
    check(r.result == 44u && r.flags.cf == 1u && r.flags.of == 0u,
          "ADD 200+100 carry without signed overflow");

    r = alu_execute(ALU_OP_ADD, 120u, 20u, 0u, true);
    check(r.result == 140u && r.flags.cf == 0u && r.flags.of == 1u && r.flags.nf == 1u,
          "ADD 120+20 signed overflow");

    r = alu_execute(ALU_OP_ADD, 255u, 1u, 0u, false);
    check(r.result == 0u && r.flags.cf == 1u && r.flags.zf == 1u,
          "ADD 255+1 wrap to zero with carry");

    r = alu_execute(ALU_OP_SUB, 10u, 25u, 0u, false);
    check(r.result == 241u && r.flags.bf == 1u && r.flags.nf == 1u && r.flags.cf == 0u,
          "SUB 10-25 borrow and negative");

    r = alu_execute(ALU_OP_SUB, 42u, 42u, 0u, false);
    check(r.result == 0u && r.flags.zf == 1u && r.flags.bf == 0u,
          "SUB 42-42 zero result");

    r = alu_execute(ALU_OP_SUB, 128u, 1u, 0u, true);
    check(r.result == 127u && r.flags.of == 1u,
          "SUB -128 - 1 signed overflow");

    r = alu_execute(ALU_OP_MUL, 20u, 15u, 0u, false);
    check(r.result == 44u && r.full_product == 300u && r.flags.cf == 1u,
          "MUL 20*15 16-bit product=300, low=44");

    r = alu_execute(ALU_OP_MUL, 255u, 255u, 0u, false);
    check(r.full_product == 65025u && r.result == 1u && r.flags.cf == 1u,
          "MUL 255*255 max unsigned");

    r = alu_execute(ALU_OP_DIV, 47u, 5u, 0u, false);
    check(!r.error && r.quotient == 9u && r.remainder == 2u,
          "DIV 47/5 quotient=9 remainder=2");

    r = alu_execute(ALU_OP_DIV, 47u, 0u, 0u, false);
    check(r.error, "DIV by zero rejected");

    r = alu_execute(ALU_OP_INC, 127u, 0u, 0u, false);
    check(r.result == 128u && r.flags.of == 1u && r.flags.nf == 1u,
          "INC 127 -> -128 signed overflow");

    r = alu_execute(ALU_OP_DEC, 0u, 0u, 0u, false);
    check(r.result == 255u && r.flags.bf == 1u && r.flags.nf == 1u,
          "DEC 0 -> 255 borrow");
}

static void test_logic_and_shifts(void) {
    check(alu_execute(ALU_OP_AND, 0x0Cu, 0x0Au, 0u, false).result == 0x08u, "AND");
    check(alu_execute(ALU_OP_OR,  0x0Cu, 0x0Au, 0u, false).result == 0x0Eu, "OR");
    check(alu_execute(ALU_OP_XOR, 0x0Cu, 0x0Au, 0u, false).result == 0x06u, "XOR");
    check(alu_execute(ALU_OP_NOT, 0x0Fu, 0x00u, 0u, false).result == 0xF0u, "NOT");
    check(alu_execute(ALU_OP_NAND, 0xFFu, 0x0Fu, 0u, false).result == 0xF0u, "NAND");
    check(alu_execute(ALU_OP_NOR,  0x0Fu, 0xF0u, 0u, false).result == 0x00u, "NOR");
    check(alu_execute(ALU_OP_XNOR, 0xAAu, 0xAAu, 0u, false).result == 0xFFu, "XNOR");

    AluOutput s = alu_execute(ALU_OP_AND, 0x0Fu, 0xF0u, 0u, false);
    check(s.result == 0u && s.flags.zf == 1u && (s.flags.defined_mask & FLAG_BIT_CF) == 0u,
          "Logic clears CF/BF/OF defined bits");

    s = alu_execute(ALU_OP_LSL, 0x81u, 0u, 0u, false);
    check(s.result == 0x02u && s.bit_out == 1u && s.flags.cf == 1u && s.flags.of == 1u,
          "LSL 0x81");

    s = alu_execute(ALU_OP_LSR, 0x81u, 0u, 0u, false);
    check(s.result == 0x40u && s.bit_out == 1u && s.flags.cf == 1u,
          "LSR 0x81");

    s = alu_execute(ALU_OP_ASR, 0x81u, 0u, 0u, false);
    check(s.result == 0xC0u && s.bit_out == 1u && s.flags.nf == 1u,
          "ASR 0x81 preserves sign");

    s = alu_execute(ALU_OP_ROL, 0x81u, 0u, 0u, false);
    check(s.result == 0x03u && s.flags.cf == 1u, "ROL 0x81");

    s = alu_execute(ALU_OP_ROR, 0x81u, 0u, 0u, false);
    check(s.result == 0xC0u && s.flags.cf == 1u, "ROR 0x81");

    s = alu_execute(ALU_OP_RCL, 0x40u, 0u, 1u, false);
    check(s.result == 0x81u && s.flags.cf == 0u, "RCL with Cin=1");

    s = alu_execute(ALU_OP_RCR, 0x01u, 0u, 1u, false);
    check(s.result == 0x80u && s.flags.cf == 1u, "RCR with Cin=1");
}

static void test_compare_and_parser(void) {
    check(alu_execute(ALU_OP_CMP_LT, 246u, 5u, 0u, true).compare_true, "Signed -10 < 5");
    check(!alu_execute(ALU_OP_CMP_LT, 246u, 5u, 0u, false).compare_true, "Unsigned 246 < 5 is false");
    check(alu_execute(ALU_OP_CMP_EQ, 128u, 128u, 0u, false).compare_true, "EQ 128 == 128");
    check(alu_execute(ALU_OP_CMP_NEQ, 127u, 128u, 0u, false).compare_true, "NEQ 127 != 128");
    check(alu_execute(ALU_OP_CMP_GTE, 20u, 20u, 0u, false).compare_true, "GTE 20 >= 20");
    check(alu_execute(ALU_OP_CMP_LTE, 255u, 0u, 0u, true).compare_true, "Signed LTE -1 <= 0");

    uint8_t v = 0u;
    check(binary_parse_u8("0x1F", &v) && v == 0x1Fu, "Parse hex");
    check(binary_parse_u8("0b10101010", &v) && v == 0xAAu, "Parse binary");
    check(binary_parse_u8("-1", &v) && v == 255u, "Parse signed -1");
    check(!binary_parse_u8("300", &v), "Reject >255");
    check(!binary_parse_u8("abc", &v), "Reject non-numeric");
}

static void test_cpu_history_quiz(void) {
    uint16_t raw = instruction_encode(OPC_ADD, MODE_REG_IMM, 20u);
    DecodedInstruction dec = instruction_decode(raw);
    ControlSignals sig = control_unit_decode(&dec);
    check(dec.opcode == OPC_ADD && dec.uses_imm && dec.imm == 20u, "Instruction codec roundtrip");
    check(sig.alu_enable && sig.src_b_imm && sig.flag_write && !sig.halt, "Control signals decode");

    CpuState cpu;
    cpu_init(&cpu);
    check(cpu.stage == CPU_STAGE_FETCH, "CPU starts in FETCH");
    check(cpu_step_stage(&cpu, false) && cpu.stage == CPU_STAGE_DECODE && cpu.regs.pc == 1u, "FETCH stage");
    check(cpu_step_stage(&cpu, false) && cpu.stage == CPU_STAGE_EXECUTE, "DECODE stage");
    check(cpu_step_stage(&cpu, false) && cpu.regs.reg_a == 25u, "EXECUTE LDI_A 25");

    /* Step until HLT */
    int guard = 30;
    while (!cpu.halted && guard-- > 0) {
        (void)cpu_step_instruction(&cpu, false);
    }
    check(cpu.halted && cpu.cycles == 8u, "Default program runs 8 instructions and halts");
    /* Trace: A=25, B=17, RES=42, A=42, LSL->84, SUB 100->240 (0xF0), XOR 0x0F->0xFF? Wait: A stays 42! */
    /* A was 42 -> LSL gives RES=84 (A is still 42) -> SUB 100 gives 42-100 = 198 (0xC6) -> XOR 0x0F gives 42^15 = 37 */
    check(cpu.regs.result == (uint8_t)(42u ^ 0x0Fu), "Default program final ALU result");

    OperationHistory hist;
    history_init(&hist);
    AluOutput out1 = alu_execute(ALU_OP_ADD, 5u, 7u, 0u, false);
    AluOutput out2 = alu_execute(ALU_OP_XOR, 5u, 7u, 0u, false);
    AluOutput out3 = alu_execute(ALU_OP_LSL, 5u, 0u, 0u, false);
    history_record(&hist, &out1);
    history_record(&hist, &out2);
    history_record(&hist, &out3);
    check(hist.total_ops == 3u && hist.arith_ops == 1u && hist.logic_ops == 1u && hist.shift_rotate_ops == 1u,
          "History category counters");
    history_clear(&hist);
    check(hist.count == 0u && hist.total_ops == 0u, "History clear");

    uint8_t answers[8];
    for (uint32_t i = 0u; i < quiz_question_count(); i++) {
        answers[i] = quiz_get_question(i)->correct_index;
    }
    check(quiz_calculate_score(answers, quiz_question_count()) == quiz_question_count(),
          "Quiz scoring full score");
}

int main(void) {
    test_arithmetic();
    test_logic_and_shifts();
    test_compare_and_parser();
    test_cpu_history_quiz();

    printf("ALU-X Test Suite Complete: %u passed, %u failed.\n",
           (unsigned int)g_passed, (unsigned int)g_failed);
    return (g_failed == 0u) ? 0 : 1;
}
