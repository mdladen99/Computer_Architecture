#ifndef ALUX_DEMO_H
#define ALUX_DEMO_H

#include "history.h"
#include "registers.h"

void demo_run_all(RegisterFile *rf, OperationHistory *hist);
void demo_show_architecture(void);
void demo_run_step_by_step(void);

#endif /* ALUX_DEMO_H */
