// Tout ce qui parle à Supabase. Chaque fonction lève une erreur en cas d'échec.
const api = {
  async lire(requete) {
    const { data, error } = await requete;
    if (error) throw error;
    return data;
  },
  puzzle(id) {
    return this.lire(db.from("puzzles")
      .select("titre, description, fonction, tests").eq("id", id).single());
  },
  brouillon(id) {
    return this.lire(db.from("brouillons").select("code").eq("puzzle", id).maybeSingle());
  },
  sauver(id, code) {
    return this.lire(db.from("brouillons")
      .upsert({ puzzle: id, code }, { onConflict: "user_id,puzzle" }));
  },
  entreesCachees(id) {
    return this.lire(db.rpc("entrees_cachees", { p_puzzle: id }));
  },
  valider(id, code, resultats) {
    return this.lire(db.rpc("valider", { p_puzzle: id, p_code: code, p_resultats: resultats }));
  }
};
