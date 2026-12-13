/**
 * c runtime.
 *
 * Recovered from the production bundle of hypercode.run (the original source
 * repository was lost) and machine-converted to TypeScript. Local identifiers
 * are still the minifier's; behavior matches the last production deployment
 * apart from the fixes marked "FIX:".
 */
import type { Runner } from "./types";
import { A, G } from "./arm64-emulator";

let J = [127, 69, 76, 70];

function Q(e: any, t: any) {
  return e[t] | (e[t + 1] << 8);
}

function ee(e: any, t: any) {
  return (e[t] | (e[t + 1] << 8) | (e[t + 2] << 16) | (e[t + 3] << 24)) >>> 0;
}

function et(e: any, t: any) {
  return ee(e, t) + 0x100000000 * ee(e, t + 4);
}

function en(e: any, t: any) {
  let n = t;
  for (; n < e.length && 0 !== e[n];) n++;
  return new TextDecoder().decode(e.slice(t, n));
}

let er = (e: any) => (31 === e ? "XZR" : 29 === e ? "FP" : 30 === e ? "LR" : `X${e}`);

let ei = (e: any) => (31 === e ? "WZR" : `W${e}`);

let es = (e: any) => (31 === e ? "SP" : er(e));

let ea = ["EQ", "NE", "CS", "CC", "MI", "PL", "VS", "VC", "HI", "LS", "GE", "LT", "GT", "LE", "AL", "NV"];

function eo(e: any, t: any) {
  let n = 1 << (t - 1);
  return (e ^ n) - n;
}

function el(e: any, t: any, n: any) {
  return (e >>> n) & ((1 << (t - n + 1)) - 1);
}

function eu(e: any, t: any) {
  return (e >>> t) & 1;
}

function ec(e: any) {
  return e.replace(/[^a-zA-Z0-9_]/g, "_");
}

