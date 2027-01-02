document.body.insertAdjacentHTML("afterbegin", `
<header>
<img id="logo" src="src/indente-logo-transparent.svg">
<nav>
    <a href="index.html">Accueil</a>
    <a href="challenges.html">Challenges</a>
    <a href="classement.html">Classement</a>
    <a>About</a>

</nav>
<div class="login-buttons" data-si="invite" hidden>
    <a href="connexion.html#connexion">Se connecter</a>
    <a href="connexion.html#inscription">S'enregistrer</a>
</div>
<div id="profil-tools">
<a id="profil" href="profil.html" data-si="connecte" hidden>
<svg xmlns="http://www.w3.org/2000/svg" fill="#ffffff" viewBox="0 0 24 24" stroke="#ffffff" color="rgb(255, 255, 255)"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><!-- Uploaded to: SVG Repo, www.svgrepo.com, Generator: SVG Repo Mixer Tools --><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"></path></g></svg>
<p id="profil-pseudo"></p>

</a>

<button id="deconnexion" data-si="connecte" hidden>Se déconnecter</button>
</div>

</header>
`);

(async()=>{
    const { data: { session } } = await db.auth.getSession();

    const pseudo = document.getElementById("profil-pseudo")
    pseudo.textContent = session?.user.user_metadata.pseudo;
    console.log(session?.user.user_metadata.pseudo)
})();
