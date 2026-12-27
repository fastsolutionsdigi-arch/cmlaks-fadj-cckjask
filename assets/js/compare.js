/* Lane: switch between the current dashboard, the new one, and both side by side.
   Loaded before app.js, so the menu can remember which dashboard was opened last.
   To drop it later: remove the compare.css and compare.js lines from the two dashboards. */
(function () {
  if (window.self !== window.top) return; // inside the side-by-side page
  const here = location.pathname.split('/').pop();
  const views = [['dashboard.html', 'Current'], ['dashboard-new.html', 'New'], ['dashboard-compare.html', 'Side by side']];
  try {
    if (here === 'dashboard-new.html') localStorage.setItem('lane-dash', 'new');
    if (here === 'dashboard.html') localStorage.setItem('lane-dash', 'current');
  } catch (e) { /* storage blocked */ }

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.createElement('nav');
    nav.className = 'cmp';
    nav.setAttribute('aria-label', 'Compare dashboards');
    views.forEach(([href, label]) => {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      if (href === here) a.setAttribute('aria-current', 'page');
      nav.append(a);
    });
    document.body.append(nav);
  });
})();
