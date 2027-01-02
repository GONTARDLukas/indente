document.body.insertAdjacentHTML("beforeend", `
  <footer class="pied">
    <div>
      <a class="pied-logo" href="index.html">indente</a>
      <p>Apprendre Python, un puzzle à la fois.</p>
    </div>
    <nav aria-label="Informations légales">
      <a href="mentions-legales.html">Mentions légales</a>
      <a href="confidentialite.html">Confidentialité</a>
      <a href="conditions.html">Conditions d’utilisation</a>
    </nav>
    <small>© ${new Date().getFullYear()} Indente</small>
  </footer>
`);