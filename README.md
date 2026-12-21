# ALU-X: Interactive 8-Bit Computer Architecture Simulator

A modular educational **8-bit Computer Architecture simulator** developed for **CSE 211: Computer Architecture** at **Green University of Bangladesh**.  
The project combines a strictly compiled **C11 command-line engine** (`ALU-X/`) with an **interactive web-based learning laboratory** built with React, TypeScript, Tailwind CSS, and Vite.

---

## Features

### 1. Core 8-Bit ALU Engine (26 Operations)
- **Arithmetic (6):** `ADD`, `SUB`, `MUL` (full 16-bit product), `DIV` (unsigned quotient/remainder with divide-by-zero guard), `INC`, `DEC`
- **Bitwise Logic (7):** `AND`, `OR`, `XOR`, `NOT`, `NAND`, `NOR`, `XNOR`
- **Shift & Rotate (7):** `LSL`, `LSR`, `ASR`, `ROL`, `ROR`, `RCL`, `RCR`
- **Comparison (6):** `EQ`, `NEQ`, `GT`, `LT`, `GTE`, `LTE` (unsigned `0..255` and signed two's-complement `-128..+127`)

### 2. Status Flag Register (`SR`) with Validity Masking
- Tracks **CF** (Carry), **BF** (Borrow), **ZF** (Zero), **NF** (Negative), and **OF** (Signed Overflow).
- Uses a per-operation `defined_mask` so meaningless flags are explicitly shown as `-` (CLI) or `N/A` (Web UI) instead of misleading zeros.

### 3. Registers, Custom 16-Bit ISA & CPU Lab
- Simulated register file: `A`, `B`, `ACC`, `RES`, `PC`, `IR`, and `SR`.
- Custom documented **16-bit educational instruction format** (not an industry ISA):
  - Bits `[15:11]` (5 bits): Opcode (`0x00`–`0x1F`)
  - Bits `[10:8]` (3 bits): Addressing Mode (`0=REG_REG`, `1=REG_IMM`, `2=SIGNED_REG`, `3=SIGNED_IMM`)
  - Bits `[7:0]` (8 bits): Immediate byte (`0x00`–`0xFF`)
- Control Unit signal matrix and three-stage **Fetch–Decode–Execute** cycle simulator.

### 4. Interactive Web Learning Lab
- **Simulator:** Workbench with clickable 8-bit operand strips (`D7–D0`), live carry/borrow propagation, Step-by-Step playback, 11-scenario Automated Demo Mode, and `localStorage`-persisted Operation History.
- **CPU Lab:** Live 16-bit instruction encoder/decoder, control signals, and program memory stepper.
- **Architecture:** Interactive SVG datapath schematic with component notes and a 1-bit Full Adder lab.
- **Learn & Quiz:** 12 structured Computer Architecture topics and a 10-question interactive quiz with explanations.

---

## Project Structure

```text
.
├── ALU-X/                         # Standalone modular C11 simulator
│   ├── include/                   # Header files (13 modules)
│   │   ├── alu.h
│   │   ├── arithmetic.h
│   │   ├── binary.h
│   │   ├── control_unit.h
│   │   ├── cpu.h
│   │   ├── demo.h
│   │   ├── flags.h
│   │   ├── history.h
│   │   ├── instruction.h
│   │   ├── logic.h
│   │   ├── quiz.h
│   │   ├── registers.h
│   │   └── shift_rotate.h
│   ├── src/                       # C11 source files (main.c + 13 modules)
│   ├── tests/
│   │   └── test_cases.c           # Automated test suite (50 tests)
│   ├── Makefile
│   ├── ALU-X_Project_Report.tex   # Full LaTeX project report
│   ├── ALU-X_Project_Report.pdf   # Compiled 10-page PDF report
│   ├── LICENSE
│   └── README.md
├── public/
│   ├── ALU-X.zip                  # Packaged C11 source archive
│   └── ALU-X_Project_Report.pdf   # Web-accessible copy of the PDF report
├── src/                           # React + TypeScript web application
│   ├── components/
│   │   ├── ArchitectureView.tsx
│   │   ├── BitStrip.tsx
│   │   ├── CpuLabView.tsx
│   │   ├── DemoAndHistoryViews.tsx
│   │   ├── LearnQuizView.tsx
│   │   ├── StepByStepView.tsx
│   │   └── WorkbenchView.tsx
│   ├── lib/
│   │   ├── aluEngine.ts           # TypeScript mirror of the C11 ALU/CPU engine
│   │   └── curriculum.ts          # Learning topics & quiz bank
│   ├── App.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Option A: Run the Interactive Web Lab (React + Vite)

**Prerequisites:** Node.js (v18+) and npm.

```bash
# Install dependencies (use --legacy-peer-deps if npm reports a Vite peer dependency conflict)
npm install --legacy-peer-deps

# Start the local development server on port 3000
npm run dev
```

Open `http://localhost:3000` in your browser.  
The compiled project report is also served directly at `http://localhost:3000/ALU-X_Project_Report.pdf`.

#### Other npm scripts
```bash
npm run build     # Build production bundle into dist/
npm run preview   # Preview the production build locally
npm run lint      # Type-check with TypeScript (tsc --noEmit)
```

---

### Option B: Build & Run the C11 CLI Simulator (`ALU-X/`)

**Prerequisites:** GCC (Linux, macOS, or Windows MinGW-w64 / Git Bash).

#### Using `make` (Linux / macOS / MSYS2 with make)
```bash
cd ALU-X
make clean all test
./alux
```

#### Direct GCC compilation (Windows Git Bash / MinGW-w64)
```bash
cd ALU-X
gcc -std=c11 -Wall -Wextra -Wpedantic -Wconversion -Wshadow -Iinclude src/*.c -o alux.exe
./alux.exe
```

#### Direct GCC compilation (Linux / macOS)
```bash
cd ALU-X
gcc -std=c11 -Wall -Wextra -Wpedantic -Wconversion -Wshadow -Iinclude src/*.c -o alux
./alux
```

---

## Testing & Verification

The C11 engine compiles cleanly with strict warnings enabled (`-std=c11 -Wall -Wextra -Wpedantic -Wconversion -Wshadow -Werror`) and passes all **50/50** automated unit tests in `ALU-X/tests/test_cases.c`:

```text
ALU-X Test Suite Complete: 50 passed, 0 failed.
```

Verified scenarios include:
- Normal addition, carry-only overflow, signed two's-complement overflow, and zero wrap
- Subtraction with borrow (`BF`) and adder carry-out (`CF`)
- Full 16-bit unsigned multiplication (`255 × 255 = 65025`)
- Unsigned division with remainder and safe divide-by-zero handling
- Signed vs. unsigned comparisons (`246 < 5` is `TRUE` signed, `FALSE` unsigned)
- Multi-instruction CPU Fetch–Decode–Execute program execution

---

## Project Report

- **PDF Report:** `public/ALU-X_Project_Report.pdf` (also copied to `ALU-X/ALU-X_Project_Report.pdf`)
- **LaTeX Source:** `ALU-X/ALU-X_Project_Report.tex` (ready for Overleaf / `pdflatex`)

---

## Scope & Known Limitations

- Strictly a **software-based educational simulator**; it does not synthesize physical hardware circuits or emulate a commercial ISA (x86, ARM, RISC-V).
- Integer division operates on unsigned 8-bit operands only.
- CLI simulated program memory is limited to 32 instructions without branching, stacks, or interrupts.
- CLI operation history stores up to the 64 most recent entries in a fixed-size buffer.

---

## Course & Team Information

- **University:** Green University of Bangladesh
- **Department:** Computer Science and Engineering (CSE), Faculty of Sciences and Engineering
- **Course:** CSE 211 — Computer Architecture (Fall 2026, Section: `242_D4`, B.Sc. in CSE Day)
- **Course Teacher:** Md. Sabbir Hosen Mamun
- **Submission Date:** 21 Dec 2026

| No. | Name | Student ID |
| :-: | :--- | :---: |
| 1 | **Md. Laden** | `251002024` |
| 2 | **Md. Masrafi Mondol** | `223002013` |

---

## License

See `ALU-X/LICENSE` for license details.
