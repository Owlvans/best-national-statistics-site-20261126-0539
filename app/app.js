// NusaData router — hash routes, province explorer state, active nav.
(function () {
  var V = window.NDViews;
  var state = { province: 'Jakarta (DKI)', sort: 'pop' };
  var routes = {
    '/': V.overviewPage, '/population': V.populationPage, '/economy': V.economyPage,
    '/labour': V.labourPage, '/about': V.aboutPage
  };
  function currentPath() {
    var h = window.location.hash.replace(/^#/, '');
    return h === '' ? '/' : h;
  }
  function render() {
    var path = currentPath();
    var main = document.getElementById('main');
    if (path === '/provinces') {
      main.innerHTML = V.provincesPage(state.province, state.sort);
      wireProvinceControls();
    } else {
      var view = routes[path] || V.overviewPage;
      main.innerHTML = view();
    }
    var links = document.querySelectorAll('nav a');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href').replace(/^#/, '');
      links[i].classList.toggle('active', href === path);
    }
    window.scrollTo(0, 0);
  }
  function wireProvinceControls() {
    var sel = document.getElementById('province-select');
    var sort = document.getElementById('sort-select');
    if (sel) sel.addEventListener('change', function () { state.province = sel.value; render(); });
    if (sort) sort.addEventListener('change', function () { state.sort = sort.value; render(); });
  }
  window.addEventListener('hashchange', render);
  render();
})();
