import { Icone, type NomeIcone } from "./Icone";
export const secoes: { id: NomeIcone; nome: string; curto: string }[] = [
  { id: "fichas", nome: "Minhas Fichas", curto: "Fichas" },
  { id: "mesas", nome: "Minhas Mesas", curto: "Mesas" },
  { id: "compendio", nome: "Compêndio", curto: "Compêndio" },
  { id: "perfil", nome: "Perfil", curto: "Perfil" },
  { id: "config", nome: "Configurações", curto: "Ajustes" },
];
export const Navegacao = ({ atual }: { atual: string }) => (
  <nav className="nav" aria-label="Principal">
    <div className="brand">
      <svg className="marca" viewBox="0 0 40 44" aria-hidden="true">
        <path d="M20 2l17 10v20L20 42L3 32V12z" />
        <path d="M20 13l9 7-3 11H14l-3-11z" />
      </svg>
      BLUE LOCK <span>RPG</span>
    </div>
    {secoes.map((s) => (
      <a
        key={s.id}
        href={`#${s.id}`}
        aria-current={atual === s.id ? "page" : undefined}
      >
        <Icone nome={s.id} />
        <span className="longo">{s.nome}</span>
        <span className="curto">{s.curto}</span>
      </a>
    ))}
  </nav>
);
