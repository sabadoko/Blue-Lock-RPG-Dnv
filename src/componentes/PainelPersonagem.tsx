import { useState } from "react";
import type { Personagem } from "../tipos";
import { Icone } from "./Icone";
export type Acao = "Abrir" | "Editar" | "Duplicar" | "Exportar" | "Excluir";
const acoes: Acao[] = ["Editar", "Duplicar", "Exportar", "Excluir"];

export function PainelPersonagem({
  p,
  aoAgir,
}: {
  p: Personagem;
  aoAgir?: (a: Acao) => void;
}) {
  const [menu, setMenu] = useState(false);
  const { atual, maxima } = p.estamina;
  const iniciais = p.nome
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");
  return (
    <article className="painel">
      <b
        className="camisa"
        aria-label={p.camisa != null ? `Camisa ${p.camisa}` : undefined}
      >
        {p.camisa}
      </b>
      <div className="retrato">
        {p.foto ? <img src={p.foto} alt="" /> : iniciais}
      </div>
      <div className="identidade">
        <h2>
          {!aoAgir ? (
            p.nome
          ) : (
            <button className="abrir" onClick={() => aoAgir("Abrir")}>
              {p.nome}
            </button>
          )}
        </h2>
        <p>
          {p.apelido && <em>“{p.apelido}”</em>}
          <span>{p.classe}</span>
        </p>
        <ul aria-label="Armas">
          {p.armas.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>
      <dl>
        <div>
          <dt>Nível</dt>
          <dd>{p.nivel}</dd>
        </div>
        <div>
          <dt>Origem</dt>
          <dd>{p.origem}</dd>
        </div>
        <div className="estamina">
          <dt>Estamina</dt>
          <dd>
            {atual}
            <small>/{maxima}</small>
          </dd>
          <span aria-hidden="true">
            {Array.from({ length: maxima }, (_, i) => (
              <i key={i} className={i < atual ? "cheio" : ""} />
            ))}
          </span>
        </div>
      </dl>
      {aoAgir && !p.id.startsWith("demo-") && (
        <div
          className="menu"
          onBlur={(e) =>
            !e.currentTarget.contains(e.relatedTarget) && setMenu(false)
          }
          onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
        >
          <button
            aria-label={`Ações de ${p.nome}`}
            aria-expanded={menu}
            onClick={(e) => {
              e.currentTarget.focus();
              if (!menu) e.currentTarget.scrollIntoView({ block: "nearest" });
              setMenu(!menu);
            }}
          >
            <Icone nome="mais" />
          </button>
          {menu && (
            <ul onMouseDown={(e) => e.preventDefault()}>
              {acoes.map((a) => (
                <li key={a}>
                  <button
                    className={a === "Excluir" ? "perigo" : ""}
                    onClick={() => {
                      setMenu(false);
                      aoAgir(a);
                    }}
                  >
                    {a}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}
