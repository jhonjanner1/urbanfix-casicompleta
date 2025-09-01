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
