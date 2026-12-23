import { useEffect, useState } from "react";
import { Navegacao, secoes } from "./componentes/Navegacao";
import { Biblioteca } from "./telas/Biblioteca";
const ler = () => secoes.find((s) => `#${s.id}` === location.hash) ?? secoes[0];
export function App() {
  const [secao, setSecao] = useState(ler);
  useEffect(() => {
    const mudar = () => setSecao(ler());
    addEventListener("hashchange", mudar);
    return () => removeEventListener("hashchange", mudar);
  }, []);
  return (
    <>
      <Navegacao atual={secao.id} />
      <main>
        <div hidden={secao.id !== "fichas"}>
          <Biblioteca />
        </div>
        {secao.id !== "fichas" && (
          <>
            <header>
              <h1>{secao.nome}</h1>
            </header>
            <p className="breve">Em desenvolvimento.</p>
          </>
        )}
      </main>
    </>
  );
}
