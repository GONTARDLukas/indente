document.body.insertAdjacentHTML("afterbegin", `
<header>
<img id="logo" src="src/indente-logo-transparent.svg">
<nav>
    <a href="index.html">Accueil</a>
    <a href="challenges.html">Challenges</a>
    <a>About</a>

</nav>
<div class="login-buttons" data-si="invite" hidden>
    <a href="connexion.html#connexion">Se connecter</a>
    <a href="connexion.html#inscription">S'enregistrer</a>
</div>
<button id="deconnexion" data-si="connecte" hidden>Se déconnecter</button>
</header>
`);