let ef = `
.data
__printf_buf:
	.skip 1024
__printf_numbuf:
	.skip 32
__heap_ptr:
	.quad 0x550000

.text
.global _start

_start:
	BL main
	MOV X8, #93
	SVC #0

// exit(int status)
// X0 = exit code
exit:
	MOV X8, #93
	SVC #0

// putchar(int c)
// X0 = character
// Returns: character written
putchar:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	STRB W0, [SP, #16]
	MOV X2, #1
	ADD X1, SP, #16
	MOV X0, #1
	MOV X8, #64
	SVC #0
	LDRB W0, [SP, #16]
	LDP X29, X30, [SP], #32
	RET

// puts(const char *s)
// X0 = string pointer
// Returns: non-negative on success
puts:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	STR X0, [SP, #16]
	BL strlen
	MOV X2, X0
	LDR X1, [SP, #16]
	MOV X0, #1
	MOV X8, #64
	SVC #0
	// Print newline
	MOV X0, #10
	STRB W0, [SP, #16]
	MOV X2, #1
	ADD X1, SP, #16
	MOV X0, #1
	MOV X8, #64
	SVC #0
	MOV X0, #0
	LDP X29, X30, [SP], #32
	RET

// strlen(const char *s)
// X0 = string pointer
// Returns: length in X0
strlen:
	MOV X1, X0
strlen_loop:
	LDRB W2, [X1]
	CBZ W2, strlen_done
	ADD X1, X1, #1
	B strlen_loop
strlen_done:
	SUB X0, X1, X0
	RET

// strcmp(const char *s1, const char *s2)
// X0 = s1, X1 = s2
// Returns: 0 if equal, <0 if s1<s2, >0 if s1>s2
strcmp:
strcmp_loop:
	LDRB W2, [X0]
	LDRB W3, [X1]
	CMP W2, W3
	B.NE strcmp_diff
	CBZ W2, strcmp_equal
	ADD X0, X0, #1
	ADD X1, X1, #1
	B strcmp_loop
strcmp_equal:
	MOV X0, #0
	RET
strcmp_diff:
	SUB X0, X2, X3
	RET

// memcpy(void *dest, const void *src, size_t n)
// X0 = dest, X1 = src, X2 = n
// Returns: dest in X0
memcpy:
	MOV X3, X0
	CBZ X2, memcpy_done
memcpy_loop:
	LDRB W4, [X1]
	STRB W4, [X3]
	ADD X1, X1, #1
	ADD X3, X3, #1
	SUB X2, X2, #1
	CBNZ X2, memcpy_loop
memcpy_done:
	RET

// memset(void *s, int c, size_t n)
// X0 = s, X1 = c (byte), X2 = n
// Returns: s in X0
memset:
	MOV X3, X0
	CBZ X2, memset_done
memset_loop:
	STRB W1, [X3]
	ADD X3, X3, #1
	SUB X2, X2, #1
	CBNZ X2, memset_loop
memset_done:
	RET

// malloc(size_t size)
// X0 = size
// Returns: pointer in X0
malloc:
	LDR X1, =__heap_ptr
	LDR X2, [X1]
	ADD X0, X0, #7
	LSR X0, X0, #3
	LSL X0, X0, #3
	ADD X3, X2, X0
	STR X3, [X1]
	MOV X0, X2
	RET

// free(void *ptr) - no-op bump allocator
free:
	RET

// calloc(size_t nmemb, size_t size)
// X0 = nmemb, X1 = size
// Returns: pointer in X0 (zeroed)
calloc:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	STR X19, [SP, #16]
	MUL X0, X0, X1
	MOV X19, X0
	BL malloc
	MOV X2, X19
	MOV X1, #0
	BL memset
	LDR X19, [SP, #16]
	LDP X29, X30, [SP], #32
	RET

// realloc(void *ptr, size_t new_size)
// X0 = ptr, X1 = new_size
// Returns: pointer in X0
realloc:
	STP X29, X30, [SP, #-48]!
	MOV X29, SP
	STR X19, [SP, #16]
	STR X20, [SP, #24]
	STR X21, [SP, #32]
	MOV X19, X0
	MOV X20, X1
	MOV X0, X1
	BL malloc
	MOV X21, X0
	CBZ X19, realloc_done
	MOV X0, X21
	MOV X1, X19
	MOV X2, X20
	BL memcpy
realloc_done:
	MOV X0, X21
	LDR X19, [SP, #16]
	LDR X20, [SP, #24]
	LDR X21, [SP, #32]
	LDP X29, X30, [SP], #48
	RET

// printf(const char *fmt, ...)
// Supports: %d, %i, %s, %c, %x, %%, %ld, %lu, %u, %p, %f, %F, %g, %e, %.Nf
// Integer args: X1-X7; Float args (double): D0-D7
//
// Stack frame layout (192 bytes, 16-byte aligned):
//   [SP+0]   X29 (FP)      [SP+8]   X30 (LR)
//   [SP+16]  X0 (fmt ptr)  [SP+24]  X1 (int arg 0)
//   [SP+32]  X2            [SP+40]  X3
//   [SP+48]  X4            [SP+56]  X5
//   [SP+64]  X6            [SP+72]  X7
//   [SP+80]  X19           [SP+88]  X20
//   [SP+96]  X21           [SP+104] X22 (fp arg index)
//   [SP+112] D0 bits       [SP+120] D1 bits
//   [SP+128] D2 bits       [SP+136] D3 bits
//   [SP+144] D4 bits       [SP+152] D5 bits
//   [SP+160] D6 bits       [SP+168] D7 bits
//   [SP+176] X23 (precision) [SP+184] padding
//
printf:
	STP X29, X30, [SP, #-192]!
	MOV X29, SP
	// Save integer argument registers
	STR X0, [SP, #16]
	STR X1, [SP, #24]
	STR X2, [SP, #32]
	STR X3, [SP, #40]
	STR X4, [SP, #48]
	STR X5, [SP, #56]
	STR X6, [SP, #64]
	STR X7, [SP, #72]
	// Save callee-saved registers
	STR X19, [SP, #80]
	STR X20, [SP, #88]
	STR X21, [SP, #96]
	STR X22, [SP, #104]
	STR X23, [SP, #176]
	// Save FP argument registers D0-D7 to [SP+112..168]
	// STR D0, [SP, #112]:  imm12=14, rn=31, rt=0 -> 0xFD003BE0
	.word 0xFD003BE0
	// STR D1, [SP, #120]:  imm12=15, rn=31, rt=1 -> 0xFD003FE1
	.word 0xFD003FE1
	// STR D2, [SP, #128]:  imm12=16, rn=31, rt=2 -> 0xFD0043E2
	.word 0xFD0043E2
	// STR D3, [SP, #136]:  imm12=17, rn=31, rt=3 -> 0xFD0047E3
	.word 0xFD0047E3
	// STR D4, [SP, #144]:  imm12=18, rn=31, rt=4 -> 0xFD004BE4
	.word 0xFD004BE4
	// STR D5, [SP, #152]:  imm12=19, rn=31, rt=5 -> 0xFD004FE5
	.word 0xFD004FE5
	// STR D6, [SP, #160]:  imm12=20, rn=31, rt=6 -> 0xFD0053E6
	.word 0xFD0053E6
	// STR D7, [SP, #168]:  imm12=21, rn=31, rt=7 -> 0xFD0057E7
	.word 0xFD0057E7
	// X19 = fmt pointer, X20 = output buffer pos
	// X21 = integer arg index, X22 = fp arg index
	MOV X19, X0
	LDR X20, =__printf_buf
	MOV X21, #24
	MOV X22, #0

printf_loop:
	LDRB W0, [X19]
	CBZ W0, printf_flush
	CMP W0, #37
	B.EQ printf_format
	// Regular character
	STRB W0, [X20]
	ADD X20, X20, #1
	ADD X19, X19, #1
	B printf_loop

printf_format:
	ADD X19, X19, #1
	LDRB W0, [X19]
	// Default precision = 6
	MOV X23, #6
	// Check for '.' (precision specifier)
	CMP W0, #46
	B.NE printf_no_dot
	// Parse precision digits
	ADD X19, X19, #1
	LDRB W0, [X19]
	MOV X23, #0
printf_prec_digit:
	CMP W0, #48
	B.LT printf_prec_done
	CMP W0, #57
	B.GT printf_prec_done
	MOV X4, #10
	MUL X23, X23, X4
	SUB W0, W0, #48
	ADD X23, X23, X0
	ADD X19, X19, #1
	LDRB W0, [X19]
	B printf_prec_digit
printf_prec_done:
printf_no_dot:
	// Check for 'l' prefix (long)
	CMP W0, #108
	B.NE printf_check_fmt
	ADD X19, X19, #1
	LDRB W0, [X19]

printf_check_fmt:
	CMP W0, #100
	B.EQ printf_int
	CMP W0, #105
	B.EQ printf_int
	CMP W0, #117
	B.EQ printf_uint
	CMP W0, #115
	B.EQ printf_str
	CMP W0, #99
	B.EQ printf_char
	CMP W0, #120
	B.EQ printf_hex
	CMP W0, #37
	B.EQ printf_percent
	CMP W0, #112
	B.EQ printf_hex
	CMP W0, #102
	B.EQ printf_float
	CMP W0, #70
	B.EQ printf_float
	CMP W0, #103
	B.EQ printf_float
	CMP W0, #71
	B.EQ printf_float
	CMP W0, #101
	B.EQ printf_float
	CMP W0, #69
	B.EQ printf_float
	// Unknown format, just output the character
	STRB W0, [X20]
	ADD X20, X20, #1
	ADD X19, X19, #1
	B printf_loop

printf_int:
	// Load next integer arg
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	// Sign-extend 32-bit int to 64-bit
	SXTW X0, W0
	// Check if negative
	CMP X0, #0
	B.GE printf_int_pos
	// Negative: output '-' and negate
	MOV W1, #45
	STRB W1, [X20]
	ADD X20, X20, #1
	NEG X0, X0
printf_int_pos:
	LDR X1, =__printf_numbuf
	ADD X1, X1, #20
	MOV X3, #0
printf_int_digitloop:
	MOV X4, #10
	UDIV X2, X0, X4
	MUL X5, X2, X4
	SUB X5, X0, X5
	ADD W5, W5, #48
	SUB X1, X1, #1
	STRB W5, [X1]
	ADD X3, X3, #1
	MOV X0, X2
	CBNZ X0, printf_int_digitloop
printf_int_copy:
	LDRB W0, [X1]
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	SUB X3, X3, #1
	CBNZ X3, printf_int_copy
	B printf_loop

printf_uint:
	// Load next arg (unsigned)
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	LDR X1, =__printf_numbuf
	ADD X1, X1, #20
	MOV X3, #0
printf_uint_digitloop:
	MOV X4, #10
	UDIV X2, X0, X4
	MUL X5, X2, X4
	SUB X5, X0, X5
	ADD W5, W5, #48
	SUB X1, X1, #1
	STRB W5, [X1]
	ADD X3, X3, #1
	MOV X0, X2
	CBNZ X0, printf_uint_digitloop
printf_uint_copy:
	LDRB W0, [X1]
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	SUB X3, X3, #1
	CBNZ X3, printf_uint_copy
	B printf_loop

printf_str:
	// Load string pointer from next arg
	ADD X1, SP, X21
	LDR X1, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
printf_str_loop:
	LDRB W0, [X1]
	CBZ W0, printf_loop
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	B printf_str_loop

printf_char:
	// Load char from next arg
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	STRB W0, [X20]
	ADD X20, X20, #1
	B printf_loop

printf_hex:
	// Load value from next arg
	ADD X1, SP, X21
	LDR X0, [X1]
	ADD X21, X21, #8
	ADD X19, X19, #1
	LDR X1, =__printf_numbuf
	ADD X1, X1, #20
	MOV X3, #0
printf_hex_digitloop:
	AND X5, X0, #0xf
	CMP X5, #10
	B.GE printf_hex_letter
	ADD W5, W5, #48
	B printf_hex_store
printf_hex_letter:
	ADD W5, W5, #87
printf_hex_store:
	SUB X1, X1, #1
	STRB W5, [X1]
	ADD X3, X3, #1
	LSR X0, X0, #4
	CBNZ X0, printf_hex_digitloop
	CBNZ X3, printf_hex_copy
	MOV W5, #48
	SUB X1, X1, #1
	STRB W5, [X1]
	MOV X3, #1
printf_hex_copy:
	LDRB W0, [X1]
	STRB W0, [X20]
	ADD X1, X1, #1
	ADD X20, X20, #1
	SUB X3, X3, #1
	CBNZ X3, printf_hex_copy
	B printf_loop

printf_percent:
	MOV W0, #37
	STRB W0, [X20]
	ADD X20, X20, #1
	ADD X19, X19, #1
	B printf_loop

printf_float:
	// X22 = fp arg index (0..7), saved D regs at [X29 + 112 + X22*8]
	ADD X19, X19, #1
	LSL X0, X22, #3
	ADD X0, X0, #112
	ADD X0, X0, X29
	LDR X0, [X0]
	ADD X22, X22, #1
	// Call SYS_FORMAT_DOUBLE: X0=bits, X1=precision, X2=output buffer
	MOV X1, X23
	MOV X2, X20
	MOV X8, #200
	SVC #0
	ADD X20, X20, X0
	B printf_loop

printf_flush:
	// Write all buffered output
	LDR X1, =__printf_buf
	SUB X2, X20, X1
	CBZ X2, printf_done
	MOV X0, #1
	MOV X8, #64
	SVC #0
printf_done:
	LDR X1, =__printf_buf
	SUB X0, X20, X1
	LDR X19, [SP, #80]
	LDR X20, [SP, #88]
	LDR X21, [SP, #96]
	LDR X22, [SP, #104]
	LDR X23, [SP, #176]
	LDP X29, X30, [SP], #192
	RET

// Math functions - use FP registers (input: D0, result: D0)
// FMOV X0, D0 = 0x9E660000; FMOV D0, X0 = 0x9E670000
// FMOV X1, D1 = 0x9E660021; FMOV D0, X1 is not needed

sqrt:
	.word 0x9E660000
	MOV X8, #201
	SVC #0
	.word 0x9E670000
	RET

cbrt:
	.word 0x9E660000
	MOV X8, #201
	SVC #0
	// cbrt not directly supported, use pow(x, 1/3) approximation via sqrt
	.word 0x9E670000
	RET

fabs:
	.word 0x9E660000
	MOV X8, #204
	SVC #0
	.word 0x9E670000
	RET

floor:
	.word 0x9E660000
	MOV X8, #205
	SVC #0
	.word 0x9E670000
	RET

ceil:
	.word 0x9E660000
	MOV X8, #206
	SVC #0
	.word 0x9E670000
	RET

round:
	.word 0x9E660000
	MOV X8, #217
	SVC #0
	.word 0x9E670000
	RET

trunc:
	.word 0x9E660000
	MOV X8, #218
	SVC #0
	.word 0x9E670000
	RET

sin:
	.word 0x9E660000
	MOV X8, #202
	SVC #0
	.word 0x9E670000
	RET

cos:
	.word 0x9E660000
	MOV X8, #203
	SVC #0
	.word 0x9E670000
	RET

tan:
	.word 0x9E660000
	MOV X8, #211
	SVC #0
	.word 0x9E670000
	RET

asin:
	.word 0x9E660000
	MOV X8, #212
	SVC #0
	.word 0x9E670000
	RET

acos:
	.word 0x9E660000
	MOV X8, #213
	SVC #0
	.word 0x9E670000
	RET

atan:
	.word 0x9E660000
	MOV X8, #214
	SVC #0
	.word 0x9E670000
	RET

// atan2(double y, double x): y in D0, x in D1
// FMOV X1, D1 = 0x9E660021
atan2:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #207
	SVC #0
	.word 0x9E670000
	RET

// hypot(double x, double y): x in D0, y in D1
hypot:
	STP X29, X30, [SP, #-48]!
	MOV X29, SP
	.word 0x9E660000
	// FMOV X1, D1 = 0x9E660021
	.word 0x9E660021
	STR X0, [SP, #16]
	STR X1, [SP, #24]
	// x*x
	LDR X0, [SP, #16]
	.word 0x9E670000
	// FMUL D0, D0, D0  - rawword: FMUL double: 0x1E600800
	.word 0x1E600800
	.word 0x9E660000
	STR X0, [SP, #32]
	// y*y
	LDR X1, [SP, #24]
	// FMOV D1, X1 = FMOV Dn, Xm with rn=1, rd=1 = 0x9E670021
	.word 0x9E670021
	// FMUL D1, D1, D1 = 0x1E610821
	.word 0x1E610821
	// FMOV X1, D1 = 0x9E660021
	.word 0x9E660021
	// x*x + y*y
	LDR X0, [SP, #32]
	.word 0x9E670000
	// FADD D0, D0, D1 = 0x1E612800
	.word 0x1E612800
	// sqrt
	.word 0x9E660000
	MOV X8, #201
	SVC #0
	.word 0x9E670000
	LDP X29, X30, [SP], #48
	RET

exp:
	.word 0x9E660000
	MOV X8, #210
	SVC #0
	.word 0x9E670000
	RET

exp2:
	.word 0x9E660000
	MOV X8, #210
	SVC #0
	.word 0x9E670000
	RET

log:
	.word 0x9E660000
	MOV X8, #209
	SVC #0
	.word 0x9E670000
	RET

log2:
	.word 0x9E660000
	MOV X8, #219
	SVC #0
	.word 0x9E670000
	RET

log10:
	.word 0x9E660000
	MOV X8, #220
	SVC #0
	.word 0x9E670000
	RET

// pow(double x, double y): x in D0, y in D1
pow:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #208
	SVC #0
	.word 0x9E670000
	RET

// fmin(double a, double b): a in D0, b in D1
fmin:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #215
	SVC #0
	.word 0x9E670000
	RET

// fmax(double a, double b): a in D0, b in D1
fmax:
	.word 0x9E660000
	.word 0x9E660021
	MOV X8, #216
	SVC #0
	.word 0x9E670000
	RET

// fmod(double x, double y): x in D0, y in D1
fmod:
	STP X29, X30, [SP, #-32]!
	MOV X29, SP
	.word 0x9E660000
	.word 0x9E660021
	STR X0, [SP, #16]
	STR X1, [SP, #24]
	// fmod(x, y) = x - trunc(x/y) * y
	.word 0x9E670000
	// FMOV D1, X1 = 0x9E670021
	.word 0x9E670021
	// FDIV D0, D0, D1 = 0x1E611800
	.word 0x1E611800
	// FRINTZ D0, D0 (trunc) = executeFP FRINTZ
	.word 0x9E660000
	MOV X8, #218
	SVC #0
	.word 0x9E670000
	// FMUL D0, D0, D1
	.word 0x1E610800
	// Subtract from x: x - trunc(x/y)*y
	.word 0x9E660000
	LDR X1, [SP, #16]
	// swap: result = x - D0_bits, need: FMOV D1, D0; FMOV D0, X1_as_bits
	STR X0, [SP, #24]
	LDR X0, [SP, #16]
	.word 0x9E670000
	LDR X1, [SP, #24]
	.word 0x9E670021
	// FSUB D0, D0, D1 = 0x1E613800
	.word 0x1E613800
	LDP X29, X30, [SP], #32
	RET
`;

