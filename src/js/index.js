const loginForm = document.querySelector('#loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const correo = loginForm.correo.value;
    const password = loginForm.password.value;

    try {
      const res = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password }),
      });

      const data = await res.json();
      if (res.ok) {
        alert('Login exitoso');
        window.location.href = 'index.html';
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  });
}
// Funcionalidad del menú hamburguesa
document.addEventListener('DOMContentLoaded', function() {
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('nav ul');
  
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', function() {
      this.classList.toggle('open');
      navMenu.classList.toggle('open');
    });
  }
  
  // Cerrar menú al hacer clic en un enlace (en dispositivos móviles)
  const navLinks = document.querySelectorAll('nav ul li a');
  navLinks.forEach(link => {
    link.addEventListener('click', function() {
      if (window.innerWidth <= 768) {
        menuToggle.classList.remove('open');
        navMenu.classList.remove('open');
      }
    });
  });
});
