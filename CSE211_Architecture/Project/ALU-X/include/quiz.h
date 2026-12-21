#ifndef ALUX_QUIZ_H
#define ALUX_QUIZ_H

#include <stdint.h>

typedef struct {
    const char *question;
    const char *options[4];
    uint8_t correct_index;
    const char *explanation;
} QuizQuestion;

uint32_t quiz_question_count(void);
const QuizQuestion *quiz_get_question(uint32_t index);
uint32_t quiz_calculate_score(const uint8_t *answers, uint32_t count);
void quiz_run_interactive(void);
void learn_show_menu(void);

#endif /* ALUX_QUIZ_H */
