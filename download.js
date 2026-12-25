// Shows the version people will get. Asking also wakes the server, which
// sleeps when idle, so the download itself starts sooner.
const SERVER = 'https://kubo-mobile-app.onrender.com';

fetch(`${SERVER}/api/app/version`)
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
  .then(({ data }) => {
    if (typeof data?.version !== 'string') return;
    document.getElementById('release').textContent = `Version ${data.version}, straight from the Kubo team.`;
  })
  .catch(() => {
    // The page already says "the latest version", which stays true.
  });
