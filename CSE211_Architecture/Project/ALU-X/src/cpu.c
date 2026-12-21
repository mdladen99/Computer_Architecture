#include "cpu.h"
#include <stdio.h>
#include <string.h>

void cpu_init(CpuState *cpu) {
    cpu_reset(cpu);
    cpu_load_default_program(cpu);
}

void cpu_reset(CpuState *cpu) {
    if (!cpu) {
        return;
    }
    registers_init(&cpu->regs);
    memset(cpu->memory, 0, sizeof(cpu->memory));
    cpu->program_len = 0u;
    cpu->stage = CPU_STAGE_FETCH;
    memset(&cpu->current_instr, 0, sizeof(cpu->current_instr));
    memset(&cpu->current_signals, 0, sizeof(cpu->current_signals));
    memset(&cpu->last_alu, 0, sizeof(cpu->last_alu));
    cpu->halted = false;
    cpu->cycles = 0u;
}

void cpu_load_default_program(CpuState *cpu) {
    if (!cpu) {
        return;
    }
    const uint16_t program[] = {
        instruction_encode(OPC_LDI_A, MODE_REG_IMM, 25u),
        instruction_encode(OPC_LDI_B, MODE_REG_IMM, 17u),
        instruction_encode(OPC_ADD, MODE_REG_REG, 0u),
        instruction_encode(OPC_MOV_RES_A, MODE_REG_REG, 0u),
        instruction_encode(OPC_LSL, MODE_REG_REG, 0u),
        instruction_encode(OPC_SUB, MODE_REG_IMM, 100u),
        instruction_encode(OPC_XOR, MODE_REG_IMM, 0x0Fu),
        instruction_encode(OPC_HLT, MODE_REG_REG, 0u)
    };
    (void)cpu_load_program(cpu, program, (uint8_t)(sizeof(program) / sizeof(program[0])));
}

bool cpu_load_program(CpuState *cpu, const uint16_t *words, uint8_t count) {
    if (!cpu || !words || count == 0u || count > CPU_MEMORY_SIZE) {
        return false;
    }
    cpu_reset(cpu);
    for (uint8_t i = 0u; i < count; i++) {
        cpu->memory[i] = words[i];
    }
    cpu->program_len = count;
    return true;
}

bool cpu_step_stage(CpuState *cpu, bool verbose) {
    if (!cpu || cpu->halted) {
        return false;
    }

    if (cpu->stage == CPU_STAGE_FETCH) {
        if (cpu->regs.pc >= CPU_MEMORY_SIZE || cpu->regs.pc >= cpu->program_len) {
            cpu->halted = true;
            if (verbose) {
                printf("[FETCH] End of program memory reached. Halting.\n");
            }
            return false;
        }
        uint16_t word = cpu->memory[cpu->regs.pc];
        cpu->regs.ir = word;
        if (verbose) {
            printf("\n[STAGE 1: FETCH]  PC=%u -> IR=0x%04X, then PC incremented to %u\n",
                   (unsigned int)cpu->regs.pc, (unsigned int)word, (unsigned int)(cpu->regs.pc + 1u));
        }
        cpu->regs.pc = (uint8_t)(cpu->regs.pc + 1u);
        cpu->stage = CPU_STAGE_DECODE;
        return true;
    }

    if (cpu->stage == CPU_STAGE_DECODE) {
        cpu->current_instr = instruction_decode(cpu->regs.ir);
        cpu->current_signals = control_unit_decode(&cpu->current_instr);
        if (verbose) {
            printf("\n[STAGE 2: DECODE]\n");
            instruction_print(&cpu->current_instr);
            control_unit_print(&cpu->current_signals);
        }
        cpu->stage = CPU_STAGE_EXECUTE;
        return true;
    }

    /* EXECUTE stage */
    const DecodedInstruction *dec = &cpu->current_instr;
    const ControlSignals *sig = &cpu->current_signals;
    cpu->cycles++;

    if (verbose) {
        printf("\n[STAGE 3: EXECUTE] Executing %s\n", dec->disassembly);
    }

    if (sig->halt) {
        cpu->halted = true;
        if (verbose) {
            printf("  CPU HALT signal asserted.\n");
        }
    } else if (dec->opcode == OPC_LDI_A) {
        registers_load_a(&cpu->regs, dec->imm);
        if (verbose) { printf("  Loaded REG A <- %u (0x%02X)\n", dec->imm, dec->imm); }
    } else if (dec->opcode == OPC_LDI_B) {
        registers_load_b(&cpu->regs, dec->imm);
        if (verbose) { printf("  Loaded REG B <- %u (0x%02X)\n", dec->imm, dec->imm); }
    } else if (dec->opcode == OPC_MOV_RES_A) {
        registers_load_a(&cpu->regs, cpu->regs.result);
        if (verbose) { printf("  Copied RES (%u) -> REG A\n", cpu->regs.result); }
    } else if (dec->opcode == OPC_MOV_RES_B) {
        registers_load_b(&cpu->regs, cpu->regs.result);
        if (verbose) { printf("  Copied RES (%u) -> REG B\n", cpu->regs.result); }
    } else if (sig->alu_enable) {
        uint8_t op_b = sig->src_b_imm ? dec->imm : cpu->regs.reg_b;
        AluOutput out = alu_execute(dec->alu_op, cpu->regs.reg_a, op_b, cpu->regs.sr.cf, dec->signed_mode);
        cpu->last_alu = out;
        if (out.error) {
            if (verbose) { printf("  ALU ERROR: %s\n", out.error_msg); }
        } else {
            registers_commit_result(&cpu->regs, out.result, &out.flags);
            if (verbose) {
                printf("  ALU Result: %u (0x%02X)  ", out.result, out.result);
                flags_print(&out.flags);
            }
        }
    }

    cpu->stage = CPU_STAGE_FETCH;
    return true;
}

bool cpu_step_instruction(CpuState *cpu, bool verbose) {
    if (!cpu || cpu->halted) {
        return false;
    }
    do {
        if (!cpu_step_stage(cpu, verbose)) {
            return false;
        }
    } while (cpu->stage != CPU_STAGE_FETCH && !cpu->halted);
    return true;
}

void cpu_print_memory(const CpuState *cpu) {
    if (!cpu) {
        return;
    }
    printf("Simulated Program Memory (%u instructions):\n", (unsigned int)cpu->program_len);
    for (uint8_t i = 0u; i < cpu->program_len; i++) {
        DecodedInstruction d = instruction_decode(cpu->memory[i]);
        printf("  %s [%02u] 0x%04X  %s\n",
               (i == cpu->regs.pc && !cpu->halted) ? "->" : "  ",
               (unsigned int)i, (unsigned int)cpu->memory[i], d.disassembly);
    }
}
