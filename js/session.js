(async () => {
    const { data: { session } } = await db.auth.getSession();
    const page = document.body.dataset.page;
  
    if (!session && page === "protegee") return location.replace("connexion.html");
    if (session && page === "invite") return location.replace("challenges.html");
  
    document.querySelectorAll("[data-si='connecte']").forEach(e => e.hidden = !session);
    document.querySelectorAll("[data-si='invite']").forEach(e => e.hidden = !!session);
  
    document.getElementById("deconnexion")?.addEventListener("click", async () => {
      await db.auth.signOut();
      location.href = "index.html";
    });
  })();