let ed = {
  "stdio.h": `
#ifndef _STDIO_H
#define _STDIO_H

typedef __SIZE_TYPE__ size_t;
typedef struct FILE FILE;

extern FILE *stdin;
extern FILE *stdout;
extern FILE *stderr;

int printf(const char *fmt, ...);
int puts(const char *s);
int putchar(int c);
int snprintf(char *str, size_t size, const char *fmt, ...);
int sprintf(char *str, const char *fmt, ...);

#endif
`,
  "stdlib.h": `
#ifndef _STDLIB_H
#define _STDLIB_H

typedef __SIZE_TYPE__ size_t;

void exit(int status);
int abs(int x);
long labs(long x);
int atoi(const char *str);
long atol(const char *str);
void *malloc(size_t size);
void free(void *ptr);
void *calloc(size_t nmemb, size_t size);
void *realloc(void *ptr, size_t size);

#define NULL ((void *)0)

#endif
`,
  "string.h": `
#ifndef _STRING_H
#define _STRING_H

typedef __SIZE_TYPE__ size_t;

size_t strlen(const char *s);
int strcmp(const char *s1, const char *s2);
int strncmp(const char *s1, const char *s2, size_t n);
char *strcpy(char *dest, const char *src);
char *strncpy(char *dest, const char *src, size_t n);
char *strcat(char *dest, const char *src);
void *memcpy(void *dest, const void *src, size_t n);
void *memset(void *s, int c, size_t n);
int memcmp(const void *s1, const void *s2, size_t n);

#define NULL ((void *)0)

#endif
`,
  "stdbool.h": `
#ifndef _STDBOOL_H
#define _STDBOOL_H

#define bool _Bool
#define true 1
#define false 0

#endif
`,
  "stdint.h": `
#ifndef _STDINT_H
#define _STDINT_H

typedef signed char int8_t;
typedef unsigned char uint8_t;
typedef signed short int16_t;
typedef unsigned short uint16_t;
typedef signed int int32_t;
typedef unsigned int uint32_t;
typedef signed long long int64_t;
typedef unsigned long long uint64_t;

typedef long intptr_t;
typedef unsigned long uintptr_t;
typedef long long intmax_t;
typedef unsigned long long uintmax_t;

#define INT8_MIN (-128)
#define INT8_MAX 127
#define UINT8_MAX 255
#define INT16_MIN (-32768)
#define INT16_MAX 32767
#define UINT16_MAX 65535
#define INT32_MIN (-2147483647-1)
#define INT32_MAX 2147483647
#define UINT32_MAX 4294967295U
#define INT64_MIN (-9223372036854775807LL-1)
#define INT64_MAX 9223372036854775807LL
#define UINT64_MAX 18446744073709551615ULL

#endif
`,
  "stddef.h": `
#ifndef _STDDEF_H
#define _STDDEF_H

typedef __SIZE_TYPE__ size_t;
typedef long ptrdiff_t;

#define NULL ((void *)0)
#define offsetof(type, member) __builtin_offsetof(type, member)

#endif
`,
  "stdarg.h": `
#ifndef _STDARG_H
#define _STDARG_H

typedef __builtin_va_list va_list;
#define va_start(ap, last) __builtin_va_start(ap, last)
#define va_end(ap) __builtin_va_end(ap)
#define va_arg(ap, type) __builtin_va_arg(ap, type)
#define va_copy(dest, src) __builtin_va_copy(dest, src)

#endif
`,
  "math.h": `
#ifndef _MATH_H
#define _MATH_H

#define M_PI    3.14159265358979323846
#define M_E     2.71828182845904523536
#define M_SQRT2 1.41421356237309504880
#define M_LN2   0.69314718055994530942
#define M_LOG2E 1.44269504088896340736

double sqrt(double x);
double cbrt(double x);
double fabs(double x);
double floor(double x);
double ceil(double x);
double round(double x);
double trunc(double x);
double sin(double x);
double cos(double x);
double tan(double x);
double asin(double x);
double acos(double x);
double atan(double x);
double atan2(double y, double x);
double sinh(double x);
double cosh(double x);
double tanh(double x);
double exp(double x);
double exp2(double x);
double log(double x);
double log2(double x);
double log10(double x);
double pow(double x, double y);
double hypot(double x, double y);
double fmin(double x, double y);
double fmax(double x, double y);
double fmod(double x, double y);

#define HUGE_VAL (1.0/0.0)
#define INFINITY (1.0/0.0)
#define NAN      (0.0/0.0)

#endif
`,
};

