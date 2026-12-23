import { Jogo } from "./Jogo";
import { Criacao } from "./Criacao";
import { useRef, useState } from "react";
import { Icone } from "../componentes/Icone";
import { PainelPersonagem, type Acao } from "../componentes/PainelPersonagem";
import { demonstracao } from "../dados/demonstracao";
import type { Personagem } from "../tipos";
import { carregar, salvar, exportar, importar } from "../servicos/local";
import { Ficha, type Modo } from "./Ficha";

export function Biblioteca() {
  const [editando, editar] = useState(false);
  const [criando, criarNova] = useState(false);
  const [lista, setLista] = useState(carregar);
  const [exemplos, mostrar] = useState(false);
  const [aviso, msg] = useState("");
  const [janela, abrir] = useState<{ p: Personagem; modo: Modo }>();
  const arquivo = useRef<HTMLInputElement>(null);
  if (!lista)
    return (
      <p role="alert">
        Não foi possível ler suas fichas. Verifique o armazenamento do
        navegador. Os dados foram preservados.
      </p>
    );
  function gravar(p: Personagem, excluir = false) {
    if (!lista) return;
    const existe = lista.some((x) => x.id === p.id);
    const nova = excluir
      ? lista.filter((x) => x.id !== p.id)
      : existe
        ? lista.map((x) => (x.id === p.id ? p : x))
        : [...lista, p];
    salvar(lista, nova);
    editar(false);
    setLista(nova);
    criarNova(false);
    mostrar(false);
    if (janela?.modo === "Abrir" && !excluir) abrir({ p, modo: "Abrir" });
    else abrir(undefined);
    msg(excluir ? "Ficha excluída." : "Ficha salva neste navegador.");
  }
  function agir(p: Personagem, a: Acao) {
    msg("");
    if (a === "Exportar") return exportar(p);
    if (a === "Duplicar") {
      try {
        gravar({
          ...p,
          id: crypto.randomUUID(),
          nome: p.nome.slice(0, 52) + " (cópia)",
        });
      } catch (e) {
        msg((e as Error).message);
      }
    } else {
      if (a === "Abrir") window.scrollTo(0, 0);
      abrir({ p, modo: a });
    }
  }
  if (janela?.modo === "Abrir")
    return (
      <>
        <Jogo
          p={janela.p}
          salvar={gravar}
          editar={() => editar(true)}
          fechar={() => abrir(undefined)}
        />
        {editando && (
          <Ficha
            p={janela.p}
            modo="Editar"
            fechar={() => editar(false)}
            gravar={gravar}
          />
        )}
      </>
    );
  const criar = () => criarNova(true);
  return (
    <>
      <header>
        <h1>Minhas Fichas</h1>
        <p>
          {lista.length === 1 ? "1 personagem" : lista.length + " personagens"}
        </p>
        <button className="demo" onClick={() => arquivo.current?.click()}>
          Importar JSON
        </button>
        <input
          hidden
          ref={arquivo}
          type="file"
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              const p = await importar(f);
              abrir({ p, modo: "Importar" });
              msg("");
            } catch {
              msg(
                "Arquivo inválido. Escolha uma ficha JSON exportada pelo site.",
              );
            }
          }}
        />
      </header>
      <div className="barra">
        <span role="status">
          {aviso || "Fichas salvas apenas neste navegador."}
        </span>
        <button aria-expanded={exemplos} onClick={() => mostrar(!exemplos)}>
          {exemplos ? "Ocultar exemplos" : "Ver exemplos"}
        </button>
      </div>
      {lista.map((p) => (
        <PainelPersonagem key={p.id} p={p} aoAgir={(a) => agir(p, a)} />
      ))}
      {!lista.length && !exemplos ? (
        <section className="vazio">
          <h2>Seu elenco está vazio</h2>
          <p>Crie um jogador ou importe uma ficha.</p>
          <button className="principal" onClick={criar}>
            Criar nova ficha
          </button>
        </section>
      ) : (
        <button className="nova" onClick={criar}>
          <Icone nome="criar" />
          Criar nova ficha
        </button>
      )}
      {exemplos && (
        <section className="exemplos">
          <h2>Exemplos</h2>
          <p>Selecione um jogador para criar sua própria cópia.</p>
          {demonstracao.map((p) => (
            <PainelPersonagem
              key={p.id}
              p={p}
              aoAgir={() =>
                abrir({
                  modo: "Importar",
                  p: { ...p, id: crypto.randomUUID() },
                })
              }
            />
          ))}
        </section>
      )}
      {criando && <Criacao salvar={gravar} fechar={() => criarNova(false)} />}
      {janela && (
        <Ficha {...janela} fechar={() => abrir(undefined)} gravar={gravar} />
      )}
    </>
  );
}
