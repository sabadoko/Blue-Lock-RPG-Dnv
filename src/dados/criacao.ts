import type { Personagem } from "../tipos";
export const base = {
  nivel: 1,
  estamina: 10,
  disparadas: 2,
  origem: "Jogador de Base",
  atributos: 3,
  pericias: 5,
};
export const grupos: Record<Personagem["classe"], string[][]> = {
  Atacante: [
    ["Chute", "Precisão"],
    ["Drible", "Passe"],
  ],
  "Meio-Campista": [
    ["Passe", "Cruzamento"],
    ["Domínio", "Interceptar"],
  ],
  Zagueiro: [
    ["Contato", "Roubar"],
    ["Cabeceio", "Interceptar"],
  ],
  Goleiro: [
    ["Acrobacia", "Percepção"],
    ["Interceptar", "Cabeceio"],
  ],
};
export const papeis = [
  "Finalize e crie oportunidades de gol.",
  "Controle o ritmo e distribua passes.",
  "Feche espaços e recupere a posse.",
  "Use Acrobacia para defender o gol.",
];
export const talentos: Record<string, string> = {
  Físico: "Força, potência e resistência.",
  Técnica: "Controle e direção da bola.",
  Reflexo: "Agilidade e resposta imediata.",
  Mental: "Leitura do campo e antecipação.",
};
export const tecnicas: Record<string, Record<string, string>> = {
  Físico: {
    Contato: "Proteja a posse nas disputas corporais.",
    Chute: "Finalize em linha reta, dentro ou fora da área.",
    Cabeceio: "Dispute e finalize bolas aéreas.",
    Fortitude: "Resista ao desgaste físico.",
  },
  Técnica: {
    Precisão:
      "Finalize com efeito ou em ângulo fechado na área. Inclui gols olímpicos.",
    Passe: "Conecte companheiros a curta distância.",
    Cruzamento: "Lance a bola a longa distância.",
    Domínio: "Receba e controle bolas difíceis.",
  },
  Reflexo: {
    Drible: "Supere seu marcador com a bola.",
    Perseguir: "Alcance a bola ou acompanhe o adversário.",
    Roubar: "Desarme quem está com a bola.",
    Acrobacia: "Execute voleios, bicicletas e defesas de goleiro.",
  },
  Mental: {
    Percepção: "Localize jogadores e leia movimentações.",
    Interceptar: "Corte a trajetória da bola.",
    Influência: "Convença, engane ou intimide.",
  },
};
export const efeitos: Record<string, string> = {
  "Finalização de Primeira":
    "Ignore o −2 de finalizações de primeira com Chute.",
  "Chute Direto":
    "Quando a bola entrar no seu alcance, finalize sem Domínio nem antecipação da próxima ação. Interceptadores de linha sofrem −2.",
  "Ajuste de Passada":
    "Uma vez por rodada, avance 1 casa até o destino livre de um passe aliado antes de recebê-lo, sem gastar Reação.",
  "Finalizador Oportunista":
    "Use a Reação para finalizar rebotes ou desvios de primeira sem antecipar sua próxima ação.",
  "Finta de Finalização":
    "Depois que declararem bloqueios, troque o chute por um passe antes das rolagens. Os bloqueadores gastam suas Reações.",
  "Consciência Espacial":
    "Aumente seu alcance em 1 casa para interceptar passes, cruzamentos e bolas soltas.",
  "Movimentação sem Bola":
    "Uma vez por rodada, após completar um passe, avance até 2 casas sem gastar Movimento.",
  "Ponto Cego":
    "Uma vez por turno sem bola, atravesse o alcance de um adversário sem provocar acompanhamento se terminar mais perto da linha de gol que ele.",
  Antecipação:
    "Avance até 2 casas quando o rival passar ou cruzar. Se a trajetória estiver ao alcance, tente interceptar na mesma Reação.",
  "Cheiro de Gol":
    "Quando um aliado finalizar, avance até 3 casas rumo ao gol e dispute o rebote ao alcance na mesma Reação.",
  Sorte:
    "Em rebotes, bloqueios e desvios, use Mental + Percepção no lugar de Reflexo + Perseguir para alcançar a bola.",
  Análise:
    "Ao perder uma disputa, marque um rival. Na próxima disputa com a mesma perícia contra ele, rerrole a perícia e mantenha o melhor valor. Depois remova a marca.",
  "Leitura de Padrões":
    "Quando um rival repetir uma perícia na mesma posse, ganhe +2 contra essa perícia até a posse acabar.",
  Observação:
    "Ao ver uma disputa, marque um dos envolvidos para Análise e escolha com qual perícia você se oporia a ele.",
  Reconstrução:
    "Uma vez por rodada, repita um teste de DT fixa que falhou usando Mental. Mantenha o novo resultado.",
  "Explorar Fraqueza":
    "Recupere 1 de Estamina ao vencer o alvo de Análise. Limite de uma vez por rodada e três por partida.",
  "Peça do Quebra-Cabeça":
    "Escolha uma habilidade ativa que viu um rival usar. Ignore suas penalidades numéricas na próxima vez que a usarem contra você. Uma por vez.",
  "Finalização bilateral": "Use Chute mesmo em ângulos fechados.",
  "Troca de pé":
    "Ao finalizar sob pressão, ignore as penalidades por adversários adjacentes.",
};
export const arsenal: Record<
  string,
  { passiva: string; opcoes: Record<string, string> }
> = {
  "Chute Direto": {
    passiva: "Finalização de Primeira",
    opcoes: {
      "Chute Direto": "Reação · 2 EST",
      "Ajuste de Passada": "Passiva",
      "Finalizador Oportunista": "Passiva",
      "Finta de Finalização": "Ação principal · 1 EST",
    },
  },
  "Percepção Espacial": {
    passiva: "Consciência Espacial",
    opcoes: {
      "Movimentação sem Bola": "Passiva",
      "Ponto Cego": "Passiva",
      "Cheiro de Gol": "Reação · 1 EST",
      Antecipação: "Reação · 1 EST",
      Sorte: "Passiva",
    },
  },
  Adaptabilidade: {
    passiva: "Análise",
    opcoes: {
      "Leitura de Padrões": "Passiva",
      Observação: "Livre · 1 EST",
      Reconstrução: "Após falha · 1 EST",
      "Explorar Fraqueza": "Passiva",
      "Peça do Quebra-Cabeça": "Livre · 1 EST",
    },
  },
  Ambidestria: {
    passiva: "Finalização bilateral",
    opcoes: { "Troca de pé": "Ao finalizar · 2 EST" },
  },
};
export function beneficio(classe: Personagem["classe"]) {
  const par =
    classe === "Goleiro"
      ? "Acrobacia ou Interceptar"
      : grupos[classe][0].join(" ou ");
  return "O Básico Bem Feito • Uma vez por partida, +1d4 em " + par + ".";
}
export const quadradao =
  "Quadradão • Na segunda vez que usar a mesma perícia na mesma posse, o adversário ganha +1d4 para impedi-la.";
export const dado = (n: number) => "1d" + (4 + 2 * n);
