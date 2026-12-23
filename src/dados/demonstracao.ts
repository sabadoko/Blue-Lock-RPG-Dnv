// TEMPORÁRIO: apague este arquivo quando as fichas reais existirem.
import type { Personagem } from "../tipos";
export const demonstracao: Personagem[] = [
  {
    id: "demo-1",
    nome: "Caio Arantes",
    apelido: "Relâmpago",
    camisa: 11,
    nivel: 6,
    classe: "Atacante",
    origem: "Jogador de Base",
    armas: ["Velocidade", "Chute Direto"],
    estamina: { atual: 9, maxima: 12 },
  },
  {
    id: "demo-2",
    nome: "Davi Nakamura",
    apelido: "Radar",
    camisa: 8,
    nivel: 10,
    classe: "Meio-Campista",
    origem: "A definir",
    armas: ["Percepção Espacial", "Passe", "Controle de Bola"],
    estamina: { atual: 14, maxima: 14 },
  },
  {
    id: "demo-3",
    nome: "Bruno Sant’Ana",
    camisa: 1,
    nivel: 2,
    classe: "Goleiro",
    origem: "A definir",
    armas: ["Adaptabilidade"],
    estamina: { atual: 4, maxima: 10 },
  },
];
