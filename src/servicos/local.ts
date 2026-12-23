import { backup, biblioteca, type Personagem } from "../tipos";
const chave = "blue-lock-rpg-dnv:biblioteca:v1";
export function carregar() {
  try {
    return biblioteca.parse(JSON.parse(localStorage.getItem(chave) ?? "[]"));
  } catch {
    return null;
  }
}
export function salvar(antes: Personagem[], lista: Personagem[]) {
  if (JSON.stringify(carregar()) !== JSON.stringify(antes))
    throw Error("A biblioteca mudou em outra aba. Recarregue antes de salvar.");
  try {
    localStorage.setItem(chave, JSON.stringify(biblioteca.parse(lista)));
  } catch {
    throw Error(
      "Não foi possível salvar. Confira o espaço e as permissões do navegador.",
    );
  }
}
export function exportar(p: Personagem) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify({ versao: 1, personagem: p }, null, 2)], {
      type: "application/json",
    }),
  );
  link.download = p.nome.replace(/[^\p{L}0-9-]/gu, "_") + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
export async function importar(file: File) {
  if (file.size > 1200000) throw Error();
  const { personagem } = backup.parse(JSON.parse(await file.text()));
  return { ...personagem, id: crypto.randomUUID() };
}
export async function retrato(file: File) {
  if (
    file.size > 8000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error();
  const img = await createImageBitmap(file);
  const lado = Math.min(img.width, img.height);
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  c.getContext("2d")!.drawImage(
    img,
    (img.width - lado) / 2,
    (img.height - lado) / 2,
    lado,
    lado,
    0,
    0,
    256,
    256,
  );
  img.close();
  return c.toDataURL("image/jpeg", 0.85);
}
