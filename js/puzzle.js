(async () => {
  const $ = id => document.getElementById(id);
  const id = new URLSearchParams(location.search).get("id");
 
  const { data, error } = await db.from("puzzles")
    .select("titre, description, fonction, tests")
    .eq("id", id)
    .single();
 
  if (error) {
    $("titre").textContent = "Puzzle introuvable";
    return console.error(error);
  }
  $("titre").textContent = data.titre;
  $("description").textContent = data.description;
  $("tester").disabled = false;
  const editeur = CodeMirror.fromTextArea($("code"), {
    mode: "python",
    theme: "dracula",
    lineNumbers: true,
    indentUnit: 4,
    extraKeys: { Tab: cm => cm.execCommand("insertSoftTab") }
  });
  editeur.setValue(`def ${data.fonction}(n):\n    `);
  let worker;
  $("tester").onclick = () => {
    worker ||= new Worker("js/worker.js");
    let chrono;
    const terminer = texte => {
      clearTimeout(chrono);
      $("sortie").textContent = texte;
      $("tester").disabled = false;
    };
    const arreter = texte => { worker.terminate(); worker = null; terminer(texte); };
 
    $("tester").disabled = true;
    $("sortie").textContent = "Exécution… (le premier chargement de Python est plus long)";
    worker.onerror = () => arreter("Python n'a pas pu se charger.");
    worker.onmessage = ({ data: message }) => {
      if (message === "pret") {
        chrono = setTimeout(() => arreter("Temps dépassé : boucle infinie ?"), 5000);
        return;
      }
      const resultat = JSON.parse(message);
      terminer((resultat.reussi ? "Bravo, tous les tests passent !\n" : "") + resultat.texte);
    };
    worker.postMessage([editeur.getValue(), data.fonction, JSON.stringify(data.tests)]);
  };
})();