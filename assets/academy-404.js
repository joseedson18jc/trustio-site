/* QR de certificado: /academy/certificado/<codigo> cai no 404 do site estático e volta ao validador. */
(function () {
  const m = location.pathname.match(/^\/(?:en\/)?academy\/certificado\/([^/]+)\/?$/);
  if (!m) return;
  const codigo = encodeURIComponent(decodeURIComponent(m[1]));
  location.replace("/academy/certificado.html?codigo=" + codigo);
})();
