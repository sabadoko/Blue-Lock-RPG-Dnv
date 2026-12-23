const formas = {
  fichas: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h3",
  mesas: "M3 5h18v14H3zM12 5v14M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5",
  compendio:
    "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1c3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14",
  perfil: "M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c1-8 15-8 16 0",
  config: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6",
  mais: "M12 5v.01M12 12v.01M12 19v.01",
  criar: "M12 5v14M5 12h14",
};
export type NomeIcone = keyof typeof formas;
export const Icone = ({ nome }: { nome: NomeIcone }) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth={nome === "mais" ? 3 : 1.6}
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d={formas[nome]} />
  </svg>
);
