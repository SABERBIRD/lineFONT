#define _POSIX_C_SOURCE 200809L
#include "linefont.h"
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char *line = NULL;
    size_t capacity = 0;
    ssize_t n;
    while ((n = getline(&line, &capacity, stdin)) > 0) {
        LintBuffer reply = lint_call((const uint8_t *)line, (size_t)n);
        fwrite(reply.pointer, 1, reply.length, stdout);
        putchar('\n');
        lint_free(reply.pointer, reply.length);
    }
    free(line);
    return ferror(stdin) || ferror(stdout);
}
