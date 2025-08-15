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
%token <id> ID
%token INT FLOAT DOUBLE IF ELSE FOR PRINTF
%token EQ NE LT GT LE GE

/* ----------- Operator Precedence ----------- */
%left EQ NE
%left LT GT LE GE
%left '+' '-'
%left '*' '/'
%nonassoc LOWER_THAN_ELSE
%nonassoc ELSE

/* ----------- Nonterminal Types ----------- */
%type <node> program statement expr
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

expr:
      NUMBER                { $$ = make_float($1); } /* NUMBER is double */
    | ID                    { $$ = make_var($1); }
    | expr '+' expr         { $$ = make_binop('+', $1, $3); }
    | expr '-' expr         { $$ = make_binop('-', $1, $3); }
    | expr '*' expr         { $$ = make_binop('*', $1, $3); }
    | expr '/' expr         { $$ = make_binop('/', $1, $3); }
    | expr EQ expr          { $$ = make_binop('=', $1, $3); }
    | expr NE expr          { $$ = make_binop('n', $1, $3); }
    | expr LT expr          { $$ = make_binop('<', $1, $3); }
    | expr GT expr          { $$ = make_binop('>', $1, $3); }
    | expr LE expr          { $$ = make_binop('l', $1, $3); }
    | expr GE expr          { $$ = make_binop('g', $1, $3); }
    | '(' expr ')'          { $$ = $2; }
;

%%

int yyerror(const char *s) {
    fprintf(stderr, "Error: %s\n", s);
    return 0;
}
