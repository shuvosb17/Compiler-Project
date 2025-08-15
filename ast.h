#ifndef AST_H
#define AST_H

typedef enum {
    NODE_INT, NODE_FLOAT, NODE_VAR, NODE_ASSIGN,
    NODE_BINOP, NODE_STMT_LIST, NODE_IF, NODE_FOR, NODE_PRINTF, NODE_DECL
} NodeType;

typedef struct AST {
    NodeType type;
    char *name;
    double value;
    char op;
    struct AST *left, *right;
    struct AST **stmts;
    int stmt_count;
    struct AST *cond, *then_branch, *else_branch;
    struct AST *init, *incr;
    struct AST *expr;
} AST;

AST *make_int(double v);
AST *make_float(double v);
AST *make_var(char *name);
AST *make_assign(AST *var, AST *expr);
AST *make_binop(char op, AST *l, AST *r);
AST *make_stmt_list(AST **stmts, int count);
AST *make_if(AST *cond, AST *then_b, AST *else_b);
AST *make_for(AST *init, AST *cond, AST *incr, AST *body);
AST *make_printf(AST *expr);
AST *make_decl(char *name);

void eval(AST *node);

#endif
