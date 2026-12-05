(function () {
  document.querySelectorAll('link[data-font-stylesheet]').forEach(function (link) {
    link.rel = 'stylesheet';
  });
  setTimeout(function () {
    var el = document.getElementById('bootText');
    if (el) el.textContent = 'লোড হতে দেরি হচ্ছে। ইন্টারনেট দেখে রিলোড করো ・ 再読み込み';
  }, 12000);
}());
