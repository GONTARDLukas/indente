// En dehors de la fonction : Python n'est chargé qu'une fois
let worker;
const boutonsTest = new Map(); // test → son bouton

// Lance les tests donnés et renvoie true s'ils réussissent tous
function test(fonction, tests, editeur) {
  const sortie = document.getElementById("sortie");
  const boutons = document.querySelectorAll("#tests button, #tester, #soumettre");
  worker ||= new Worker("js/worker.js");
  boutons.forEach(b => b.disabled = true);
  sortie.textContent = "Exécution… (le premier chargement de Python est plus long)";

  return new Promise(resolve => {
    let chrono;
    const terminer = (texte, reussi) => {
      clearTimeout(chrono);
      sortie.textContent = texte;
      boutons.forEach(b => b.disabled = false);
      resolve(reussi);
    };
    const arreter = texte => { worker.terminate(); worker = null; terminer(texte, false); };

    worker.onerror = () => arreter("Python n'a pas pu se charger.");
    worker.onmessage = ({ data: message }) => {
      if (message === "pret") {
        chrono = setTimeout(() => arreter("Temps dépassé : boucle infinie ?"), 5000);
        return;
      }
      const r = JSON.parse(message);
      tests.forEach((unTest, k) => {
        const bouton = boutonsTest.get(unTest);
        bouton.classList.toggle("reussi", r.bons[k] === true);
        bouton.classList.toggle("rate", r.bons[k] !== true);
      });
      let verdict = "Il reste des erreurs."
      if(r.reussi){
        verdict = "Bravo, test(s) réussi(s) !";

      }

      terminer(verdict + "\n" + r.texte, r.reussi);
    };
    worker.postMessage([editeur.getValue(), fonction, JSON.stringify(tests)]);
  });
}

(async () => {
  const $ = id => document.getElementById(id);
  const id = Number(new URLSearchParams(location.search).get("id"));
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

  const editeur = CodeMirror.fromTextArea($("code"), {
    mode: "python", theme: "dracula", lineNumbers: true, indentUnit: 4,
    extraKeys: { Tab: cm => cm.execCommand("insertSoftTab") }
  });
  editeur.setValue(`def ${data.fonction}(n):\n    `);
  const compter = () => $("taille").textContent = editeur.getValue().length;
  editeur.on("change", compter);
  editeur.on("change", () => boutonsTest.forEach(b => b.classList.remove("reussi", "rate")));
  compter();

  data.tests.forEach((unTest, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("test");
    button.textContent = "Test " + (i + 1);
    // [unTest] : une liste qui ne contient que ce test
    button.onclick = () => test(data.fonction, [unTest], editeur);
    boutonsTest.set(unTest, button);
    $("tests").append(button);
  });

  $("tester").disabled = false;
  $("tester").onclick = () => test(data.fonction, data.tests, editeur);

  // Fonctionne seulement si la page contient un bouton id="soumettre"
  $("soumettre")?.addEventListener("click", async () => {
    if (!await test(data.fonction, data.tests, editeur)) return;
    const { error } = await db.from("progres").insert({ puzzle: id });
    const ok = !error || error.code === "23505";
    $("sortie").textContent += ok ? "\nPuzzle validé !" : "\nScore non enregistré.";
  });
})();