// Shows the version people will get. Asking also wakes the server, which
// sleeps when idle, so the download itself starts sooner.
const SERVER = 'https://kubo-mobile-app.onrender.com';
const { t } = window.kuboLanguage;
let version = null;

function drawRelease() {
  document.getElementById('release').textContent = version
    ? t('Version {version}, straight from the Kubo team.', { version })
    : t('The latest version, straight from the Kubo team.');
}

document.addEventListener('kubo:language', drawRelease);

fetch(`${SERVER}/api/app/version`)
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
  .then(({ data }) => {
    if (typeof data?.version !== 'string') return;
    version = data.version;
    drawRelease();
  })
  .catch(() => {
    // The page already says "the latest version", which stays true.
  });
