// La page du puzzle : affichage et boutons
const $ = id => document.getElementById(id);
const idPuzzle = Number(new URLSearchParams(location.search).get("id"));

const icone = forme =>
  `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">${forme}</svg>`;
const PLAY = icone('<path d="M7 4l13 8-13 8z"/>');
const STOP = icone('<rect x="5" y="5" width="14" height="14"/>');

let puzzle, editeur;
const boutonsTest = [];

const tousLesBoutons = () => [...boutonsTest, $("tester"), $("soumettre")];

// Bloque les boutons pendant une action et affiche ses erreurs
async function occupe(action) {
  tousLesBoutons().forEach(b => b.disabled = true);
  try {
    await action();
  } catch (e) {
    console.error(e);
    $("sortie").textContent = e.message;
  } finally {
    tousLesBoutons().forEach(b => b.disabled = false);
  }
}

// Lance les tests visibles dont on donne les numéros
function tester(numeros) {
  return occupe(async () => {
    const icones = forme => numeros.forEach(i => boutonsTest[i].querySelector("svg").outerHTML = forme);
    icones(STOP);
    $("sortie").textContent = "Exécution…";
    try {
      const r = await executerPython(editeur.getValue(), puzzle.fonction, numeros.map(i => puzzle.tests[i]));
      numeros.forEach((i, k) => {
        boutonsTest[i].classList.toggle("reussi", r.bons[k] === true);
        boutonsTest[i].classList.toggle("rate", r.bons[k] !== true);
      });
      const verdict = r.reussi ? "Bravo, test(s) réussi(s) !" : "Il reste des erreurs.";
      $("sortie").textContent = verdict + "\n" + r.texte;
    } finally {
      icones(PLAY);
    }
  });
}

// Lance les tests cachés et enregistre la réussite
function valider() {
  return occupe(async () => {
    const contenu = $("soumettre").innerHTML;
    $("soumettre").textContent = "Chargement…";
    try {
      const code = editeur.getValue();
      const entrees = await api.entreesCachees(idPuzzle);
      const r = await executerPython(code, puzzle.fonction, entrees.map(a => [a, null]));
      const bilan = await api.valider(idPuzzle, code, r.valeurs);
      const message = bilan.reussis === bilan.total ? "Puzzle validé !" : "Encore un effort !";
      await afficherResultat(idPuzzle, bilan.reussis, bilan.total, message);
    } finally {
      $("soumettre").innerHTML = contenu;
    }
  });
}

function creerEditeur() {
  editeur = CodeMirror.fromTextArea($("code"), {
    mode: "python", theme: "dracula", lineNumbers: true, indentUnit: 4,
    extraKeys: { Tab: cm => cm.execCommand("insertSoftTab") }
  });
  editeur.on("change", () => {
    $("taille").textContent = editeur.getValue().length;
    boutonsTest.forEach(b => b.classList.remove("reussi", "rate"));
  });
}

// Enregistre le code 1 seconde après la dernière frappe
function activerSauvegarde() {
  let attente, aSauver = false;
  async function sauvegarder() {
    clearTimeout(attente);
    if (!aSauver) return;
    aSauver = false;
    try { await api.sauver(idPuzzle, editeur.getValue()); }
    catch (e) { aSauver = true; console.error(e); }
  }
  editeur.on("change", () => {
    aSauver = true;
    clearTimeout(attente);
    attente = setTimeout(sauvegarder, 1000);
  });
  document.addEventListener("visibilitychange", () => document.hidden && sauvegarder());
}

function creerBoutons() {
  puzzle.tests.forEach((_, i) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "test";
    bouton.innerHTML = `${PLAY} Test ${i + 1}`;
    bouton.onclick = () => tester([i]);
    boutonsTest.push(bouton);
    $("tests").append(bouton);
  });
  $("tester").onclick = () => tester(puzzle.tests.map((_, i) => i));
  $("soumettre").onclick = valider;
  $("tester").disabled = false;
}

async function demarrer() {
  try {
    puzzle = await api.puzzle(idPuzzle);
  } catch (e) {
    $("titre").textContent = "Puzzle introuvable";
    return console.error(e);
  }
  $("titre").textContent = puzzle.titre;
  $("description").textContent = puzzle.description;

  creerEditeur();
  let brouillon;
  try { brouillon = await api.brouillon(idPuzzle); } catch (e) { console.error(e); }
  editeur.setValue(brouillon?.code ?? `def ${puzzle.fonction}(n):\n    `);
  activerSauvegarde();
  creerBoutons();
}

demarrer();
