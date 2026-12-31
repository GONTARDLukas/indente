const $ = id => document.getElementById(id);

$("form-inscription").onsubmit = async (event) => {
  event.preventDefault(); // empêche le rechargement
  const message = $("msg-inscription");

  if ($("new-mdp").value !== $("mdp-2").value) {
    message.textContent = "Les mots de passe sont différents.";
    return;
  }
  const { data, error } = await db.auth.signUp({
    email: $("mail").value.trim(),
    password: $("new-mdp").value,
    options: { data: { pseudo: $("pseudo").value.trim() } }
  });
  if (error) message.textContent = error.message;
  else message.textContent = data.session ? "Compte créé !" : "Vérifiez vos e-mails.";
};

$("form-connexion").onsubmit = async (event) => {
  event.preventDefault();
  const { error } = await db.auth.signInWithPassword({
    email: $("email").value.trim(),
    password: $("mdp").value
  });
  if (error) $("msg-connexion").textContent = "E-mail ou mot de passe incorrect.";
  else location.href = "index.html";
};