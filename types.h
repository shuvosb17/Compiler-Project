#ifndef TYPES_H
#define TYPES_H

#include "ast.h"

typedef struct {
    AST **stmts;
    int count;
} StmtList;

#endif
