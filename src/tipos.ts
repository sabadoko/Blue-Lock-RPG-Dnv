import { z } from "zod";
export const classes = [
  "Atacante",
  "Meio-Campista",
  "Zagueiro",
  "Goleiro",
] as const;
export const ficha = z.object({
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
