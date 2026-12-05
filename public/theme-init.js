(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('minasan_progress_v1') || '{}');
    if (saved && saved.theme === 'dark') {
      document.documentElement.classList.add('dark');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#11161c');
    }
  } catch (error) { /* local storage may be unavailable */ }
}());
