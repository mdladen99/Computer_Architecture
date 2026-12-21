#include "quiz.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static const QuizQuestion QUIZ_BANK[] = {
    {
        "What is the range of an 8-bit signed two's-complement integer?",
        { "0 to 255", "-127 to +127", "-128 to +127", "-256 to +255" },
        2u,
        "With 8 bits in two's complement, MSB weight is -128, giving -128 to +127."
    },
    {
        "In 8-bit addition, what is 200 + 100?",
        { "Result=44, CF=1", "Result=255, CF=0", "Result=44, CF=0", "Result=100, CF=1" },
        0u,
        "300 mod 256 = 44 (0x2C), and Carry Flag CF=1 because the unsigned sum exceeds 255."
    },
    {
        "Which condition sets the Signed Overflow Flag (OF) during addition?",
        { "Result equals 0", "Adding two same-sign numbers yields the opposite sign", "Unsigned sum > 255", "Bit 0 equals 1" },
        1u,
        "For example, (+120) + (+20) = -116 in 8-bit two's complement sets OF=1 even though CF=0."
    },
    {
        "Which register holds the instruction currently being decoded?",
        { "Program Counter (PC)", "Accumulator (ACC)", "Instruction Register (IR)", "Status Register (SR)" },
        2u,
        "FETCH loads the instruction from memory into IR and increments PC."
    },
    {
        "What distinguishes Arithmetic Shift Right (ASR) from Logical Shift Right (LSR)?",
        { "ASR fills MSB with 0", "ASR preserves the sign bit (MSB)", "ASR shifts left instead", "ASR clears Carry Flag" },
        1u,
        "ASR copies the original bit 7 into bit 7 to preserve the sign of two's-complement values."
    },
    {
        "What does 1100 ^ 1010 (bitwise XOR) evaluate to?",
        { "1000", "1110", "0110", "0011" },
        2u,
        "XOR outputs 1 wherever the corresponding bits differ."
    },
    {
        "Why does ALU-X display a 16-bit product for 8-bit multiplication?",
        { "Because multiplication can exceed 255", "Because registers are 16-bit only", "Because division requires it", "To hide rounding errors" },
        0u,
        "The largest 8-bit unsigned product is 255 * 255 = 65025, which requires 16 bits."
    },
    {
        "What happens in the FETCH stage of the Fetch-Decode-Execute cycle?",
        { "ALU adds A and B", "Status flags are cleared", "Instruction is read from memory into IR and PC increments", "Quiz score is calculated" },
        2u,
        "FETCH retrieves the next instruction pointed to by PC, loads IR, and advances PC."
    }
};

uint32_t quiz_question_count(void) {
    return (uint32_t)(sizeof(QUIZ_BANK) / sizeof(QUIZ_BANK[0]));
}

const QuizQuestion *quiz_get_question(uint32_t index) {
    if (index >= quiz_question_count()) {
        return NULL;
    }
    return &QUIZ_BANK[index];
}

uint32_t quiz_calculate_score(const uint8_t *answers, uint32_t count) {
    if (!answers) {
        return 0u;
    }
    uint32_t total = quiz_question_count();
    uint32_t limit = (count < total) ? count : total;
    uint32_t score = 0u;
    for (uint32_t i = 0u; i < limit; i++) {
        if (answers[i] == QUIZ_BANK[i].correct_index) {
            score++;
        }
    }
    return score;
}

void quiz_run_interactive(void) {
    uint32_t total = quiz_question_count();
    uint8_t answers[16];
    char line[32];

    printf("\n=== ALU-X Interactive Architecture Quiz (%u questions) ===\n", (unsigned int)total);
    for (uint32_t i = 0u; i < total; i++) {
        const QuizQuestion *q = &QUIZ_BANK[i];
        printf("\nQ%u: %s\n", (unsigned int)(i + 1u), q->question);
        for (int opt = 0; opt < 4; opt++) {
            printf("  %d) %s\n", opt + 1, q->options[opt]);
        }
        printf("Your answer (1-4): ");
        int choice = 0;
        if (fgets(line, sizeof(line), stdin) != NULL) {
            choice = atoi(line);
        }
        if (choice < 1 || choice > 4) {
            choice = 0;
            answers[i] = 255u;
            printf("  Invalid choice — counted as incorrect.\n");
        } else {
            answers[i] = (uint8_t)(choice - 1);
            if (answers[i] == q->correct_index) {
                printf("  [CORRECT] %s\n", q->explanation);
            } else {
                printf("  [INCORRECT] Answer: %d) %s\n", (int)(q->correct_index + 1u), q->options[q->correct_index]);
                printf("  Explanation: %s\n", q->explanation);
            }
        }
    }
    uint32_t score = quiz_calculate_score(answers, total);
    printf("\nFinal Score: %u / %u\n", (unsigned int)score, (unsigned int)total);
}

void learn_show_menu(void) {
    printf("\n=== ALU-X Learning Reference ===\n");
    printf("  1. ALU: Combinational unit performing arithmetic, logic, shift, and compare ops.\n");
    printf("  2. 8-Bit System: Word width is 8 bits (unsigned 0..255, signed -128..+127).\n");
    printf("  3. Two's Complement: Negative value = invert all bits and add 1.\n");
    printf("  4. Carry vs Overflow: CF tracks unsigned wrap-around; OF tracks signed wrap-around.\n");
    printf("  5. Status Flags: CF (Carry), BF (Borrow), ZF (Zero), NF (Sign), OF (Overflow).\n");
    printf("  6. Registers: A, B, ACC, RES, PC (program counter), IR (instruction), SR (flags).\n");
    printf("  7. Instruction Format: Custom 16-bit word [15:11 Opcode][10:8 Mode][7:0 Imm8].\n");
    printf("  8. Fetch-Decode-Execute: Read IR & PC++ -> Decode signals -> Run ALU & update SR.\n");
}
