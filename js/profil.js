(async () => {
    const $ = id => document.getElementById(id);
    const dire = texte => $("message").textContent = texte;
    const { data: { session } } = await db.auth.getSession();
    if (!session) return;
    const moi = session.user.id;
  
    const { data } = await db.from("profils").select("pseudo").eq("id", moi).single();
    $("pseudo").value = data?.pseudo ?? "";
    $("email").value = session.user.email;
  
    $("form-pseudo").onsubmit = async e => {
      e.preventDefault();
      const pseudo = $("pseudo").value.trim();
      if (pseudo.length < 3) return dire("3 caractères minimum.");
      const { error } = await db.from("profils").update({ pseudo }).eq("id", moi);
      if (error) return dire(error.code === "23505" ? "Ce pseudo est déjà pris." : "Échec de la modification.");
      await db.auth.updateUser({ data: { pseudo } });
      dire("Pseudo modifié.");
    };
  
    $("form-mdp").onsubmit = async e => {
      e.preventDefault();
      if ($("mdp").value !== $("mdp2").value) return dire("Les mots de passe sont différents.");
      const { error } = await db.auth.updateUser({ password: $("mdp").value });
      if (error) return dire("Échec : " + error.message);
      e.target.reset();
      dire("Mot de passe modifié.");
    };
  
    $("form-email").onsubmit = async e => {
      e.preventDefault();
      const email = $("email").value.trim();
      console.log(email)
      const { data, error } = await db.auth.updateUser({ email });
      if (error) return dire("Échec : " + error.message);
      dire(data.user.new_email
        ? "Un e-mail de confirmation a été envoyé."
        : "Adresse modifiée.");
    };
  })();