import { resumoFormacao } from "./Criacao";
import { useState, useRef, useEffect } from "react";
import { classes, ficha, type Personagem } from "../tipos";
import { exportar, retrato } from "../servicos/local";
import { PainelPersonagem } from "../componentes/PainelPersonagem";
export type Modo = "Importar" | "Editar" | "Abrir" | "Excluir";
export function Ficha({
  p,
  modo,
  fechar,
  gravar,
}: {
  p: Personagem;
  modo: Modo;
  fechar: () => void;
  gravar: (p: Personagem, excluir?: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tela, ver] = useState(modo);
  const [foto, setFoto] = useState(p.foto);
  const [erro, msg] = useState("");
  const [ocupado, busy] = useState(false);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  function enviar(dados: Personagem, excluir = false) {
    try {
      gravar(dados, excluir);
      msg("");
    } catch (e) {
      msg((e as Error).message);
    }
  }
  const edita = tela === "Editar" || tela === "Importar";
  const { atual, maxima } = p.estamina;
  return (
    <dialog ref={ref} aria-labelledby="titulo" onCancel={fechar}>
      <div className="linha">
        <h2 id="titulo">
          {edita
            ? tela + " ficha"
            : tela === "Excluir"
              ? "Excluir ficha?"
              : "Ficha do jogador"}
        </h2>
        <button type="button" aria-label="Fechar" onClick={fechar}>
          ×
        </button>
      </div>
      {tela === "Excluir" ? (
        <>
          <p>
            Excluir <strong>{p.nome}</strong> desta biblioteca?
          </p>
          <footer>
            <button autoFocus onClick={fechar}>
              Cancelar
            </button>
            <button className="perigo" onClick={() => enviar(p, true)}>
              Excluir ficha
            </button>
          </footer>
        </>
      ) : edita ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const dados = ficha.safeParse({
              ...p,
              ...Object.fromEntries(f),
              foto,
              camisa: f.get("camisa") ? Number(f.get("camisa")) : undefined,
              nivel: Number(f.get("nivel")),
              origem: f.get("origem") || "A definir",
              armas: [
                ...new Set(
                  String(f.get("armas"))
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
                ),
              ],
              estamina: {
                atual: Number(f.get("atual")),
                maxima: Number(f.get("maxima")),
              },
            });
            if (!dados.success)
              return msg(
                "Confira o nome, a origem, até 3 armas de até 45 caracteres e a Estamina atual, que não pode ultrapassar a máxima.",
              );
            enviar(dados.data);
          }}
        >
          {p.formacao && (
            <p className="total">
              Classe e Arma mantêm os treinos e habilidades da criação. Origem e
              Estamina podem ser ajustadas manualmente.
            </p>
          )}
          <div className="foto">
            {foto && <img src={foto} alt="Retrato" />}
            <label>
              Foto opcional
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={ocupado}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  busy(true);
                  msg("");
                  try {
                    setFoto(await retrato(file));
                  } catch {
                    msg("Selecione uma imagem JPG, PNG ou WebP de até 8 MB.");
                  } finally {
                    busy(false);
                  }
                }}
              />
            </label>
            {foto && (
              <button type="button" onClick={() => setFoto(undefined)}>
                Remover
              </button>
            )}
          </div>
          <label>
            Nome
            <input name="nome" maxLength={60} required defaultValue={p.nome} />
          </label>
          <label>
            Apelido
            <input name="apelido" maxLength={40} defaultValue={p.apelido} />
          </label>
          <label>
            Camisa
            <input
              name="camisa"
              type="number"
              min="0"
              max="99"
              defaultValue={p.camisa}
            />
          </label>
          <label>
            Nível
            <input
              name="nivel"
              type="number"
              required
              min="1"
              max="12"
              defaultValue={p.nivel}
            />
          </label>
          <label>
            Classe
            <select
              disabled={!!p.formacao}
              name="classe"
              defaultValue={p.classe}
            >
              {classes.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Origem
            <input
              name="origem"
              maxLength={50}
              placeholder="A definir"
              defaultValue={p.origem}
            />
          </label>
          <label className="total">
            Armas (até 3, separadas por vírgula)
            <input
              readOnly={!!p.formacao}
              name="armas"
              placeholder="Chute Direto, Percepção Espacial"
              defaultValue={p.armas.join(", ")}
            />
          </label>
          <label>
            Estamina atual
            <input
              type="number"
              name="atual"
              required
              min={0}
              max={99}
              defaultValue={atual}
            />
          </label>
          <label>
            Estamina máxima
            <input
              type="number"
              name="maxima"
              required
              min={1}
              max={99}
              defaultValue={maxima}
            />
          </label>
          <footer>
            <button type="button" onClick={fechar}>
              Cancelar
            </button>
            <button disabled={ocupado} className="principal">
              Salvar ficha
            </button>
          </footer>
        </form>
      ) : (
        <>
          <div className="resumo">
            <PainelPersonagem p={p} />
          </div>
          {(["Estamina", "Disparadas"] as const).map((x) => {
            const est = x === "Estamina",
              valor = est ? atual : (p.disparadas ?? 2),
              max = est ? maxima : 2;
            const mudar = (v: number) =>
              enviar(
                est
                  ? { ...p, estamina: { atual: v, maxima } }
                  : { ...p, disparadas: v },
              );
            return (
              <div key={x} className="controle">
                <strong>{x}</strong>
                <button
                  aria-label={"Gastar " + x}
                  disabled={!valor}
                  onClick={() => mudar(valor - 1)}
                >
                  −
                </button>
                {valor}/{max}
                <button
                  aria-label={"Restaurar " + x}
                  disabled={valor >= max}
                  onClick={() => mudar(valor + 1)}
                >
                  +
                </button>
              </div>
            );
          })}
          {resumoFormacao(p)}
          <footer>
            <button onClick={() => exportar(p)}>Exportar JSON</button>
            <button className="principal" onClick={() => ver("Editar")}>
              Editar ficha
            </button>
          </footer>
        </>
      )}
      {erro && (
        <p role="alert" className="perigo">
          {erro}
        </p>
      )}
    </dialog>
  );
}
