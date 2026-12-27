const FREE_GROUP_CONFIG = {
  trackingParams: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'tintim_fbid', 'fbclid']
};

// Sem evento Lead aqui (decisão do dono, 27/12/2026): estas páginas são de
// embaixador, tráfego orgânico. O Instagram acrescenta "fbclid" a todo link
// da bio, do direct e dos stories, então a regra antiga marcava como Lead do
// tráfego pago quem nunca viu anúncio e ensinava o Meta com público errado.
function dispararLeadSeElegivel() {}

function buildTrackedUrl(baseUrl) {
  const urlParams = new URLSearchParams(window.location.search);
  const trackedParams = new URLSearchParams();
  FREE_GROUP_CONFIG.trackingParams.forEach((param) => {
    const value = urlParams.get(param);
    if (value) trackedParams.set(param, value);
  });
  const query = trackedParams.toString();
  return query ? `${baseUrl}?${query}` : baseUrl;
}

function setupFreeGroupCtas() {
  document.querySelectorAll('[data-free-group-cta]').forEach((button) => {
    const baseUrl = button.getAttribute('href');
    if (!baseUrl) return;

    const finalUrl = buildTrackedUrl(baseUrl);
    button.setAttribute('href', finalUrl);

    button.addEventListener('click', () => {
      dispararLeadSeElegivel();
    });
  });
}

setupFreeGroupCtas();