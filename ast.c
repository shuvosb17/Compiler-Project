#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "ast.h"

typedef struct Var {
    char name[50];
    double value;
} Var;

Var vars[100];
int var_count = 0;

static double get_var(char *name) {
    for (int i = 0; i < var_count; i++)
        if (strcmp(vars[i].name, name) == 0)
            return vars[i].value;
    return 0;
}

static void set_var(char *name, double value) {
    for (int i = 0; i < var_count; i++)
        if (strcmp(vars[i].name, name) == 0) {
            vars[i].value = value;
            return;
        }
    strcpy(vars[var_count].name, name);
    vars[var_count].value = value;
    var_count++;
}

AST *make_int(double v) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_INT; n->value = v; return n; }
AST *make_float(double v) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_FLOAT; n->value = v; return n; }
AST *make_var(char *name) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_VAR; n->name = strdup(name); return n; }
AST *make_assign(AST *var, AST *expr) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_ASSIGN; n->left = var; n->right = expr; return n; }
AST *make_binop(char op, AST *l, AST *r) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_BINOP; n->op = op; n->left = l; n->right = r; return n; }
AST *make_stmt_list(AST **stmts, int count) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_STMT_LIST; n->stmts = stmts; n->stmt_count = count; return n; }
AST *make_if(AST *cond, AST *then_b, AST *else_b) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_IF; n->cond = cond; n->then_branch = then_b; n->else_branch = else_b; return n; }
AST *make_for(AST *init, AST *cond, AST *incr, AST *body) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_FOR; n->init = init; n->cond = cond; n->incr = incr; n->then_branch = body; return n; }
AST *make_printf(AST *expr) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_PRINTF; n->expr = expr; return n; }
AST *make_decl(char *name) { AST *n = calloc(1, sizeof(AST)); n->type = NODE_DECL; n->name = strdup(name); return n; }

static double eval_expr(AST *n) {
    if (!n) return 0;

    switch (n->type) {
        case NODE_INT:
        case NODE_FLOAT:
            return n->value;

        case NODE_VAR:
            return get_var(n->name);

        case NODE_BINOP: {
            double L = eval_expr(n->left);
            double R = eval_expr(n->right);
            switch (n->op) {
                case '+': return L + R;
                case '-': return L - R;
                case '*': return L * R;
                case '/': return L / R;

                /* Comparisons -> 1 or 0 */
                case '=': return (L == R) ? 1.0 : 0.0;   // EQ (==)
                case 'n': return (L != R) ? 1.0 : 0.0;   // NE (!=)
                case '<': return (L <  R) ? 1.0 : 0.0;   // LT
                case '>': return (L >  R) ? 1.0 : 0.0;   // GT
                case 'l': return (L <= R) ? 1.0 : 0.0;   // LE (<=)
                case 'g': return (L >= R) ? 1.0 : 0.0;   // GE (>=)
            }
            return 0;
        }

        default:
            return 0;
    }
}

void eval(AST *n) {
    if (!n) return;

    switch (n->type) {
        case NODE_DECL:
            set_var(n->name, 0);
            break;

        case NODE_ASSIGN:
            set_var(n->left->name, eval_expr(n->right));
            break;

        case NODE_PRINTF:
            printf("%g\n", eval_expr(n->expr));
            break;

        case NODE_IF:
            if (eval_expr(n->cond))
                eval(n->then_branch);
            else if (n->else_branch)
                eval(n->else_branch);
            break;

        case NODE_FOR:
            for (eval(n->init); eval_expr(n->cond); eval(n->incr))
                eval(n->then_branch);
            break;

        case NODE_STMT_LIST:
            for (int i = 0; i < n->stmt_count; i++)
                eval(n->stmts[i]);
            break;

        default:
            break;
    }
}
