# ALU-X: Interactive 8-Bit Computer Architecture Simulator

A modular university-level C11 educational simulator demonstrating an 8-bit Arithmetic Logic Unit (ALU), live status flag register, CPU register file, custom 16-bit instruction decoder, control unit signals, and Fetch–Decode–Execute execution cycle.

## Project Structure

```
ALU-X/
├── include/
│   ├── alu.h
│   ├── arithmetic.h
│   ├── binary.h
│   ├── control_unit.h
│   ├── cpu.h
│   ├── demo.h
│   ├── flags.h
│   ├── history.h
│   ├── instruction.h
│   ├── logic.h
│   ├── quiz.h
│   ├── registers.h
│   └── shift_rotate.h
├── src/
│   ├── main.c
│   ├── alu.c
│   ├── arithmetic.c
│   ├── binary.c
│   ├── control_unit.c
│   ├── cpu.c
│   ├── demo.c
│   ├── flags.c
│   ├── history.c
│   ├── instruction.c
│   ├── logic.c
│   ├── quiz.c
│   └── shift_rotate.c
├── tests/
│   └── test_cases.c
├── Makefile
├── README.md
└── LICENSE
```

## Build & Run (Windows MinGW-w64 / GCC or Linux)

```bash
gcc -std=c11 -Wall -Wextra -Wpedantic -Wconversion -Wshadow -Iinclude \
    src/main.c src/flags.c src/binary.c src/arithmetic.c src/logic.c \
    src/shift_rotate.c src/alu.c src/registers.c src/instruction.c \
    src/control_unit.c src/cpu.c src/history.c src/demo.c src/quiz.c \
    -o alux

./alux
```

## Run Automated Tests

```bash
make test
```

## Custom Educational Instruction Format

This simulator defines a **custom educational 16-bit instruction word** (not an industry ISA):
- Bits `[15:11]` (5 bits): Opcode (`0x00`–`0x1F`)
- Bits `[10:8]` (3 bits): Addressing / Mode (`0=REG_REG`, `1=REG_IMM`, `2=SIGNED_REG`, `3=SIGNED_IMM`)
- Bits `[7:0]` (8 bits): Immediate byte (`0x00`–`0xFF`)

## Scope & Known Limitations

- Software-based educational simulation; does not implement physical hardware circuits or a commercial processor ISA.
- Division operates on unsigned 8-bit integers with explicit division-by-zero protection.
- Status flag `defined_mask` tracks which flags are meaningful for each operation so undefined flags are never presented misleadingly.
