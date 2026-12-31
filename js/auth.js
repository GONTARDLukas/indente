const $ = id => document.getElementById(id);
const afficher = texte => $("message").textContent = texte;
const saisie = () => ({ email: $("email").value.trim(), password: $("mdp").value });

$("inscrire").onclick = async () => {
  const { data, error } = await db.auth.signUp(saisie());
  if (error) return afficher(error.message);
  afficher(data.session ? "Compte créé, vous êtes connecté." : "Vérifiez vos e-mails.");
};