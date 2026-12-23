export interface Personagem {
  id: string; nome: string; apelido?: string; camisa?: number; nivel: number;
  classe: "Atacante" | "Meio-Campista" | "Zagueiro" | "Goleiro";
  origem: string; armas: string[]; estamina: { atual: number; maxima: number }; foto?: string;
}
