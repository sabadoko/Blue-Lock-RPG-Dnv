import { useState } from "react";
import { Icone } from "../componentes/Icone";
import { PainelPersonagem, type Acao } from "../componentes/PainelPersonagem";
import { demonstracao } from "../dados/demonstracao";
import type { Personagem } from "../tipos";

export function Biblioteca() {
  const [lista, setLista] = useState<Personagem[]>(demonstracao);
  const [aviso, setAviso] = useState("");
  const [excluir, setExcluir] = useState<Personagem | null>(null);
  const agir = (p: Personagem, a: Acao) => {
    setAviso("");
    if (a === "Excluir") setExcluir(p);
    else if (a === "Duplicar") setLista((l) => l.flatMap((x) => (x.id === p.id ? [x, { ...x, id: crypto.randomUUID(), nome: `${x.nome} (cópia)` }] : [x])));
    else setAviso(`${a} ficha: em desenvolvimento.`);
  };
  const criar = () => setAviso("A criação de fichas chega na versão 0.2.");
  return (
    <>
      <header>
        <h1>Minhas Fichas</h1>
        <p>{lista.length === 1 ? "1 personagem" : `${lista.length} personagens`}</p>
        <button className="demo" onClick={() => setLista(lista.length ? [] : demonstracao)}>{lista.length ? "Ver biblioteca vazia" : "Restaurar demonstração"}</button>
      </header>
      <p className="aviso" role="status">{aviso}</p>
      {excluir && (
        <div className="confirmar" role="alertdialog" aria-label="Confirmar exclusão">
          <p>Excluir a ficha de {excluir.nome}?</p>
          <button autoFocus onClick={() => setExcluir(null)}>Cancelar</button>
          <button className="perigo" onClick={() => { setLista((l) => l.filter((x) => x.id !== excluir.id)); setExcluir(null); }}>Excluir ficha</button>
        </div>
      )}
      {lista.map((p) => <PainelPersonagem key={p.id} p={p} aoAgir={(a) => agir(p, a)} />)}
      {lista.length ? (
        <button className="nova" onClick={criar}><Icone nome="criar" />Criar nova ficha</button>
      ) : (
        <section className="vazio">
          <h2>Seu elenco está vazio</h2>
          <p>Crie o primeiro personagem para vê-lo aqui.</p>
          <button className="principal" onClick={criar}>Criar nova ficha</button>
        </section>
      )}
    </>
  );
}
