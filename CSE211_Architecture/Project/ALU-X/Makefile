CC      := gcc
CFLAGS  := -std=c11 -Wall -Wextra -Wpedantic -Wconversion -Wshadow -Iinclude
SRC_LIB := src/flags.c src/binary.c src/arithmetic.c src/logic.c src/shift_rotate.c \
           src/alu.c src/registers.c src/instruction.c src/control_unit.c src/cpu.c \
           src/history.c src/demo.c src/quiz.c

TARGET      := alux
TEST_TARGET := alux_tests

.PHONY: all test clean run

all: $(TARGET)

$(TARGET): src/main.c $(SRC_LIB)
	$(CC) $(CFLAGS) -o $(TARGET) src/main.c $(SRC_LIB)

$(TEST_TARGET): tests/test_cases.c $(SRC_LIB)
	$(CC) $(CFLAGS) -o $(TEST_TARGET) tests/test_cases.c $(SRC_LIB)

test: $(TEST_TARGET)
	./$(TEST_TARGET)

run: $(TARGET)
	./$(TARGET)

clean:
	rm -f $(TARGET) $(TEST_TARGET) $(TARGET).exe $(TEST_TARGET).exe
