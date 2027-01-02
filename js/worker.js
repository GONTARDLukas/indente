// Exécute Python à part : la page reste utilisable même avec une boucle infinie
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
const pret = loadPyodide();
 
const PYTHON = `
import json, io, contextlib
 
def lancer(code, fonction, tests):
    bons = []
    valeurs = [] 
    sortie, lignes, reussi = io.StringIO(), [], True
    with contextlib.redirect_stdout(sortie):
        try:
            espace = {}
            exec(code, espace)
            for arguments, attendu in json.loads(tests):
                resultat = espace[fonction](*arguments)
                bon = resultat == attendu and isinstance(resultat, bool) == isinstance(attendu, bool)
                bons.append(bon)
                valeurs.append(resultat)
                reussi = reussi and bon
                appel = f"{fonction}({', '.join(map(repr, arguments))})"
                lignes.append(f"{appel} → {resultat!r} (attendu {attendu!r})")
        except Exception as erreur:
            reussi = False
            lignes.append(f"{type(erreur).__name__} : {erreur}")
    texte = "\\n".join(lignes) + "\\n" + sortie.getvalue()[:2000]
    return json.dumps({"reussi": reussi, "bons": bons, "texte": texte, "valeurs": valeurs}, default=repr)
`;
 
onmessage = async ({ data }) => {
  const py = await pret;
  py.runPython(PYTHON);
  postMessage("pret");
  postMessage(py.globals.get("lancer")(...data));
};