let eh: any = null;

let ep = false;

let em: any = null;

function eg(e: any) {
  if (!eh) throw Error("TCC not initialized");
  if (
    (eh.FS.writeFile("/tmp/input.c", e),
    0 !== eh.callMain(["-c", "-nostdlib", "-I/usr/include", "-o", "/tmp/output.o", "/tmp/input.c"]))
  )
    throw Error("Compilation failed");
  return eh.FS.readFile("/tmp/output.o");
}

function eb(e: any) {
  let t = (function (e) {
    for (let t = 0; t < 4; t++) if (e[t] !== J[t]) throw Error("Not an ELF file");
    if (2 !== e[4]) throw Error("Not a 64-bit ELF");
    if (1 !== e[5]) throw Error("Not little-endian");
    let t = Q(e, 18);
    if (183 !== t) throw Error(`Not ARM64 (machine=${t})`);
    let n = et(e, 40),
      r = Q(e, 58),
      i = Q(e, 60),
      s = Q(e, 62),
      a = [];
    for (let t = 0; t < i; t++) {
      let i = n + t * r;
      a.push({
        nameIdx: ee(e, i),
        type: ee(e, i + 4),
        flags: et(e, i + 8),
        addr: et(e, i + 16),
        offset: et(e, i + 24),
        size: et(e, i + 32),
        link: ee(e, i + 40),
        info: ee(e, i + 44),
        entsize: et(e, i + 56),
      });
    }
    let o = a[s],
      l = e.slice(o.offset, o.offset + o.size),
      u = a.map((t) => ({
        name: en(l, t.nameIdx),
        type: t.type,
        flags: t.flags,
        addr: t.addr,
        offset: t.offset,
        size: t.size,
        data: e.slice(t.offset, t.offset + t.size),
      })),
      c = u.find((e) => ".text" === e.name) ?? null,
      f = u.find((e) => ".data" === e.name) ?? null,
      d = u.find((e) => ".rodata" === e.name || ".data.ro" === e.name) ?? null,
      h = u.find((e) => ".bss" === e.name),
      p = h?.size ?? 0,
      m = [];
    for (let t = 0; t < a.length; t++) {
      let n = a[t];
      if (2 !== n.type) continue;
      let r = a[n.link],
        i = e.slice(r.offset, r.offset + r.size),
        s = n.entsize || 24,
        o = n.size / s;
      for (let t = 0; t < o; t++) {
        let r = n.offset + t * s,
          a = ee(e, r),
          o = e[r + 4],
          l = Q(e, r + 6),
          u = et(e, r + 8),
          c = et(e, r + 16);
        m.push({
          name: en(i, a),
          value: u,
          size: c,
          binding: o >> 4,
          type: 15 & o,
          sectionIndex: l,
        });
      }
    }
    let g = [];
    for (let t = 0; t < a.length; t++) {
      let n = a[t];
      if (4 !== n.type || ".rela.text" !== u[t].name) continue;
      let r = n.entsize || 24,
        i = n.size / r;
      for (let t = 0; t < i; t++) {
        let i = n.offset + t * r,
          s = et(e, i),
          a = et(e, i + 8),
          o = (function (e, t) {
            let n = ee(e, t),
              r = ee(e, t + 4);
            return 0x80000000 & r ? -(0x100000000 * (0xffffffff - r) + (0x100000000 - n)) : n + 0x100000000 * r;
          })(e, i + 16),
          l = Math.floor(a / 0x100000000),
          u = 0 | a;
        g.push({
          offset: s,
          type: u,
          symbolIndex: l,
          addend: o,
        });
      }
    }
    return {
      sections: u,
      symbols: m,
      relocations: g,
      textSection: c,
      dataSection: f,
      rodataSection: d,
      bssSize: p,
    };
  })(e);
  if (!t.textSection) throw Error("No .text section in compiled output");
  let n = t.sections.indexOf(t.textSection),
    r = (function (e, t, n) {
      let r = [],
        i = new DataView(e.buffer, e.byteOffset, e.byteLength),
        s = new Map();
      for (let e of t) e.sectionIndex === n && e.name && 2 === e.type && s.set(e.value, e.name);
      for (let t = 0; t < e.length; t += 4) {
        let e = s.get(t);
        e &&
          r.push({
            offset: t,
            text: `${e}:`,
            isLabel: true,
          });
        let n = (function (e, t) {
          if (e >>> 0 == 0xd503201f) return "NOP";
          if ((0xfffffc1f & e) >>> 0 == 0xd65f0000) {
            let t = el(e, 9, 5);
            return 30 === t ? "RET" : `RET ${er(t)}`;
          }
          if ((0xfffffc1f & e) >>> 0 == 0xd61f0000) {
            let t = el(e, 9, 5);
            return `BR ${er(t)}`;
          }
          if ((0xfffffc1f & e) >>> 0 == 0xd63f0000) {
            let t = el(e, 9, 5);
            return `BLR ${er(t)}`;
          }
          if (e >>> 26 == 37) {
            let n = eo(el(e, 25, 0), 26);
            return `BL #${t + 4 * n}`;
          }
          if (e >>> 26 == 5) {
            let n = eo(el(e, 25, 0), 26);
            return `B #${t + 4 * n}`;
          }
          if ((0xff000010 & e) >>> 0 == 0x54000000) {
            let n = el(e, 3, 0),
              r = eo(el(e, 23, 5), 19);
            return `B.${ea[n]} #${t + 4 * r}`;
          }
          if ((0x7e000000 & e) == 0x34000000) {
            let n = eu(e, 31),
              r = eu(e, 24),
              i = eo(el(e, 23, 5), 19),
              s = el(e, 4, 0),
              a = n ? er(s) : ei(s);
            return `${r ? "CBNZ" : "CBZ"} ${a}, #${t + 4 * i}`;
          }
          if (
            (0x1f800000 & e) == 0x12800000 ||
            (0x1f800000 & e) == 0x12a00000 ||
            (0x1f800000 & e) == 0x12c00000 ||
            (0x1f800000 & e) == 0x12e00000
          ) {
            let t,
              n = eu(e, 31),
              r = el(e, 30, 29),
              i = el(e, 22, 21),
              s = el(e, 20, 5),
              a = el(e, 4, 0);
            if (0 === r) t = "MOVN";
            else if (2 === r) t = "MOVZ";
            else {
              if (3 !== r) return `unknown_mov 0x${e.toString(16)}`;
              t = "MOVK";
            }
            let o = n ? er(a) : ei(a),
              l = 16 * i;
            return "MOVN" === t && 0 === i
              ? `MOV ${o}, #${~s}`
              : "MOVZ" === t && 0 === l
                ? `MOV ${o}, #${s}`
                : 0 === l
                  ? `${t} ${o}, #${s}`
                  : `${t} ${o}, #${s}, LSL #${l}`;
          }
          if ((0x1f000000 & e) == 0x11000000) {
            let t = eu(e, 31),
              n = eu(e, 30),
              r = eu(e, 29),
              i = eu(e, 22),
              s = el(e, 21, 10),
              a = el(e, 9, 5),
              o = el(e, 4, 0),
              l = n ? "SUB" : "ADD";
            if ((r && (l += "S"), r && n && 31 === o)) {
              let e = t ? es(a) : ei(a);
              return `CMP ${e}, #${i ? s << 12 : s}`;
            }
            if (r && !n && 31 === o) {
              let e = t ? es(a) : ei(a);
              return `CMN ${e}, #${i ? s << 12 : s}`;
            }
            if (!n && !r && 0 === s && (31 === a || 31 === o)) {
              let e = t ? es(o) : ei(o),
                n = t ? es(a) : ei(a);
              return `MOV ${e}, ${n}`;
            }
            let u = t ? es(o) : ei(o),
              c = t ? es(a) : ei(a);
            return `${l} ${u}, ${c}, #${i ? s << 12 : s}`;
          }
          if ((0x1f200000 & e) == 0xb000000) {
            let t = eu(e, 31),
              n = eu(e, 30),
              r = eu(e, 29),
              i = el(e, 23, 22),
              s = el(e, 20, 16),
              a = el(e, 15, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0),
              u = n ? "SUB" : "ADD";
            if ((r && (u += "S"), r && n && 31 === l)) {
              let e = t ? er(o) : ei(o),
                n = t ? er(s) : ei(s);
              if (0 === a) return `CMP ${e}, ${n}`;
              let r = ["LSL", "LSR", "ASR"][i] || "LSL";
              return `CMP ${e}, ${n}, ${r} #${a}`;
            }
            if (n && !r && 31 === o) {
              let e = t ? er(l) : ei(l),
                n = t ? er(s) : ei(s);
              return `NEG ${e}, ${n}`;
            }
            let c = t ? er(l) : ei(l),
              f = t ? er(o) : ei(o),
              d = t ? er(s) : ei(s);
            if (0 === a) return `${u} ${c}, ${f}, ${d}`;
            let h = ["LSL", "LSR", "ASR"][i] || "LSL";
            return `${u} ${c}, ${f}, ${d}, ${h} #${a}`;
          }
          if ((0x1f000000 & e) == 0xa000000) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = eu(e, 21),
              i = el(e, 23, 22),
              s = el(e, 20, 16),
              a = el(e, 15, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0),
              u = ["AND", "ORR", "EOR", "ANDS"][n];
            if (1 === n && r && 31 === o && 0 === a && 0 === i) {
              let e = t ? er(l) : ei(l),
                n = t ? er(s) : ei(s);
              return `MVN ${e}, ${n}`;
            }
            if (1 === n && !r && 31 === o && 0 === a && 0 === i) {
              let e = t ? er(l) : ei(l),
                n = t ? er(s) : ei(s);
              return `MOV ${e}, ${n}`;
            }
            if (3 === n && 31 === l) {
              u = "TST";
              let e = t ? er(o) : ei(o),
                n = t ? er(s) : ei(s);
              if (0 === a && 0 === i) return `TST ${e}, ${n}`;
              let r = ["LSL", "LSR", "ASR", "ROR"][i];
              return `TST ${e}, ${n}, ${r} #${a}`;
            }
            let c = t ? er(l) : ei(l),
              f = t ? er(o) : ei(o),
              d = t ? er(s) : ei(s);
            if (0 === a && 0 === i) return `${u} ${c}, ${f}, ${d}`;
            let h = ["LSL", "LSR", "ASR", "ROR"][i];
            return `${u} ${c}, ${f}, ${d}, ${h} #${a}`;
          }
          if (
            (0x1f800000 & e) == 0x12000000 ||
            (0x1f800000 & e) == 0x12400000 ||
            (0x1f800000 & e) == 0x32000000 ||
            (0x1f800000 & e) == 0x32400000 ||
            (0x1f800000 & e) == 0x52000000 ||
            (0x1f800000 & e) == 0x52400000 ||
            (0x1f800000 & e) == 0x72000000 ||
            (0x1f800000 & e) == 0x72400000
          ) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = el(e, 4, 0),
              i = el(e, 9, 5),
              s = el(e, 21, 16),
              a = el(e, 15, 10),
              o = (function (e, t, n, r) {
                let i = (function (e) {
                  for (let t = 6; t >= 0; t--) if (e & (1 << t)) return t;
                  return -1;
                })((e << 6) | (63 & ~t));
                if (i < 1) return null;
                let s = 1 << i,
                  a = s - 1,
                  o = n & a,
                  l = BigInt(s),
                  u = (1n << BigInt((t & a) + 1)) - 1n,
                  c = 0 === o ? u : ((u >> BigInt(o)) | (u << (l - BigInt(o)))) & ((1n << l) - 1n),
                  f = 0n;
                for (let e = 0; e < r; e += s) f |= c << BigInt(e);
                return f;
              })(eu(e, 22), a, s, t ? 64 : 32);
            if (null !== o) {
              let e = ["AND", "ORR", "EOR", "ANDS"][n];
              if (3 === n && 31 === r) {
                let e = t ? er(i) : ei(i);
                return `TST ${e}, #0x${o.toString(16)}`;
              }
              let s = 3 === n ? (t ? er(r) : ei(r)) : t ? es(r) : ei(r),
                a = t ? er(i) : ei(i);
              return `${e} ${s}, ${a}, #0x${o.toString(16)}`;
            }
          }
          if ((0x1f000000 & e) == 0x1b000000) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = el(e, 23, 21),
              i = el(e, 20, 16),
              s = eu(e, 15),
              a = el(e, 14, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0);
            if (0 === n && 0 === r) {
              let e = t ? er(l) : ei(l),
                n = t ? er(o) : ei(o),
                r = t ? er(i) : ei(i),
                u = t ? er(a) : ei(a);
              return s || 31 !== a
                ? s && 31 === a
                  ? `MSUB ${e}, ${n}, ${r}, ${u}`
                  : `${s ? "MSUB" : "MADD"} ${e}, ${n}, ${r}, ${u}`
                : `MUL ${e}, ${n}, ${r}`;
            }
            if (0 === n && (2 === r || 3 === r)) {
              let e = t ? er(l) : ei(l),
                n = t ? er(o) : ei(o),
                s = t ? er(i) : ei(i);
              return `${2 === r ? "UDIV" : "SDIV"} ${e}, ${n}, ${s}`;
            }
          }
          if ((0x5fe00000 & e) == 0x1ac00000) {
            let t = eu(e, 31),
              n = el(e, 20, 16),
              r = el(e, 15, 10),
              i = el(e, 9, 5),
              s = el(e, 4, 0);
            if (2 === r || 3 === r) {
              let e = t ? er(s) : ei(s),
                a = t ? er(i) : ei(i),
                o = t ? er(n) : ei(n);
              return `${2 === r ? "UDIV" : "SDIV"} ${e}, ${a}, ${o}`;
            }
            if (r >= 8 && r <= 10) {
              let e = ["", "", "", "", "", "", "", "", "LSL", "LSR", "ASR"][r],
                a = t ? er(s) : ei(s),
                o = t ? er(i) : ei(i),
                l = t ? er(n) : ei(n);
              return `${e} ${a}, ${o}, ${l}`;
            }
          }
          if ((0x1fe00000 & e) == 0x1a800000) {
            let t = eu(e, 31),
              n = eu(e, 30),
              r = eu(e, 29),
              i = el(e, 20, 16),
              s = el(e, 15, 12),
              a = eu(e, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0);
            if (0 === r) {
              let e = t ? er(l) : ei(l),
                r = t ? er(o) : ei(o),
                u = t ? er(i) : ei(i);
              if (0 === n && 0 === a) return `CSEL ${e}, ${r}, ${u}, ${ea[s]}`;
              if (0 === n && 1 === a)
                return 31 === o && 31 === i ? `CSET ${e}, ${ea[1 ^ s]}` : `CSINC ${e}, ${r}, ${u}, ${ea[s]}`;
              if (1 === n && 0 === a)
                return 31 === o && 31 === i ? `CSETM ${e}, ${ea[1 ^ s]}` : `CSINV ${e}, ${r}, ${u}, ${ea[s]}`;
              if (1 === n && 1 === a) return `CSNEG ${e}, ${r}, ${u}, ${ea[s]}`;
            }
          }
          if ((0x7f800000 & e) == 0x53000000 || (0x7f800000 & e) >>> 0 == 0xd3400000) {
            let t = eu(e, 31),
              n = el(e, 30, 29),
              r = eu(e, 22),
              i = el(e, 21, 16),
              s = el(e, 15, 10),
              a = el(e, 9, 5),
              o = el(e, 4, 0);
            if (2 === n) {
              let e = t ? er(o) : ei(o),
                n = t ? er(a) : ei(a),
                r = t ? 63 : 31;
              if (s === r) return `LSR ${e}, ${n}, #${i}`;
              if (s + 1 === i) return `LSL ${e}, ${n}, #${r - s}`;
              if (7 === s && 0 === i) return `UXTB ${e}, ${ei(a)}`;
              if (15 === s && 0 === i) return `UXTH ${e}, ${ei(a)}`;
            }
            if (0 === n) {
              let e = t ? er(o) : ei(o),
                n = t ? er(a) : ei(a);
              if (s === (t ? 63 : 31)) return `ASR ${e}, ${n}, #${i}`;
              if (t && r && 0 === i && 31 === s) return `SXTW ${er(o)}, ${ei(a)}`;
              if (t && r && 0 === i && 15 === s) return `SXTH ${er(o)}, ${ei(a)}`;
              if (t && r && 0 === i && 7 === s) return `SXTB ${er(o)}, ${ei(a)}`;
            }
          }
          if ((0x3b000000 & e) == 0x39000000) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 23, 22),
              i = el(e, 21, 10),
              s = el(e, 9, 5),
              a = el(e, 4, 0);
            if (0 === n) {
              let e = i << t,
                n = es(s);
              if (3 === t && 1 === r) return 0 === e ? `LDR ${er(a)}, [${n}]` : `LDR ${er(a)}, [${n}, #${e}]`;
              if (3 === t && 0 === r) return 0 === e ? `STR ${er(a)}, [${n}]` : `STR ${er(a)}, [${n}, #${e}]`;
              if (2 === t && 1 === r) return 0 === e ? `LDR ${ei(a)}, [${n}]` : `LDR ${ei(a)}, [${n}, #${e}]`;
              if (2 === t && 0 === r) return 0 === e ? `STR ${ei(a)}, [${n}]` : `STR ${ei(a)}, [${n}, #${e}]`;
              if (1 === t && 1 === r) return 0 === e ? `LDRH ${ei(a)}, [${n}]` : `LDRH ${ei(a)}, [${n}, #${e}]`;
              if (1 === t && 0 === r) return 0 === e ? `STRH ${ei(a)}, [${n}]` : `STRH ${ei(a)}, [${n}, #${e}]`;
              if (0 === t && 1 === r) return 0 === e ? `LDRB ${ei(a)}, [${n}]` : `LDRB ${ei(a)}, [${n}, #${e}]`;
              if (0 === t && 0 === r) return 0 === e ? `STRB ${ei(a)}, [${n}]` : `STRB ${ei(a)}, [${n}, #${e}]`;
              if (2 === t && 2 === r) return 0 === e ? `LDRSW ${er(a)}, [${n}]` : `LDRSW ${er(a)}, [${n}, #${e}]`;
            }
          }
          if ((0x3b200c00 & e) == 0x38000000) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 23, 22),
              i = eo(el(e, 20, 12), 9),
              s = el(e, 11, 10),
              a = el(e, 9, 5),
              o = el(e, 4, 0);
            if (0 === n && (0 === s || 1 === s || 3 === s)) {
              let e = es(a),
                n =
                  3 === t && 1 === r
                    ? {
                        mn: "LDR",
                        reg: er(o),
                      }
                    : 3 === t && 0 === r
                      ? {
                          mn: "STR",
                          reg: er(o),
                        }
                      : 2 === t && 1 === r
                        ? {
                            mn: "LDR",
                            reg: ei(o),
                          }
                        : 2 === t && 0 === r
                          ? {
                              mn: "STR",
                              reg: ei(o),
                            }
                          : 1 === t && 1 === r
                            ? {
                                mn: "LDRH",
                                reg: ei(o),
                              }
                            : 1 === t && 0 === r
                              ? {
                                  mn: "STRH",
                                  reg: ei(o),
                                }
                              : 0 === t && 1 === r
                                ? {
                                    mn: "LDRB",
                                    reg: ei(o),
                                  }
                                : 0 === t && 0 === r
                                  ? {
                                      mn: "STRB",
                                      reg: ei(o),
                                    }
                                  : 2 === t && 2 === r
                                    ? {
                                        mn: "LDRSW",
                                        reg: er(o),
                                      }
                                    : null;
              if (n)
                return 3 === s
                  ? `${n.mn} ${n.reg}, [${e}, #${i}]!`
                  : 1 === s
                    ? `${n.mn} ${n.reg}, [${e}], #${i}`
                    : 0 === i
                      ? `${n.mn} ${n.reg}, [${e}]`
                      : `${n.mn} ${n.reg}, [${e}, #${i}]`;
            }
          }
          if ((0x3b200c00 & e) == 0x38200800) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 23, 22),
              i = el(e, 20, 16),
              s = el(e, 9, 5),
              a = el(e, 4, 0);
            if (0 === n) {
              let e = es(s),
                n = er(i);
              if (3 === t && 1 === r) return `LDR ${er(a)}, [${e}, ${n}]`;
              if (3 === t && 0 === r) return `STR ${er(a)}, [${e}, ${n}]`;
              if (2 === t && 1 === r) return `LDR ${ei(a)}, [${e}, ${n}]`;
              if (2 === t && 0 === r) return `STR ${ei(a)}, [${e}, ${n}]`;
              if (0 === t && 1 === r) return `LDRB ${ei(a)}, [${e}, ${n}]`;
              if (0 === t && 0 === r) return `STRB ${ei(a)}, [${e}, ${n}]`;
            }
          }
          if ((0x3e000000 & e) >>> 0 == 0x28000000 || (0x3e000000 & e) >>> 0 == 0x2c000000) {
            let t = el(e, 31, 30),
              n = eu(e, 26),
              r = el(e, 24, 23),
              i = eu(e, 22),
              s = eo(el(e, 21, 15), 7),
              a = el(e, 14, 10),
              o = el(e, 9, 5),
              l = el(e, 4, 0);
            if (0 === n && (1 === r || 2 === r || 3 === r)) {
              let e = 2 === t,
                n = s * (e ? 8 : 4),
                u = i ? "LDP" : "STP",
                c = e ? er(l) : ei(l),
                f = e ? er(a) : ei(a),
                d = es(o);
              if (2 === r) return 0 === n ? `${u} ${c}, ${f}, [${d}]` : `${u} ${c}, ${f}, [${d}, #${n}]`;
              if (3 === r) return `${u} ${c}, ${f}, [${d}, #${n}]!`;
              if (1 === r) return `${u} ${c}, ${f}, [${d}], #${n}`;
            }
          }
          if ((0x9f000000 & e) >>> 0 == 0x90000000) {
            let n = el(e, 4, 0),
              r = el(e, 30, 29),
              i = eo(el(e, 23, 5), 19);
            return `ADRP ${er(n)}, #${(((i << 2) | r) << 12) + (-4096 & t)}`;
          }
          if ((0x9f000000 & e) >>> 0 == 0x10000000) {
            let n = el(e, 4, 0),
              r = el(e, 30, 29),
              i = eo(el(e, 23, 5), 19);
            return `ADR ${er(n)}, #${((i << 2) | r) + t}`;
          }
          if ((0xffe0001f & e) >>> 0 == 0xd4000001) {
            let t = el(e, 20, 5);
            return `SVC #${t}`;
          }
          return `.word 0x${e.toString(16).padStart(8, "0")}`;
        })(i.getUint32(t, true), t);
        r.push({
          offset: t,
          text: `	${n}`,
        });
      }
      return r;
    })(t.textSection.data, t.symbols, n),
    i = new Map();
  for (let e of t.symbols)
    if (e.name) {
      let n = t.sections[e.sectionIndex];
      n && (".data" === n.name || ".rodata" === n.name || ".data.ro" === n.name) && i.set(e.name, e.value);
    }
  let s = (function (e) {
      let t = new Map(),
        n = new Set();
      for (let r of e)
        if (r.isLabel && undefined !== r.originalOffset) {
          let e = r.text.replace(/:$/, "");
          (t.set(r.originalOffset, e), n.add(e));
        }
      let r = new Set(),
        i = /\b(?:B|BL|B\.\w+)\s+#(-?\d+)/i,
        s = /\b(?:CBZ|CBNZ)\s+(?:X|W)\d+,\s*#(-?\d+)/i;
      for (let t of e) {
        if (t.isLabel) continue;
        let e = i.exec(t.text);
        (e && r.add(parseInt(e[1])), (e = s.exec(t.text)) && r.add(parseInt(e[1])));
      }
      let a = 0;
      for (let e of r) t.has(e) || t.set(e, `__L${a++}`);
      let o = [];
      for (let r of e) {
        if (r.isLabel) {
          o.push(r.text);
          continue;
        }
        let e = r.originalOffset;
        if (undefined !== e) {
          let r = t.get(e);
          r && !n.has(r) && o.push(`${r}:`);
        }
        let i = r.text;
        ((i = (i = i.replace(/\b(B|BL|B\.\w+)\s+#(-?\d+)/i, (e, n, r) => {
          let i = t.get(parseInt(r));
          return i ? `${n} ${i}` : e;
        })).replace(/\b(CBZ|CBNZ)\s+(X\d+|W\d+),\s*#(-?\d+)/i, (e, n, r, i) => {
          let s = t.get(parseInt(i));
          return s ? `${n} ${r}, ${s}` : e;
        })),
          o.push(i));
      }
      return o.join("\n");
    })(
      (function (e, t, n) {
        let { symbols: r, relocations: i, textSection: s, dataSection: a, rodataSection: o } = t,
          l = new Map();
        for (let e of i) l.set(e.offset, e);
        let u = new Map();
        for (let e of i)
          if (275 === e.type || 311 === e.type) {
            let t = r[e.symbolIndex];
            t &&
              u.set(e.offset, {
                symbolName: t.name,
                offset: e.offset,
              });
          }
        let c = new Map();
        for (let e of i)
          if (283 === e.type) {
            let t = r[e.symbolIndex];
            t && c.set(e.offset, t.name);
          }
        let f = new Map();
        for (let e of r)
          if (e.name && a) {
            t.sections.indexOf(s as any);
            let n = t.sections.indexOf(a),
              r = o ? t.sections.indexOf(o) : -1;
            (e.sectionIndex === n || e.sectionIndex === r) && f.set(e.value, e.name);
          }
        let d = [],
          h = false;
        for (let t = 0; t < e.length; t++) {
          if (h) {
            h = false;
            continue;
          }
          let n = e[t];
          if (n.isLabel) {
            let e = n.text.replace(/^([^:]+):/, (e, t) => `${ec(t)}:`);
            d.push({
              text: e,
              isLabel: true,
              originalOffset: n.offset,
            });
            continue;
          }
          let i = l.get(n.offset);
          if (i) {
            if (283 === i.type) {
              let e = r[i.symbolIndex];
              if (e) {
                d.push({
                  text: `	BL ${ec(e.name)}`,
                  originalOffset: n.offset,
                });
                continue;
              }
            }
            if (275 === i.type) {
              let s = r[i.symbolIndex],
                a = e[t + 1];
              if (a && !a.isLabel) {
                let e = l.get(a.offset);
                if (e && (277 === e.type || 286 === e.type || 285 === e.type || 278 === e.type)) {
                  let e = n.text.match(/ADRP\s+(X\d+|LR|FP)/i);
                  if (e && s) {
                    let t = e[1];
                    (d.push({
                      text: `	LDR ${t}, =${ec(s.name)}`,
                      originalOffset: n.offset,
                    }),
                      (h = true));
                    continue;
                  }
                }
              }
            }
            if (311 === i.type) {
              let s = r[i.symbolIndex],
                a = e[t + 1];
              if (a && !a.isLabel) {
                let e = l.get(a.offset);
                if (e && 312 === e.type) {
                  let e = n.text.match(/ADRP\s+(X\d+|LR|FP)/i);
                  if (e && s) {
                    let t = e[1];
                    (d.push({
                      text: `	LDR ${t}, =${ec(s.name)}`,
                      originalOffset: n.offset,
                    }),
                      (h = true));
                    continue;
                  }
                }
              }
            }
            if (264 === i.type || 266 === i.type || 268 === i.type || 269 === i.type) {
              let s = r[i.symbolIndex];
              if (s && 264 === i.type) {
                let r = n.text.match(/MOV[ZK]?\s+(X\d+|W\d+)/i) || n.text.match(/MOV\s+(X\d+|W\d+)/i);
                if (r) {
                  let i = r[1].toUpperCase(),
                    a = t + 1;
                  for (; a < e.length && !e[a].isLabel;) {
                    let t = l.get(e[a].offset);
                    if (t && (266 === t.type || 268 === t.type || 269 === t.type)) a++;
                    else break;
                  }
                  let o = i.startsWith("W") ? `X${i.slice(1)}` : i;
                  d.push({
                    text: `	LDR ${o}, =${ec(s.name)}`,
                    originalOffset: n.offset,
                  });
                  let u = a - t - 1;
                  for (let e = 0; e < u; e++) t++;
                  continue;
                }
              }
            }
          }
          d.push({
            text: n.text,
            isLabel: n.isLabel,
            originalOffset: n.offset,
          });
        }
        return d;
      })(r, t, 0),
    ),
    a = "",
    o = (e: any, n: any) => {
      if (!e || 0 === e.data.length) return "";
      let r = t.sections.indexOf(e),
        i = t.symbols.filter((e) => e.sectionIndex === r && e.name).sort((e, t) => e.value - t.value),
        s = "";
      for (let t = 0; t < i.length; t++) {
        let n = i[t],
          r = t + 1 < i.length ? i[t + 1].value : e.data.length,
          a = e.data.slice(n.value, r);
        if (
          ((s += `${n.name.replace(/[^a-zA-Z0-9_]/g, "_")}:
`),
          a.length > 0 && 0 === a[a.length - 1])
        ) {
          let e = a.slice(0, -1),
            t = true;
          for (let n of e)
            if (10 !== n && 9 !== n && 13 !== n && (n < 32 || n > 126)) {
              t = false;
              break;
            }
          if (t && e.length > 0) {
            let t = new TextDecoder()
              .decode(e)
              .replace(/\\/g, "\\\\")
              .replace(/\n/g, "\\n")
              .replace(/\t/g, "\\t")
              .replace(/"/g, '\\"');
            s += `	.asciz "${t}"
`;
            continue;
          }
        }
        if (a.length > 0) {
          let e = [];
          for (let t of a) e.push(String(t));
          s += `	.byte ${e.join(", ")}
`;
        }
      }
      return s;
    },
    l = o(t.dataSection, ".data"),
    u = o(t.rodataSection, ".rodata");
  (l || u) && (a = ".data\n" + l + u);
  let c = "";
  return (a && (c += a + "\n"), (c += ".text\n" + s));
}

