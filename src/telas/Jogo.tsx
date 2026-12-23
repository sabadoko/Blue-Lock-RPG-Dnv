import { Escudo, Ilustracao } from "../componentes/EmCampo";
import { useEffect, useState, useRef } from "react";
import {
  arsenal,
  efeitos,
  talentos,
  tecnicas,
  beneficio,
  quadradao,
  base,
} from "../dados/criacao";
import { ganhos, passos, rolar, gerais } from "../regras/jogo";
import { ficha, type Personagem, type Tecnica } from "../tipos";
import { exportar } from "../servicos/local";
import "../estilos/jogo.css";

const secoes = ["Habilidades", "Evolução", "Notas", "Histórico"];
const nova: Tecnica = { nome: "", texto: "", tipo: "Ativa", custo: 0, ph: 0 };
function tecnica(nome: string, tipo: string): Tecnica {
  return {
    nome,
    tipo,
    ph: 0,
    custo: Number(tipo.match(/(\d+) EST/)?.[1] ?? 0),
    texto: Object.hasOwn(efeitos, nome)
      ? efeitos[nome]
      : "Efeito em definição.",
  };
}
function iniciais(p: Personagem) {
  const a = p.armas[0],
    f = p.formacao,
    lista: Tecnica[] = [];
  if (f && Object.hasOwn(arsenal, a)) {
    const arma = arsenal[a];
    lista.push(tecnica(arma.passiva, "Inerente"));
    if (Object.hasOwn(arma.opcoes, f.habilidade))
      lista.push(tecnica(f.habilidade, arma.opcoes[f.habilidade]));
  }
  if (f && f.beneficio !== "Básico") lista.push(tecnica(f.beneficio, "Geral"));
  return lista;
}
type Props = {
  p: Personagem;
  salvar: (p: Personagem) => void;
  fechar: () => void;
  editar: () => void;
};
type Registro = { nome: string } & ReturnType<typeof rolar>;
export function Jogo({ p, salvar, editar, fechar }: Props) {
  const [aba, mudar] = useState(0),
    [aviso, msg] = useState(""),
    [dt, alvo] = useState("");
  const [pagina, paginar] = useState(0);
  const [livre, liberar] = useState(false);
  const custo = livre ? 0 : 1;
  const ajustes = p.ajustes ?? {};
  function resumo(k: string) {
    const x = ajustes[k];
    if (!x) return "";
    return [
      ...x.extras.map((d) => "+" + d),
      x.fixo > 0 ? "+" + x.fixo : x.fixo || "",
    ].join("");
  }
  const [historico, anotar] = useState<Registro[]>([]);
  const [editor, abrir] = useState<{ i: number; t: Tecnica }>();
  const [manual, alternar] = useState(false);
  const modoLivre = (
    <label className="livre">
      <input
        type="checkbox"
        checked={livre}
        onChange={(e) => {
          liberar(e.target.checked);
          if (editor?.i === -1)
            abrir({
              ...editor,
              t: { ...editor.t, ph: e.target.checked ? 0 : 1 },
            });
        }}
      />{" "}
      Evolução livre · sem gastar PH ou pontos
    </label>
  );
  const dados = p.dados ?? p.formacao?.pontos ?? {};
  const lista = (p.repertorio ?? iniciais(p)).map((t) =>
    t.tipo === "Geral · Origem" ? { ...t, tipo: "Geral" } : t,
  );
  const { atual, maxima } = p.estamina,
    d = p.disparadas ?? 2;
  const gastos = p.gastos ?? { atributos: 0, pericias: 0 };
  const disponivel = ganhos(p.nivel);
  const ph = disponivel.ph - lista.reduce((s, t) => s + t.ph, 0);
  const partida = useRef<HTMLDialogElement>(null);
  const arma = p.armas[0];
  const [categoria, selecionar] = useState("Todas");
  const armas = Object.keys(arsenal).sort((a, b) =>
    a === arma ? -1 : b === arma ? 1 : a.localeCompare(b, "pt-BR"),
  );
  const prioridade = (grupo: string) =>
    grupo === arma ? 0 : grupo === "Gerais" ? 1 : 2;
  const opcoes = [
    ...armas.flatMap((grupo) => {
      const { opcoes, passiva } = arsenal[grupo];
      return [
        tecnica(passiva, "Inerente"),
        ...Object.entries(opcoes).map(([k, v]) => tecnica(k, v)),
      ].map((t) => ({ t, grupo }));
    }),
    ...gerais.map((g) => ({ t: tecnica(g, "Geral"), grupo: "Gerais" })),
  ]
    .sort((a, b) => prioridade(a.grupo) - prioridade(b.grupo))
    .filter(
      ({ t }) =>
        !lista.some((x) => x.nome.toLowerCase() === t.nome.toLowerCase()),
    );
  function bloqueio(grupo: string, t: Tecnica) {
    if (lista.length >= 60) return "Ficha cheia";
    if (
      !livre &&
      (t.tipo === "Inerente" || (grupo !== "Gerais" && grupo !== arma))
    )
      return "Só na evolução livre";
    return ph < custo ? "Falta PH" : "";
  }
  function gravar(
    delta: Partial<Personagem>,
    texto = "Salvo neste navegador.",
  ) {
    try {
      salvar(ficha.parse({ ...p, ...delta }));
      msg(texto.startsWith("Salvo") ? "" : texto);
      return true;
    } catch (e) {
      msg(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Confira os valores da ficha.",
      );
      return false;
    }
  }
  function teste(a: string, k?: string) {
    if (dt && (!Number.isSafeInteger(+dt) || +dt < 1)) {
      msg("Use uma DT inteira positiva.");
      return;
    }
    const extra = k ? ajustes[k] : undefined;
    const pool = [passos[dados[a] ?? 0]];
    if (k) pool.push(passos[dados[k] ?? 0], ...(extra?.extras ?? []));
    paginar(0);
    exibir(true);
    const r = rolar(pool, extra?.fixo ?? 0, dt ? Number(dt) : undefined);
    if (!k) r.critico = false;
    anotar([{ nome: k || a, ...r }, ...historico]);
    msg("");
  }
  const grupos = Object.keys(talentos);
  const resultado = historico[0];
  function registro(r: Registro) {
    return (
      <div className="placa">
        <div>
          <strong>{r.nome}</strong> {r.critico && <em>CRÍTICO</em>}
          <p>{r.detalhes}</p>
          {r.resultado}
        </div>
        <b>{r.total}</b>
      </div>
    );
  }
  const seguinte = ganhos(p.nivel + 1),
    mais = seguinte.estamina - disponivel.estamina;
  function subir() {
    if (
      p.nivel >= 12 ||
      !confirm("Confirmar avanço para o nível " + (p.nivel + 1) + "?")
    )
      return;
    gravar(
      {
        nivel: p.nivel + 1,
        estamina: {
          atual: Math.min(99, atual + mais),
          maxima: Math.min(99, maxima + mais),
        },
      },
      "Nível " + (p.nivel + 1) + " alcançado.",
    );
  }
  function recurso(est: boolean) {
    const n = est ? atual : d,
      max = est ? maxima : 2,
      nome = est ? "Estamina" : "Disparadas";
    const ajustar = (v: number) =>
      gravar(est ? { estamina: { atual: v, maxima } } : { disparadas: v });
    return (
      <div className="medidor">
        <div>
          <small>{nome}</small>
          <div className="barraEst">
            {Array.from({ length: max }, (_, j) => (
              <i key={j} className={j < n ? "aceso" : ""} />
            ))}
          </div>
        </div>
        <button
          disabled={n === 0}
          aria-label={"Gastar " + nome}
          onClick={() => ajustar(n - 1)}
        >
          −
        </button>
        <b>
          <input
            aria-label={nome + " atual"}
            key={n}
            type="number"
            min="0"
            max={max}
            defaultValue={n}
            onBlur={(e) => {
              const v = e.target.valueAsNumber;
              if (Number.isInteger(v) && v >= 0 && v <= max && v !== n)
                ajustar(v);
              else e.target.value = String(n);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />
          /{max}
        </b>
        <button
          disabled={n === max}
          aria-label={"Restaurar " + nome}
          onClick={() => ajustar(n + 1)}
        >
          +
        </button>
      </div>
    );
  }
  const [busca, buscar] = useState(""),
    [filtro, filtrar] = useState("Todas"),
    [catalogar, mostrar] = useState(false);
  const janela = useRef<HTMLDialogElement>(null);
  const [destaque, destacar] = useState("");
  useEffect(() => {
    if (catalogar) janela.current?.showModal();
  }, [catalogar]);
  function apresentar(nome: string) {
    destacar(nome);
    mostrar(false);
    abrir(undefined);
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLDetailsElement>(".skill.novaSkill");
      if (el) {
        el.open = true;
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }
  const [efeito, definir] = useState("");
  const [pop, exibir] = useState(false);
  useEffect(() => {
    if (!pop && !aviso) return;
    const timer = setTimeout(() => {
      exibir(false);
      msg("");
    }, 5000);
    return () => clearTimeout(timer);
  }, [historico, pop, aviso]);

  const dado = (k: string) => passos[dados[k] ?? 0];
  const raio = (k: string) => 42 + 7 * (dados[k] ?? 0);
  return (
    <div className="partida">
      <div className="topoJogo">
        <button onClick={fechar}>←　Minhas fichas</button>
        <span>FICHA DO JOGADOR</span>
        <button onClick={editar}>Editar ficha</button>
        <button onClick={() => exportar(p)}>Exportar JSON</button>
      </div>
      <div className="quadra">
        <section id="atleta">
          <div className="perfilJogo">
            <div className="numero">{p.camisa ?? "–"}</div>
            {p.foto && <img src={p.foto} alt="" />}
            <small>
              {p.classe}　/　NV. {p.nivel}
            </small>
            <h2>{p.nome}</h2>
            <p>{[p.apelido, p.origem].filter(Boolean).join(" · ")}</p>
          </div>
          <div className="radar">
            <svg
              viewBox="0 0 250 224"
              aria-hidden="true"
              fill="none"
              stroke="#334059"
            >
              <g transform="translate(125 112)">
                <circle r="87" strokeDasharray="1 5" strokeWidth="5" />
                {[26, 48, 70, 92].map((n) => (
                  <polygon key={n} points={`0,-${n} ${n},0 0,${n} -${n},0`} />
                ))}
                <path d="M-100 0H100M0-100V100" strokeDasharray="3 3" />
                <polygon
                  fill="#246cff50"
                  stroke="#559aff"
                  strokeWidth="2"
                  points={`0,-${raio(grupos[0])} ${raio(grupos[1])},0 0,${raio(grupos[2])} -${raio(grupos[3])},0`}
                />
              </g>
            </svg>
            <i>
              <Escudo />
            </i>
            {grupos.map((a, i) => (
              <button
                key={a}
                className={"eixo eixo" + i}
                title={talentos[a]}
                onClick={() => teste(a)}
              >
                {a}
                <b>{dado(a)}</b>
              </button>
            ))}
          </div>
          <div className="rec">
            {recurso(true)}
            {recurso(false)}
          </div>
          <div className="pista">
            <span>
              Movimento <b>9 m</b>
            </span>
            <span>
              Reação <b>1,5 m</b>
            </span>
          </div>
          <button
            className="reset"
            onClick={() => partida.current?.showModal()}
          >
            ↻　Nova partida
          </button>
          <dialog
            ref={partida}
            className="reinicio"
            aria-labelledby="tituloInicio"
          >
            <small>{p.nome}</small>
            <h3 id="tituloInicio">Nova partida</h3>
            <div>
              <span>Estamina</span>
              <b>
                {atual} → {maxima}
              </b>
            </div>
            <div>
              <span>Disparadas</span>
              <b>{d} → 2</b>
            </div>
            <p>
              O lembrete de efeitos temporários será limpo. Seus bônus de
              perícia, notas e histórico serão mantidos.
            </p>
            <footer>
              <button onClick={() => partida.current?.close()}>Cancelar</button>
              <button
                className="principal"
                onClick={() => {
                  partida.current?.close();
                  if (
                    gravar(
                      { estamina: { atual: maxima, maxima }, disparadas: 2 },
                      "Nova partida · Estamina e Disparadas restauradas.",
                    )
                  ) {
                    definir("");
                    exibir(false);
                  }
                }}
              >
                Restaurar recursos
              </button>
            </footer>
          </dialog>
        </section>
        <section id="testes">
          <div className="secao">
            <h3>Perícias</h3>
            <label className="alvo">
              DT{" "}
              <input
                type="number"
                placeholder="Livre"
                min="1"
                value={dt}
                onChange={(e) => alvo(e.target.value)}
              />
            </label>
            <button onClick={() => alvo("")}>Limpar DT</button>
          </div>
          <p className="dica">
            Abra uma perícia para ajustar os bônus. As mudanças são automáticas.
          </p>
          {grupos.map((a) => (
            <div key={a} className="bloco">
              <small>
                {a}　·　{dado(a)}
              </small>
              {Object.entries(tecnicas[a]).map(([k, v]) => (
                <div key={k} className="pericia">
                  <details>
                    <summary>
                      {k}
                      {(dados[k] ?? 0) > 0 && <i title="Acima do dado base" />}
                      {resumo(k) && <span className="soma">{resumo(k)}</span>}
                    </summary>
                    <p>
                      {v}{" "}
                      {k === "Chute" &&
                        "Para efeito, ângulo fechado ou gol olímpico, use Precisão."}{" "}
                      Some {a} ({dado(a)}) e {k} ({dado(k)}).
                    </p>
                    <Ajuste
                      nome={k}
                      atual={ajustes[k]}
                      salvar={(valor) => {
                        const nova = { ...ajustes };
                        if (valor) nova[k] = valor;
                        else delete nova[k];
                        return gravar({ ajustes: nova });
                      }}
                    />
                  </details>
                  <button aria-label={"Rolar " + k} onClick={() => teste(a, k)}>
                    {dado(k)}{" "}
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                    >
                      <rect x="2" y="2" width="16" height="16" rx="4" />
                      <path
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        d="M6 6h.1M10 10h.1M14 14h.1"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          ))}
          <details className="regras">
            <summary>Como rolar</summary>
            <p>
              O nome abre a regra. O dado rola o teste. No diagrama, toque no
              atributo para rolá-lo sozinho. Cada perícia mantém seus bônus até
              você removê-los. Um crítico exige o máximo do atributo e da
              perícia. Em 2d6, os dois dados precisam mostrar 6. Extras e
              ajustes não contam para o crítico.
            </p>
          </details>
        </section>
        <section id="painelJogo">
          <div className="abas">
            {secoes.map((k, i) => (
              <button key={k} aria-pressed={aba === i} onClick={() => mudar(i)}>
                {k}
              </button>
            ))}
          </div>
          {aba === 0 && (
            <>
              <div className={arma === "Chute Direto" ? "arma direto" : "arma"}>
                {arma !== "Chute Direto" && <Ilustracao />}
                <div>
                  <small>
                    {arma === "Chute Direto" && (
                      <svg
                        viewBox="-10 -10 42 42"
                        width="17"
                        height="17"
                        fill="currentColor"
                      >
                        <path d="M0 0H10C14 0 6-9 15-9S16 0 20 0H30V10C30 14 21 6 21 15S30 16 30 20V30H20C16 30 24 21 15 21S14 30 10 30H0V20C0 16-9 24-9 15S0 14 0 10Z" />
                      </svg>
                    )}{" "}
                    Arma principal
                  </small>
                  <h3>{arma || "Sem arma"}</h3>
                  {p.armas.length > 1 && <p>{p.armas.slice(1).join(" · ")}</p>}
                </div>
              </div>
              <div className="secao">
                <h3>
                  Habilidades <small>　{ph} PH</small>
                </h3>
                <button
                  onClick={() => {
                    buscar("");
                    filtrar("Todas");
                    selecionar("Todas");
                    msg("");
                    mostrar(true);
                    abrir(undefined);
                  }}
                >
                  + Adicionar
                </button>
                <button
                  onClick={() => {
                    abrir({ i: -1, t: nova });
                    mostrar(false);
                  }}
                >
                  Criar do zero
                </button>
              </div>
              {modoLivre}
              {catalogar && (
                <dialog
                  className="vitrine"
                  ref={janela}
                  aria-labelledby="tituloVitrine"
                  onCancel={() => mostrar(false)}
                >
                  <div
                    className={
                      arma === "Chute Direto"
                        ? "capaCatalogo direto"
                        : "capaCatalogo"
                    }
                  >
                    {arma !== "Chute Direto" && <Ilustracao />}
                    <small>
                      {arma ? "★ " + arma + " · Principal" : "Repertório"} ·{" "}
                      {ph} PH
                    </small>
                    <h3 id="tituloVitrine">Adicionar habilidade</h3>
                    <button
                      aria-label="Fechar catálogo"
                      onClick={() => mostrar(false)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="ferramentas">
                    <input
                      aria-label="Buscar habilidade"
                      placeholder="Buscar habilidade…"
                      value={busca}
                      onChange={(e) => buscar(e.target.value)}
                    />
                    <label>
                      Categoria
                      <select
                        value={categoria}
                        onChange={(e) => selecionar(e.target.value)}
                      >
                        <option value="Todas">Todas as categorias</option>
                        {armas
                          .filter((x) => x === arma)
                          .map((x) => (
                            <option key={x} value={x}>
                              ★ {x} · Principal
                            </option>
                          ))}
                        <option>Gerais</option>
                        {armas
                          .filter((x) => x !== arma)
                          .map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                      </select>
                    </label>
                    <label>
                      Filtro
                      <select
                        value={filtro}
                        onChange={(e) => filtrar(e.target.value)}
                      >
                        {["Todas", "Passivas", "Ativas", "Disponíveis"].map(
                          (x) => (
                            <option key={x}>{x}</option>
                          ),
                        )}
                      </select>
                    </label>
                  </div>
                  <div className="regime">
                    {modoLivre}
                    {aviso && <p role="alert">{aviso}</p>}
                  </div>
                  <div
                    className="cartas"
                    key={categoria + ":" + filtro + ":" + busca}
                  >
                    {opcoes
                      .filter(
                        ({ grupo, t }) =>
                          (categoria === "Todas" || grupo === categoria) &&
                          t.nome
                            .toLowerCase()
                            .includes(busca.trim().toLowerCase()) &&
                          (filtro === "Todas" ||
                            (filtro === "Passivas" &&
                              ["Passiva", "Inerente"].includes(t.tipo)) ||
                            (filtro === "Ativas" && t.custo > 0) ||
                            (filtro === "Disponíveis" && !bloqueio(grupo, t))),
                      )
                      .map(({ grupo, t }) => (
                        <section
                          key={grupo + t.nome}
                          className={
                            "carta" + (grupo === arma ? " preferida" : "")
                          }
                        >
                          <div>
                            <small>
                              {grupo === "Gerais"
                                ? "Geral"
                                : (grupo === arma ? "★ " : "") +
                                  grupo +
                                  " / " +
                                  t.tipo}
                            </small>
                            <h3>{t.nome}</h3>
                          </div>
                          <button
                            disabled={!!bloqueio(grupo, t)}
                            aria-label={"Adicionar " + t.nome}
                            onClick={() => {
                              if (bloqueio(grupo, t)) return;
                              if (
                                gravar(
                                  {
                                    repertorio: [...lista, { ...t, ph: custo }],
                                  },
                                  t.nome + " adicionada.",
                                )
                              )
                                apresentar(t.nome);
                            }}
                          >
                            {bloqueio(grupo, t) ||
                              (livre ? "+ Adicionar" : "+ Adicionar · 1 PH")}
                          </button>
                          <p>{t.texto}</p>
                        </section>
                      ))}
                    <p className="nenhum">
                      Nenhuma habilidade encontrada. Confira os filtros ou as
                      habilidades que você já tem.
                    </p>
                  </div>
                </dialog>
              )}
              {editor && (
                <form
                  className="editor"
                  key={editor.i}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const t = { ...editor.t, nome: editor.t.nome.trim() };
                    if (
                      !t.nome ||
                      lista.some(
                        (x, i) =>
                          i !== editor.i &&
                          x.nome.toLowerCase() === t.nome.toLowerCase(),
                      )
                    ) {
                      msg("Escolha um nome único.");
                      return;
                    }
                    if (t.ph > ph + (lista[editor.i]?.ph ?? 0)) {
                      msg("PH insuficientes.");
                      return;
                    }
                    if (
                      gravar({
                        repertorio:
                          editor.i < 0
                            ? [...lista, t]
                            : lista.map((x, i) => (i === editor.i ? t : x)),
                      })
                    )
                      apresentar(t.nome);
                  }}
                >
                  <h3 className="total">
                    {editor.i < 0 ? "Criar habilidade" : "Editar habilidade"}
                  </h3>
                  {(["nome", "tipo", "custo", "ph", "texto"] as const).map(
                    (campo, i) => {
                      const num = i === 2 || i === 3;
                      const change = (v: string) =>
                        abrir({
                          ...editor,
                          t: { ...editor.t, [campo]: num ? Number(v) : v },
                        });
                      return (
                        <label key={campo} className={i === 4 ? "total" : ""}>
                          {
                            [
                              "Nome",
                              "Tipo / execução",
                              "Custo de Estamina",
                              "PH investidos",
                              "Efeito",
                            ][i]
                          }
                          {i === 4 ? (
                            <textarea
                              maxLength={1200}
                              value={editor.t.texto}
                              onChange={(e) => change(e.target.value)}
                            />
                          ) : (
                            <input
                              required
                              type={num ? "number" : "text"}
                              readOnly={i === 3 && livre && editor.i < 0}
                              value={editor.t[campo]}
                              maxLength={i ? 80 : 70}
                              min={0}
                              max={i === 3 ? 11 : 99}
                              onChange={(e) => change(e.target.value)}
                            />
                          )}
                        </label>
                      );
                    },
                  )}
                  <footer>
                    <button type="button" onClick={() => abrir(undefined)}>
                      Cancelar
                    </button>
                    <button className="principal">Salvar habilidade</button>
                  </footer>
                </form>
              )}

              {lista.map((t, i) => (
                <details
                  className={
                    "skill" + (t.nome === destaque ? " novaSkill" : "")
                  }
                  key={t.nome}
                  open={destaque ? t.nome === destaque : i === 0}
                >
                  <summary>
                    <strong>{t.nome}</strong>
                    <small>
                      {t.tipo} · {t.ph} PH
                    </small>
                  </summary>
                  <p>{t.texto}</p>
                  {t.custo > 0 && (
                    <p>Usar desconta Estamina. Resolva o efeito na mesa.</p>
                  )}
                  <div>
                    <button
                      onClick={() => {
                        mostrar(false);
                        abrir({ i, t });
                        setTimeout(
                          () =>
                            document
                              .querySelector(".editor")
                              ?.scrollIntoView({ block: "center" }),
                          0,
                        );
                      }}
                    >
                      Editar
                    </button>
                    <button
                      className="perigo"
                      onClick={() => {
                        if (
                          confirm(
                            "Remover " +
                              t.nome +
                              " e devolver os PH investidos?",
                          ) &&
                          gravar({
                            repertorio: lista.filter((_, j) => i !== j),
                          })
                        )
                          abrir(undefined);
                      }}
                    >
                      Remover
                    </button>
                    {t.custo > 0 && (
                      <button
                        className="usar"
                        disabled={atual < t.custo}
                        onClick={() =>
                          gravar(
                            { estamina: { atual: atual - t.custo, maxima } },
                            t.nome + " • −" + t.custo + " EST",
                          )
                        }
                      >
                        {atual < t.custo ? "Falta Estamina" : "Usar"} ·{" "}
                        {t.custo} EST
                      </button>
                    )}
                  </div>
                </details>
              ))}
              {p.origem === base.origem && (
                <section className="skill">
                  <small>ORIGEM</small>
                  <h3>{base.origem}</h3>
                  {p.formacao?.beneficio === "Básico" && (
                    <p>{beneficio(p.classe)}</p>
                  )}
                  <p>{quadradao}</p>
                </section>
              )}
            </>
          )}
          {aba === 1 && (
            <>
              <div className="secao">
                <h3>Nível {p.nivel} / 12</h3>
                {p.nivel < 12 && (
                  <button className="principal" onClick={subir}>
                    Subir de nível
                  </button>
                )}
              </div>
              {p.nivel < 12 && (
                <p>
                  Próximo nível • +1 PH {mais > 0 && " · +2 EST"}
                  {seguinte.atributos > disponivel.atributos &&
                    " · +1 atributo"}
                  {seguinte.pericias > disponivel.pericias && " · +1 perícia"}
                </p>
              )}
              <div className="nota">
                Disponíveis • {ph} PH ·{" "}
                {disponivel.atributos - gastos.atributos} de atributo ·{" "}
                {disponivel.pericias - gastos.pericias} de perícia
              </div>
              <p>
                Use PH na aba Habilidades. Os botões + sobem um passo com os
                pontos disponíveis.
              </p>
              {modoLivre}
              <label className="livre">
                <input
                  type="checkbox"
                  checked={manual}
                  onChange={() => alternar(!manual)}
                />{" "}
                Correção manual dos dados sem gastar pontos
              </label>
              <div className="grupos">
                {grupos.map((a) => (
                  <section key={a}>
                    {[a, ...Object.keys(tecnicas[a])].map((k) => {
                      const tipo = a === k ? "atributos" : "pericias",
                        n = dados[k] ?? 0;
                      return (
                        <div key={k}>
                          {k}
                          {manual ? (
                            <select
                              aria-label={k}
                              value={n}
                              onChange={(e) =>
                                gravar({
                                  dados: {
                                    ...dados,
                                    [k]: Number(e.target.value),
                                  },
                                })
                              }
                            >
                              {passos.map((v, i) => (
                                <option key={v} value={i}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <>
                              <b>{passos[n]}</b>
                              <button
                                aria-label={"Melhorar " + k}
                                disabled={
                                  n >= 8 ||
                                  (!livre && gastos[tipo] >= disponivel[tipo])
                                }
                                onClick={() =>
                                  gravar({
                                    dados: { ...dados, [k]: n + 1 },
                                    gastos: {
                                      ...gastos,
                                      [tipo]: gastos[tipo] + custo,
                                    },
                                  })
                                }
                              >
                                +
                              </button>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </section>
                ))}
              </div>
            </>
          )}
          <div hidden={aba !== 2}>
            <label>
              Anotações do jogador
              <textarea
                rows={9}
                maxLength={6000}
                value={p.notas ?? ""}
                onChange={(e) => gravar({ notas: e.target.value })}
                placeholder="Rivalidades, objetivos e lembretes da sessão…"
              />
            </label>
          </div>
          {aba === 3 && (
            <>
              <h3>Rolagens da sessão</h3>
              {!historico.length && (
                <p>Role um atributo ou uma perícia para começar.</p>
              )}
              {historico.slice(pagina * 10, pagina * 10 + 10).map((r, i) => (
                <div key={i}>{registro(r)}</div>
              ))}
              {historico.length > 10 && (
                <div className="paginas">
                  <button
                    aria-label="Rolagens mais recentes"
                    disabled={!pagina}
                    onClick={() => paginar(pagina - 1)}
                  >
                    ←
                  </button>
                  <span aria-live="polite">
                    {pagina * 10 + 1}–
                    {Math.min((pagina + 1) * 10, historico.length)} de{" "}
                    {historico.length}
                  </span>
                  <button
                    aria-label="Rolagens mais antigas"
                    disabled={(pagina + 1) * 10 >= historico.length}
                    onClick={() => paginar(pagina + 1)}
                  >
                    →
                  </button>
                </div>
              )}
            </>
          )}
          <label className="efeito">
            Efeitos temporários · lembrete desta sessão
            <input
              placeholder="Ex. +2 em Chute até o fim do turno"
              value={efeito}
              onChange={(e) => definir(e.target.value)}
            />
          </label>
        </section>
      </div>
      <div className="atalhos">
        {["Atleta", "Perícias", "Repertório"].map((t, i) => (
          <button
            key={t}
            onClick={() =>
              document
                .getElementById(["atleta", "testes", "painelJogo"][i])
                ?.scrollIntoView()
            }
          >
            {t}
          </button>
        ))}
      </div>
      <div role="status" className="flash">
        {aviso ? (
          <div className="placa">{aviso}</div>
        ) : (
          pop && resultado && registro(resultado)
        )}
      </div>
    </div>
  );
}

type Bonus = NonNullable<Personagem["ajustes"]>[string];
function Ajuste({
  nome,
  atual,
  salvar,
}: {
  nome: string;
  atual?: Bonus;
  salvar: (x?: Bonus) => boolean;
}) {
  const extras = atual?.extras ?? [];
  const fixo = atual?.fixo ?? 0;
  const [texto, escrever] = useState(String(fixo || ""));
  function aplicar(n: number, d: string[]) {
    return salvar(n || d.length ? { fixo: n, extras: d } : undefined);
  }
  return (
    <div className="ajusteLocal">
      <label>
        Valor fixo
        <input
          aria-label={"Valor fixo em " + nome}
          type="text"
          inputMode="text"
          placeholder="+0"
          maxLength={4}
          value={texto}
          onChange={(e) => {
            const v = e.target.value;
            if (!/^[+-]?\d{0,3}$/.test(v)) return;
            if (aplicar(Number(v) || 0, extras)) escrever(v);
          }}
          onBlur={() => escrever(String(fixo || ""))}
        />
      </label>
      <button
        onClick={() => {
          if (aplicar(0, [])) escrever("");
        }}
      >
        Limpar
      </button>
      <div className="total">
        <span>Adicionar dado</span>
        {passos.map((d) => (
          <button
            key={d}
            disabled={extras.length >= 10}
            aria-label={"Adicionar " + d + " em " + nome}
            onClick={() => aplicar(fixo, [...extras, d])}
          >
            +{d}
          </button>
        ))}
      </div>
      {extras.length > 0 && (
        <div className="total ativos">
          {extras.map((x, i) => (
            <button
              key={i}
              aria-label={"Remover " + x + " de " + nome}
              onClick={() =>
                aplicar(
                  fixo,
                  extras.filter((_, j) => i !== j),
                )
              }
            >
              {x} ×
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
