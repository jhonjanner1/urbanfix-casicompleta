const form = document.getElementById('registroForm');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = {
        nombre: formData.get('nombre'),
        apellido: formData.get('apellido'),
        documento: formData.get('documento'),
        correo: formData.get('correo'),
        telefono: formData.get('telefono'),
        password: formData.get('password')
    };

    try {
        const res = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        alert(result.message || result.error);
    } catch (err) {
        console.error(err);
        alert('Error en la conexión');
    }
});