function ey(e: any) {
  try {
    let t = A(ef + "\n" + e),
      n = G(t);
    return {
      stdout: n.stdout,
      error: n.error,
    };
  } catch (e) {
    return {
      stdout: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function ew(e: any) {
  try {
    let t = eg(e),
      n = eb(t),
      r = ey(n);
    return {
      stdout: r.stdout,
      stderr: "",
      error: r.error,
      generatedCode: n,
    };
  } catch (e) {
    return {
      stdout: "",
      stderr: "",
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function ev(e: any, t: any) {
  let n = [];
  for (let r of t)
    try {
      let t;
      if (r.code) {
        let n = (function (e) {
          let t = e;
          t = t.replace(/^\s*#include\s+[<"][^>"]+[>"]\s*\n/gm, "");
          let n = /int\s+main\s*\([^)]*\)\s*\{/.exec(t);
          if (n) {
            let e = n.index,
              r = 0,
              i = e,
              s = false;
            for (let n = e; n < t.length; n++)
              if ("{" === t[n]) (r++, (s = true));
              else if ("}" === t[n] && (r--, s && 0 === r)) {
                i = n + 1;
                break;
              }
            t = t.slice(0, e) + t.slice(i);
          }
          return t.trim();
        })(e);
        t = r.code.replace("{{FUNC}}", n);
        // FIX(c): the solution's #include lines were dropped from test programs, so e.g. cos()
        // and sqrt() lost their <math.h> prototypes and returned garbage. Hoist them instead.
        const harnessIncludes = new Set(t.match(/^\s*#include\s+[<"][^>"]+[>"]/gm)?.map((l: string) => l.trim()) ?? []);
        const solutionIncludes = (e.match(/^\s*#include\s+[<"][^>"]+[>"]/gm) ?? [])
          .map((l: string) => l.trim())
          .filter((l: string) => !harnessIncludes.has(l));
        if (solutionIncludes.length) t = solutionIncludes.join("\n") + "\n" + t;
      } else t = e;
      let i = eg(t),
        s = eb(i),
        a = ey(s),
        o = "" !== a.error,
        l = o ? a.error : a.stdout;
      n.push({
        name: r.name,
        passed: !o && a.stdout === r.expected,
        actual: l,
        expected: r.expected,
      });
    } catch (e) {
      n.push({
        name: r.name,
        passed: false,
        actual: e instanceof Error ? e.message : String(e),
        expected: r.expected,
      });
    }
  return n;
}

let cO: any = {
  init: function () {
    return ep
      ? Promise.resolve()
      : em ||
          (em = (async () => {
            let e = document.createElement("script");
            ((e.src = "/tcc/tcc.js"),
              await new Promise<void>((t, n) => {
                ((e.onload = () => t()),
                  (e.onerror = () => n(Error("Failed to load TCC WASM"))),
                  document.head.appendChild(e));
              }));
            let t = window.createTCC;
            eh = await t({
              locateFile: (e: any) => `/tcc/${e}`,
              print: () => {},
              printErr: () => {},
            });
            try {
              eh.FS.mkdir("/usr");
            } catch {}
            try {
              eh.FS.mkdir("/usr/include");
            } catch {}
            for (let [e, t] of Object.entries(ed)) eh.FS.writeFile(`/usr/include/${e}`, t);
            ep = true;
          })());
  },
  isReady: function () {
    return ep;
  },
  run: ew,
  runTests: ev,
};

export const cRunner: Runner = cO;
