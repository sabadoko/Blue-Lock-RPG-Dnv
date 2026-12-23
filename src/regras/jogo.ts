export const passos = [
  "1d4",
  "1d6",
  "1d8",
  "1d10",
  "1d12",
  "2d6",
  "2d8",
  "2d10",
  "2d12",
];
export const gerais = ["Triangulação", "Um-Dois", "Corta-Luz"];
export const ganhos = (n: number) => ({
  ph: n - 1,
  atributos: [4, 8, 12].filter((i) => i <= n).length,
  pericias: [3, 7, 11].filter((i) => i <= n).length,
  estamina: 2 * [5, 9].filter((i) => i <= n).length,
});
export function rolar(
  dados: string[],
  mod: number,
  dt?: number,
  random = Math.random,
) {
  const faces = dados.map((d) => {
    const [q, l] = d.split("d").map(Number);
    return Array.from({ length: q }, () => 1 + Math.floor(random() * l));
  });
  const total = faces.flat().reduce((a, b) => a + b, mod);
  const critico =
    faces.length >= 2 &&
    faces
      .slice(0, 2)
      .every((grupo, i) =>
        grupo.every((face) => face === Number(dados[i].split("d")[1])),
      );
  return {
    total,
    critico,
    detalhes:
      faces.map((f, i) => dados[i] + " (" + f.join(" + ") + ")").join(" + ") +
      (mod ? (mod > 0 ? " + " : " − ") + Math.abs(mod) : ""),
    resultado:
      dt === undefined
        ? ""
        : (total >= dt ? "Sucesso" : "Falha") + " • DT " + dt,
  };
}
