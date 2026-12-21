#ifndef ALUX_CPU_H
#define ALUX_CPU_H

#include <stdbool.h>
#include <stdint.h>
#include "alu.h"
#include "control_unit.h"
#include "instruction.h"
#include "registers.h"

#define CPU_MEMORY_SIZE 32u

typedef enum {
    CPU_STAGE_FETCH = 0,
    CPU_STAGE_DECODE,
    CPU_STAGE_EXECUTE
} CpuStage;

typedef struct {
    RegisterFile regs;
    uint16_t memory[CPU_MEMORY_SIZE];
    uint8_t program_len;
    CpuStage stage;
    DecodedInstruction current_instr;
    ControlSignals current_signals;
    AluOutput last_alu;
    bool halted;
    uint32_t cycles;
} CpuState;

void cpu_init(CpuState *cpu);
void cpu_reset(CpuState *cpu);
void cpu_load_default_program(CpuState *cpu);
bool cpu_load_program(CpuState *cpu, const uint16_t *words, uint8_t count);
bool cpu_step_stage(CpuState *cpu, bool verbose);
bool cpu_step_instruction(CpuState *cpu, bool verbose);
void cpu_print_memory(const CpuState *cpu);

#endif /* ALUX_CPU_H */
