

const ongletInscription = document.getElementById('tab-inscription');

if (ongletInscription && location.hash === '#form-inscription') {
    ongletInscription.checked = true;
}

document.querySelectorAll('.popup form').forEach((form) => {
    form.addEventListener('submit', (e) => e.preventDefault());
});