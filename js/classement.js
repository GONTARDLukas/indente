const [rangs] = await Promise.all([
    db.rpc("classement")
]);

if (rangs.error) return console.error(rangs.error);
const table = document.createElement("table");
table.id = "classement";
table.createCaption().textContent = "Classement";
const ligne = valeurs => {
    const tr = table.insertRow();
    valeurs.forEach(v => tr.insertCell().textContent = v);
};
ligne(["Rang", "Pseudo", "Points", "Taille"]);
rangs.data.forEach((r, i) => ligne([i + 1, r.pseudo, r.points, r.taille]));
liste.after(table);