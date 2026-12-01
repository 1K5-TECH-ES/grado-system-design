// Aplica el modo guardado antes de pintar. El almacenamiento puede estar desactivado.
// Grado tiene un solo diseño desde 0.10 «Calidez»: solo se elige claro u oscuro. Admite ?modo=dark.
;(() => {
  let mode = 'light'
  try {
    mode = localStorage.getItem('grado-docs-mode') || 'light'
  } catch {
    /* sin almacenamiento local: se sigue sin recordar */
  }
  mode = new URLSearchParams(location.search).get('modo') || mode
  document.documentElement.classList.toggle('dark', mode === 'dark')
})()
