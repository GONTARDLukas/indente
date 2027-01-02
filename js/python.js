// Exécute du Python dans le worker, avec une limite de 5 secondes
let worker;

function executerPython(code, fonction, tests) {
  worker ||= new Worker("js/worker.js");
  return new Promise((resolve, reject) => {
    let chrono;
    const arreter = message => {
      clearTimeout(chrono);
      worker.terminate();
      worker = null;
      reject(new Error(message));
    };
    worker.onerror = () => arreter("Python n'a pas pu se charger.");
    worker.onmessage = ({ data }) => {
      if (data === "pret") {
        chrono = setTimeout(() => arreter("Temps dépassé : boucle infinie ?"), 5000);
        return;
      }
      clearTimeout(chrono);
      resolve(JSON.parse(data));
    };
    worker.postMessage([code, fonction, JSON.stringify(tests)]);
  });
}
