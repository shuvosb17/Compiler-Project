#include <stdio.h>
#include "ast.h"

int yyparse(void);
extern AST *root;

int main(int argc, char **argv) {
    if (argc != 2) {
        fprintf(stderr, "Usage: %s <file>\n", argv[0]);
        return 1;
    }

    FILE *f = fopen(argv[1], "r");
    if (!f) { perror("fopen"); return 1; }

    extern FILE *yyin;
    yyin = f;

    if (yyparse() == 0 && root) {
        /* eval only once here */
        eval(root);
    }

    fclose(f);
    return 0;
}
