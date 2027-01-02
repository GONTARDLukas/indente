// Popup de résultat : anneau des tests réussis + classements
async function afficherResultat(puzzle, reussis, total, message) {
    let popup = document.getElementById("resultat");
    if (!popup) {
      popup = document.createElement("dialog");
      popup.id = "resultat";
      document.body.append(popup);
    }
    const pourcent = total ? (100 * reussis / total) : 0;
    popup.innerHTML = `
      <canvas width="640" height="520" style="width:320px;max-width:100%" role="img"
              aria-label="${message} ${reussis} tests cachés réussis sur ${total}"></canvas>
      <div class="tableaux-classement"></div>
      <form method="dialog"><button class="close-popup">Fermer</button></form>`;
    popup.showModal();

    const ctx = popup.querySelector("canvas").getContext("2d");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    function ecrire(texte, y, taille, couleur = "#d4e1ff") {
      ctx.font = `bold ${taille}px system-ui, sans-serif`;
      ctx.fillStyle = couleur;
      ctx.fillText(texte, 320, y, 600);
    }
    function arc(part, couleur) {
      const debut = -Math.PI / 2;
      ctx.beginPath();
      ctx.arc(320, 260, 140, debut, debut + part * 2 * Math.PI);
      ctx.strokeStyle = couleur;
      ctx.lineWidth = 30;
      ctx.stroke();
    }

    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let depart;

    function animer(temps) {
      depart ??= temps;
      const t = calme ? 1 : Math.min((temps - depart) / 900, 1);
      const p = pourcent * (1 - (1 - t) ** 3); // ralentit à la fin

      ctx.clearRect(0, 0, 640, 520);
      ecrire(message, 45, 44);
      arc(1, "#24367b");
      if (p > 0) arc(p / 100, "#4fd694");
      ecrire(Math.round(p) + " %", 260, 68);
      ecrire(`${reussis} / ${total} tests cachés réussis`, 475, 32, "#97b3ff");

      if (t < 1) requestAnimationFrame(animer);
    }
    requestAnimationFrame(animer);
    ecrire(`${reussis} / ${total} tests cachés réussis`, 475, 32, "#97b3ff");
      const [taille, points] = await Promise.all([
        db.rpc("classement_taille", { p_puzzle: puzzle }),
        db.rpc("classement")
      ]);
    
      const zone = popup.querySelector(".tableaux-classement, .tableaux");
      const onglets = document.createElement("div");
      onglets.className = "onglets";
      zone.replaceChildren(onglets);
      const { data: { session } } = await db.auth.getSession();
      const moi = session?.user.user_metadata.pseudo;
      function ajouter(titre, lignes, visible) {
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.textContent = titre;
        bouton.setAttribute("aria-pressed", visible);
    
        const bloc = document.createElement("div");
        bloc.className = "bloc-classement";
        bloc.hidden = !visible;
        const table = document.createElement("table");
        const voir = document.createElement("button");
        voir.type = "button";
        voir.className = "voir-tout";
    
        let tout = false;
        const maPlace = lignes.findIndex(l => l[0] === moi);
    
        function inserer(valeurs, classe = "") {
          const tr = table.insertRow();
          tr.className = classe;
          valeurs.forEach(v => tr.insertCell().textContent = v);
        }
    
        function dessiner() {
          table.replaceChildren();
          const n = lignes.length;
          table.createCaption().textContent = `${n} participant${n > 1 ? "s" : ""}`;
          lignes.slice(0, tout ? n : 5)
            .forEach((l, i) => inserer([i + 1, ...l], i === maPlace ? "moi" : ""));
          if (!tout && maPlace >= 5) {
            if (maPlace > 5) inserer(["…", "…", "…"]);
            inserer([maPlace + 1, ...lignes[maPlace]], "moi");
          }
          voir.textContent = tout ? "Réduire" : "Voir tout";
          voir.hidden = n <= 5;
        }
        voir.onclick = () => { tout = !tout; dessiner(); };
        dessiner();
    
        bouton.onclick = () => {
          zone.querySelectorAll(".bloc-classement").forEach(b => b.hidden = b !== bloc);
          onglets.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === bouton));
        };
        onglets.append(bouton);
        bloc.append(table, voir);
        zone.append(bloc);
      }
    
      if (!taille.error) ajouter("Taille du code", taille.data.map(r => [r.pseudo, r.taille + " car."]), true);
      if (!points.error) ajouter("Points", points.data.map(r => [r.pseudo, r.points + " pts"]), false);
    }