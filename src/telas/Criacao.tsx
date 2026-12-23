import { gerais } from "../regras/jogo";
import { useEffect, useRef, useState } from "react";
import { classes, ficha, type Personagem } from "../tipos";
import {
  base,
  grupos,
  papeis,
  talentos,
  tecnicas,
  arsenal,
  efeitos,
  dado,
  beneficio,
  quadradao,
} from "../dados/criacao";
import { retrato } from "../servicos/local";
import "../estilos/criacao.css";
const padrao = [
  "Identidade",
  "Formação",
  "Atributos",
  "Perícias",
  "Arma",
  "Revisão",
];
const titulos = [
  "Quem entra em campo?",
  "Como você joga?",
  "Sua base de jogo",
  "Treine suas perícias",
  "Escolha sua arma",
  "Confira sua escalação",
];
const pericias = Object.assign({}, ...Object.values(tecnicas)) as Record<
  string,
  string
>;
export function resumoFormacao(p: Personagem) {
  const f = p.formacao;
  if (!f) return null;
  const arma = Object.hasOwn(arsenal, p.armas[0]) ? arsenal[p.armas[0]] : null;
  const ativa =
    arma && Object.hasOwn(arma.opcoes, f.habilidade) ? f.habilidade : null;
  return (
    <section className="raiox">
      <h3>Dados de jogo</h3>
      {Object.keys(talentos).map((a) => (
        <div key={a}>
          <strong>
            {a} · {dado(f.pontos[a] ?? 0)}
          </strong>
          <p>
            {Object.keys(tecnicas[a])
              .map((k) => k + " " + dado(f.pontos[k] ?? 0))
              .join("  /  ")}
          </p>
        </div>
      ))}
      <p>Treinamento • {f.treinos.join(" e ")}</p>
      {p.origem === base.origem && (
        <>
          <h3>{base.origem}</h3>
          <p>
            {f.beneficio === "Básico"
              ? beneficio(p.classe)
              : "Habilidade geral • " + f.beneficio}
          </p>
          <p>{quadradao}</p>
        </>
      )}
      {arma && (
        <>
          <h3>{p.armas[0]}</h3>
          <strong>{arma.passiva} · Inerente</strong>
          <p>{efeitos[arma.passiva]}</p>
          {ativa && (
            <>
              <strong>
                {ativa} · {arma.opcoes[ativa]}
              </strong>
              <p>{efeitos[ativa]}</p>
            </>
          )}
        </>
      )}
    </section>
  );
}
export function Criacao({
  fechar,
  salvar,
}: {
  fechar: () => void;
  salvar: (p: Personagem) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    area = useRef<HTMLDivElement>(null);
  const [indice, ir] = useState(0),
    [nome, nomear] = useState(""),
    [apelido, apelidar] = useState(""),
    [numero, numerar] = useState(""),
    [foto, mostrar] = useState<string>(),
    [ocupado, esperar] = useState(false),
    [erro, avisar] = useState("");
  const [classe, escolher] = useState<Personagem["classe"]>("Atacante"),
    [treinos, treinar] = useState<string[]>(["", ""]),
    [bonus, optar] = useState("Básico");
  const [livres, distribuir] = useState<Record<string, number>>({}),
    [arma, armar] = useState(""),
    [habilidade, aprender] = useState("");
  const [geral, selecionar] = useState("");
  const etapas =
    bonus === "Básico"
      ? padrao
      : [...padrao.slice(0, 2), "Geral", ...padrao.slice(2)];
  const passo = padrao.indexOf(etapas[indice]);
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    return () => d.close();
  }, []);
  useEffect(() => {
    area.current?.scrollTo(0, 0);
    area.current?.focus();
    avisar("");
  }, [passo]);
  function sair() {
    if (
      (!nome && !foto && !numero && !apelido) ||
      confirm("Descartar esta criação?")
    )
      fechar();
  }
  const pontos = { ...livres };
  for (const k of ["Técnica", ...treinos])
    if (k) pontos[k] = (pontos[k] ?? 0) + 1;
  const restantes = (grupo: Record<string, string>, total: number) =>
    total - Object.keys(grupo).reduce((s, k) => s + (livres[k] ?? 0), 0);
  const atr = restantes(talentos, base.atributos),
    per = restantes(pericias, base.pericias);
  const falta =
    passo === -1
      ? !geral
        ? "Escolha uma habilidade geral."
        : ""
      : [
          !nome.trim()
            ? "Informe o nome do jogador."
            : numero && !/^\d{1,2}$/.test(numero)
              ? "Use uma camisa de 0 a 99."
              : "",
          treinos.includes("") ? "Escolha uma perícia de cada grupo." : "",
          atr ? "Distribua os 3 pontos." : "",
          per ? "Distribua os 5 pontos." : "",
          !habilidade ? "Escolha a arma e uma habilidade inicial." : "",
          "",
        ][passo];
  const dados = {
    id: "rascunho",
    nome: nome.trim(),
    apelido: apelido.trim(),
    camisa: numero ? Number(numero) : undefined,
    foto,
    nivel: base.nivel,
    classe,
    origem: base.origem,
    armas: [arma],
    estamina: { atual: base.estamina, maxima: base.estamina },
    disparadas: base.disparadas,
    formacao: {
      pontos,
      treinos,
      habilidade,
      beneficio: bonus === "Básico" ? bonus : geral,
    },
  };
  function avancar() {
    if (falta) {
      avisar(falta);
      return;
    }
    if (indice < etapas.length - 1) {
      ir(indice + 1);
      return;
    }
    try {
      salvar(ficha.parse({ ...dados, id: crypto.randomUUID() }));
    } catch (e) {
      avisar((e as Error).message);
    }
  }
  function linha(k: string, ajuda: string, resto: number) {
    const gasto = livres[k] ?? 0,
      total = pontos[k] ?? 0;
    return (
      <div className="pontos" key={k}>
        <div>
          <strong>{k}</strong>
          {total > gasto && (
            <small> +1 {k === "Técnica" ? "origem" : "classe"}</small>
          )}
          <p>{ajuda}</p>
        </div>
        <button
          aria-label={"Reduzir " + k}
          disabled={!gasto}
          onClick={() => distribuir({ ...livres, [k]: gasto - 1 })}
        >
          −
        </button>
        <b>{dado(total)}</b>
        <button
          aria-label={"Aumentar " + k}
          disabled={!resto || total >= 2}
          onClick={() => distribuir({ ...livres, [k]: gasto + 1 })}
        >
          +
        </button>
      </div>
    );
  }
  return (
    <dialog
      className="criacao"
      ref={dialog}
      aria-label="Criar nova ficha"
      onCancel={(e) => {
        e.preventDefault();
        sair();
      }}
    >
      <div className="topo">
        <strong>Nova ficha</strong>
        <span>
          ETAPA 0{indice + 1} / 0{etapas.length}
        </span>
        <button aria-label="Cancelar criação" onClick={sair}>
          ×
        </button>
      </div>
      <ol>
        {etapas.map((e, i) => (
          <li
            key={e}
            aria-current={i === indice ? "step" : undefined}
            className={i <= indice ? "feito" : ""}
          >
            <button disabled={i >= indice} onClick={() => ir(i)}>
              {e}
            </button>
          </li>
        ))}
      </ol>
      <div className="miolo" ref={area} tabIndex={-1}>
        <aside>
          <div className="arte">
            {foto ? (
              <img src={foto} alt="Foto do jogador" />
            ) : (
              <svg viewBox="0 0 220 172" aria-hidden="true">
                <path
                  fill="#184ddb"
                  stroke="#70acff"
                  d="M82 13Q110 39 138 13L164 22 205 53 181 88 161 75 161 161 59 161 59 75 39 88 15 53 56 22Z"
                />
                <path
                  fill="#102b88"
                  d="M82 13Q110 39 138 13Q110 63 82 13M59 75L72 95V161H59ZM161 75L148 95V161H161ZM15 53L56 22L59 75L39 88ZM205 53L164 22L161 75L181 88Z"
                />
                <path
                  stroke="#91cdff"
                  strokeWidth="4"
                  d="M25 48L46 82M195 48L174 82M58 26L82 18M162 26L138 18"
                />
                <text
                  x="110"
                  y="126"
                  fill="white"
                  textAnchor="middle"
                  fontSize="87"
                >
                  {numero || "–"}
                </text>
              </svg>
            )}
          </div>
          <div className="perfil">
            <small>NÍVEL 01 · {classe}</small>
            <h2>{nome.trim() || "Seu jogador"}</h2>
            <p>{arma || base.origem}</p>
          </div>
          <div className="recursos">
            <span>
              Estamina{" "}
              <b>
                {base.estamina}/{base.estamina}
              </b>
            </span>
            <span>
              Disparadas <b>{base.disparadas}</b>
            </span>
          </div>
        </aside>
        <section className="etapa" key={passo} onClick={() => avisar("")}>
          <h2>{titulos[passo] ?? "Habilidade geral"}</h2>
          {passo === -1 && (
            <>
              <p>
                Jogador de Base concede uma escolha gratuita no lugar do bônus
                de +1d4. Você continua com a habilidade inicial da sua Arma.
              </p>
              {gerais.map((g, i) => (
                <button
                  className="tecnica"
                  key={g}
                  aria-pressed={geral === g}
                  onClick={() => selecionar(g)}
                >
                  <strong>{g}</strong>
                  <p>
                    {
                      [
                        "Combine passes entre três jogadores.",
                        "Passe e se desmarque para receber a devolução.",
                        "Deixe a bola passar para um companheiro.",
                      ][i]
                    }
                  </p>
                </button>
              ))}
              <p className="nota">
                Os efeitos mecânicos ainda estão em definição. Você poderá
                registrar as regras da mesa na ficha.
              </p>
            </>
          )}
          {passo === 0 && (
            <>
              <p>
                Escolha o nome e a camisa. Os recursos iniciais vêm das regras
                de nível 1.
              </p>
              <div className="ident">
                <label>
                  Nome do jogador
                  <input
                    name="nome"
                    value={nome}
                    onChange={(e) => nomear(e.target.value)}
                    placeholder="Nome no elenco"
                    maxLength={60}
                  />
                </label>
                <label>
                  Camisa
                  <input
                    name="camisa"
                    inputMode="numeric"
                    maxLength={2}
                    placeholder="00"
                    value={numero}
                    onChange={(e) => numerar(e.target.value.replace(/\D/g, ""))}
                  />
                </label>
                <label className="total">
                  Apelido (opcional)
                  <input
                    value={apelido}
                    placeholder="Como o time te chama?"
                    maxLength={40}
                    onChange={(e) => apelidar(e.target.value)}
                  />
                </label>
              </div>
              <label className="envio">
                {ocupado
                  ? "Lendo imagem…"
                  : foto
                    ? "Trocar foto"
                    : "+ Adicionar foto"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={ocupado}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    esperar(true);
                    try {
                      mostrar(await retrato(file));
                    } catch {
                      avisar("Use uma foto JPG, PNG ou WebP de até 8 MB.");
                    } finally {
                      esperar(false);
                    }
                  }}
                />
              </label>
              {foto && (
                <button onClick={() => mostrar(undefined)}>Remover</button>
              )}
              <div className="nota">
                <strong>Origem automática · {base.origem}</strong>
                <p>
                  Você cresceu treinando em categorias de base. Começa com
                  Técnica em 1d6 em vez de 1d4.
                </p>
              </div>
            </>
          )}
          {passo === 1 && (
            <>
              <p>
                A classe concede dois treinos. Cada um aumenta uma perícia em um
                passo, sem gastar pontos livres.
              </p>
              <div className="opcoes">
                {classes.map((c, i) => (
                  <button
                    key={c}
                    aria-pressed={classe === c}
                    onClick={() => {
                      if (c === classe) return;
                      escolher(c);
                      treinar(["", ""]);
                    }}
                  >
                    <strong>{c}</strong>
                    <p>{papeis[i]}</p>
                  </button>
                ))}
              </div>
              {grupos[classe].map((g, i) => (
                <div key={i}>
                  <h3>Treino {i + 1} · escolha um</h3>
                  <div className="opcoes">
                    {g.map((k) => (
                      <button
                        key={k}
                        aria-pressed={treinos[i] === k}
                        onClick={() => {
                          if (livres[k] === 2)
                            distribuir({ ...livres, [k]: 1 });
                          treinar(treinos.map((v, j) => (i === j ? k : v)));
                        }}
                      >
                        <strong>{k}</strong>
                        <p>{pericias[k]}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="nota">
                <strong>Benefício de origem</strong>
                <p>{beneficio(classe)}</p>
                <p>{quadradao}</p>
                <label>
                  Em vez do bônus, você pode escolher uma habilidade geral.
                  <select value={bonus} onChange={(e) => optar(e.target.value)}>
                    <option value="Básico">O Básico Bem Feito</option>
                    <option value="Geral">Escolher uma habilidade geral</option>
                  </select>
                </label>
              </div>
            </>
          )}
          {(passo === 2 || passo === 3) && (
            <>
              <p>
                Um ponto aumenta o dado em um passo. O limite inicial é 1d8,
                incluindo os bônus.
              </p>
              <div className="saldo" role="status">
                Pontos livres • {passo === 2 ? atr : per} de{" "}
                {passo === 2 ? 3 : 5}
                <span>1d4 → 1d6 → 1d8</span>
              </div>
              {passo === 2
                ? Object.entries(talentos).map(([k, d]) => linha(k, d, atr))
                : Object.entries(tecnicas).map(([a, grupo]) => (
                    <div key={a}>
                      <h3>
                        {a} · {dado(pontos[a] ?? 0)}
                      </h3>
                      {Object.entries(grupo).map(([k, d]) => linha(k, d, per))}
                    </div>
                  ))}
              {passo === 3 && (
                <p>
                  Os dois espaços de Conhecimento são liberados por habilidades
                  específicas.
                </p>
              )}
            </>
          )}
          {passo === 4 && (
            <>
              <p>
                Sua especialidade concede uma passiva inerente e uma habilidade
                inicial gratuita. O custo em Estamina só vale durante a partida.
              </p>
              <div className="opcoes">
                {Object.entries(arsenal).map(([k, v]) => (
                  <button
                    key={k}
                    aria-pressed={arma === k}
                    onClick={() => {
                      if (arma !== k) {
                        armar(k);
                        aprender("");
                      }
                    }}
                  >
                    {k === "Chute Direto" && (
                      <span className="miniDireto" aria-hidden="true" />
                    )}
                    <strong>{k}</strong>
                    <p>{efeitos[v.passiva]}</p>
                  </button>
                ))}
              </div>
              {arma && (
                <>
                  <h3>Inerente · {arsenal[arma].passiva}</h3>
                  <p>Escolha uma habilidade inicial</p>
                  {Object.entries(arsenal[arma].opcoes).map(([k, t]) => (
                    <button
                      className="tecnica"
                      key={k}
                      aria-pressed={habilidade === k}
                      onClick={() => aprender(k)}
                    >
                      <small>{t}</small>
                      <strong>{k}</strong>
                      <p>{efeitos[k]}</p>
                    </button>
                  ))}
                </>
              )}
            </>
          )}
          {passo === 5 && (
            <>
              <p>
                {nome} {apelido && "“" + apelido + "”"} · {classe}{" "}
                {numero && "· Nº " + numero}
              </p>
              {resumoFormacao(dados)}
              <p>
                Esta ficha fica neste navegador. Exporte uma cópia para guardar.
              </p>
            </>
          )}
        </section>
      </div>
      <footer>
        {indice > 0 && <button onClick={() => ir(indice - 1)}>← Voltar</button>}
        <span role="alert">{erro}</span>
        <button disabled={ocupado} className="principal" onClick={avancar}>
          {passo === 5 ? "Salvar ficha" : "Continuar →"}
        </button>
      </footer>
    </dialog>
  );
}
