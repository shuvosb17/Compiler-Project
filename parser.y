%{
#include <stdio.h>
#include <stdlib.h>
#include "types.h"   /* StmtList is known before %union */
AST *root;

int yylex(void);
int yyerror(const char *s);
%}

%union {
    double num;
    char *id;
    AST *node;
    StmtList stmt_list;
}

/* ----------- Tokens ----------- */
%token <num> NUMBER
%token <id>  ID
%token INT FLOAT DOUBLE IF ELSE FOR PRINTF
%token EQ NE LT GT LE GE

/* ----------- Dangling-else handling ----------- */
%nonassoc LOWER_THAN_ELSE
%nonassoc ELSE

/* ----------- Nonterminal Types ----------- */
%type <node> program statement expr rel sum prod primary
%type <stmt_list> stmt_list

%%

program:
    stmt_list { 
        /* Build AST only once — no eval here */
        root = make_stmt_list($1.stmts, $1.count); 
    }
;

stmt_list:
      /* empty */ 
        { $$.stmts = NULL; $$.count = 0; }
    | stmt_list statement 
        {
            $1.stmts = realloc($1.stmts, sizeof(AST*) * ($1.count + 1));
            $1.stmts[$1.count++] = $2;
            $$.stmts = $1.stmts;
            $$.count = $1.count;
        }
;

statement:
      INT ID ';'                     { $$ = make_decl($2); }
    | FLOAT ID ';'                   { $$ = make_decl($2); }
    | DOUBLE ID ';'                  { $$ = make_decl($2); }
    | ID '=' expr ';'                { $$ = make_assign(make_var($1), $3); }
    | IF '(' expr ')' statement %prec LOWER_THAN_ELSE
                                     { $$ = make_if($3, $5, NULL); }
    | IF '(' expr ')' statement ELSE statement
                                     { $$ = make_if($3, $5, $7); }
    | FOR '(' statement expr ';' statement ')' statement
                                     { $$ = make_for($3, $4, $6, $8); }
    | PRINTF '(' expr ')' ';'        { $$ = make_printf($3); }
    | '{' stmt_list '}'              { $$ = make_stmt_list($2.stmts, $2.count); }
;

/* ---------------- Expression (Left-Recursive, Strict) ----------------
   Precedence (low → high):
     rel  : ==, !=, <, >, <=, >=
     sum  : +, -
     prod : *, /
     primary : NUMBER | ID | (expr)

   NOTE: No unary '+' or '-' allowed → '= + b * 2' will be a syntax error.
------------------------------------------------------------------------ */

expr:
      rel
;

rel:
      rel EQ sum          { $$ = make_binop('=', $1, $3); }
    | rel NE sum          { $$ = make_binop('n', $1, $3); }
    | rel LT sum          { $$ = make_binop('<', $1, $3); }
    | rel GT sum          { $$ = make_binop('>', $1, $3); }
    | rel LE sum          { $$ = make_binop('l', $1, $3); }
    | rel GE sum          { $$ = make_binop('g', $1, $3); }
    | sum
;

sum:
      sum '+' prod        { $$ = make_binop('+', $1, $3); }
    | sum '-' prod        { $$ = make_binop('-', $1, $3); }
    | prod
;

prod:
      prod '*' primary    { $$ = make_binop('*', $1, $3); }
    | prod '/' primary    { $$ = make_binop('/', $1, $3); }
    | primary
;

primary:
      NUMBER              { $$ = make_float($1); }   /* numbers are double */
    | ID                  { $$ = make_var($1); }
    | '(' expr ')'        { $$ = $2; }
;

%%

int yyerror(const char *s) {
    fprintf(stderr, "Error: %s\n", s);
    return 0;
}
