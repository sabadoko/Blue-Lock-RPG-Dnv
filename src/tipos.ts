import { passos } from "./regras/jogo";
import { z } from "zod";
export const classes = [
  "Atacante",
  "Meio-Campista",
  "Zagueiro",
  "Goleiro",
] as const;
const tecnica = z.object({
  nome: z.string().trim().min(1).max(70),
  texto: z.string().max(1200),
  tipo: z.string().max(80),
  custo: z.number().int().min(0).max(99),
  ph: z.number().int().min(0).max(11),
});
export type Tecnica = z.infer<typeof tecnica>;
export const ficha = z.object({
  ajustes: z
    .record(
      z.string().max(50),
      z.object({
        fixo: z.number().int().min(-999).max(999),
        extras: z.array(z.string().refine((x) => passos.includes(x))).max(10),
      }),
    )
    .optional(),
  dados: z
    .record(z.string().max(50), z.number().int().min(0).max(8))
    .optional(),
  gastos: z
    .object({
      atributos: z.number().int().min(0).max(3),
      pericias: z.number().int().min(0).max(3),
    })
    .optional(),
  repertorio: z.array(tecnica).max(60).optional(),
  notas: z.string().max(6000).optional(),
  formacao: z
    .object({
      treinos: z.array(z.string().max(40)).length(2),
      pontos: z.record(z.string().max(40), z.number().int().min(0).max(2)),
      habilidade: z.string().max(60),
      beneficio: z.string().max(50),
    })
    .optional(),
  id: z.string().min(1).max(80),
  nome: z.string().trim().min(1).max(60),
  apelido: z.string().trim().max(40).optional(),
  camisa: z.number().int().min(0).max(99).optional(),
  nivel: z.number().int().min(1).max(12),
  classe: z.enum(classes),
  origem: z.string().trim().min(1).max(50),
  armas: z.array(z.string().trim().min(1).max(45)).max(3),
  estamina: z
    .object({
      atual: z.number().int().nonnegative(),
      maxima: z.number().int().min(1).max(99),
    })
    .refine((v) => v.atual <= v.maxima),
  foto: z
    .string()
    .max(180000)
    .regex(/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/)
    .optional(),
  disparadas: z.number().int().min(0).max(2).optional(),
});
export type Personagem = z.infer<typeof ficha>;
export const backup = z.object({ versao: z.literal(1), personagem: ficha });
export const biblioteca = z
  .array(ficha)
  .refine((l) => new Set(l.map((p) => p.id)).size === l.length);
