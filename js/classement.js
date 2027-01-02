(async () => {
    const zone = document.getElementById("classements");
    const creer = (balise, texte = "", classe = "") => {
      const e = document.createElement(balise);
      e.textContent = texte;
      e.className = classe;
      return e;
    };
  
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;
    const moi = session.user.user_metadata.pseudo;
  
    // Les trois classements : nom du bouton, fonction SQL, colonnes
    const MODES = {
      taille: { nom: "Taille du code", rpc: "classement_taille",
        colonnes: ["Caractères"], valeurs: r => [r.taille] },
      points: { nom: "Points", rpc: "classement",
        colonnes: ["Points"], valeurs: r => [r.points] },
      general: { nom: "Général", rpc: "classement_general",
        colonnes: ["Points", "Puzzles", "Concision"],
        valeurs: r => [r.points, r.reussis, r.moyenne == null ? "-" : r.moyenne + " %"] }
    };
  
    const onglets = creer("div", "", "onglets");
    const choix = creer("select");
    choix.setAttribute("aria-label", "Choisir un puzzle");
    const resultat = creer("div");
    zone.replaceChildren(creer("h1", "Classement"), onglets, choix, resultat);
  
    const puzzles = await db.from("puzzles").select("id, titre").order("id");
    (puzzles.data || []).forEach(p => choix.add(new Option(p.titre, p.id)));
  
    let actif = "general", demande = 0;
    const versMoi = creer("button", "-> Ma place <-", "vers-moi");
    versMoi.type = "button";
    versMoi.onclick = () => resultat.querySelector("tr.moi")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    zone.append(versMoi);
    async function afficher() {
        
      const numero = ++demande; // pour ignorer une réponse arrivée trop tard
      const mode = MODES[actif];
      onglets.querySelectorAll("button").forEach(b =>
        b.setAttribute("aria-pressed", b.dataset.mode === actif));
      choix.hidden = actif !== "taille";
  
      const { data, error } = await db.rpc(mode.rpc,
        actif === "taille" ? { p_puzzle: Number(choix.value) } : {});
      if (numero !== demande) return;
      if (error) {
        console.error(error);
        return resultat.replaceChildren(creer("p", "Classement indisponible."));
      }
  
      const table = creer("table", "", "grand-classement");
      table.createCaption().textContent = `${data.length} participant${data.length > 1 ? "s" : ""}`;
      const ligne = (valeurs, classe = "") => {
        const tr = table.insertRow();
        tr.className = classe;
        valeurs.forEach(v => tr.insertCell().textContent = v);
      };
      ligne(["Rang", "Pseudo", ...mode.colonnes], "entete");
      data.forEach((r, i) => ligne(
        [["🥇", "🥈", "🥉"][i] || i + 1, r.pseudo, ...mode.valeurs(r)],
        r.pseudo === moi ? "moi" : ""));
      versMoi.hidden = !table.querySelector("tr.moi");
      resultat.replaceChildren(table);
    }
  
    for (const [cle, mode] of Object.entries(MODES)) {
      const bouton = creer("button", mode.nom);
      bouton.type = "button";
      bouton.dataset.mode = cle;
      bouton.onclick = () => { actif = cle; afficher(); };
      onglets.append(bouton);
    }
    choix.onchange = afficher;
    afficher();
  })();