// Variables globales
const fechaInput = document.getElementById('fecha');
const today = new Date().toISOString().split('T')[0];
const track = document.querySelector('.carousel-track');
const slides = Array.from(track.children);
const prevBtn = document.querySelector('.carousel-btn.prev');
const nextBtn = document.querySelector('.carousel-btn.next');
const modal = document.getElementById('modalBienvenida');
const closeBtn = modal.querySelector('.close-btn');
const navMenu = document.querySelector('nav ul');
const menuToggle = document.querySelector('.menu-toggle');
const form = document.getElementById('formReporte');
const mensaje = document.getElementById('mensaje');
const btnObtenerUbicacion = document.getElementById('btnObtenerUbicacion');
const gpsStatus = document.getElementById('gpsStatus');
const fotoInput = document.getElementById('foto');
const videoInput = document.getElementById('video');
const fotoPreview = document.getElementById('foto-preview');
const videoPreview = document.getElementById('video-preview');
const mapaContainer = document.getElementById('mapa-container');
const mapaElement = document.getElementById('mapa');
const ubicacionInput = document.getElementById('ubicacion');

let currentIndex = 0;
let carouselInterval;
let mapa = null;
let marcador = null;
let userLocation = null;

// Inicialización
function init() {
  // Setear fecha actual y máximo
  fechaInput.value = today;
  fechaInput.max = today;
  
  // Hacer el video obligatorio
  videoInput.required = true;
  
  // Mostrar modal de bienvenida al cargar
  setTimeout(() => {
    modal.classList.remove('hidden');
  }, 500);
  
  // Iniciar carrusel
  startCarousel();
  updateCarousel();
  
  // Configurar eventos
  setupEventListeners();
  
  // Animar elementos al cargar
  animateOnLoad();
}

// Configurar event listeners
function setupEventListeners() {
  // Eventos redimension y botones carrusel
  window.addEventListener('resize', updateCarousel);
  
  prevBtn.addEventListener('click', () => {
    resetCarouselInterval();
    currentIndex = (currentIndex === 0) ? slides.length - 1 : currentIndex - 1;
    updateCarousel();
  });
  
  nextBtn.addEventListener('click', () => {
    resetCarouselInterval();
    currentIndex = (currentIndex === slides.length - 1) ? 0 : currentIndex + 1;
    updateCarousel();
  });
  
  // Obtener ubicación GPS
  btnObtenerUbicacion.addEventListener('click', obtenerUbicacion);
  
  // Validar ubicación manual
  ubicacionInput.addEventListener('blur', validarUbicacionManual);
  
  // Funcionalidad menú hamburguesa responsive
  menuToggle.addEventListener('click', toggleMenu);
  
  // Cerrar modal de bienvenida
  closeBtn.addEventListener('click', cerrarModal);
  
  // Validación de formulario
  form.addEventListener('submit', validarFormulario);
  
  // Previsualización de archivos
  fotoInput.addEventListener('change', (e) => previewFile(e, fotoPreview, 'image'));
  videoInput.addEventListener('change', (e) => previewFile(e, videoPreview, 'video'));
  
  // Navegación suave
  document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', smoothScroll);
  });
  
  // Validar fecha en tiempo real
  fechaInput.addEventListener('change', validarFecha);
}

// Validar que la fecha no sea futura
function validarFecha() {
  const selectedDate = new Date(this.value);
  const todayObj = new Date();
  todayObj.setHours(0, 0, 0, 0);
  
  if (selectedDate > todayObj) {
    this.setCustomValidity('No se permiten fechas futuras');
    mostrarMensaje('No se pueden seleccionar fechas futuras', 'error');
  } else {
    this.setCustomValidity('');
  }
}

// Validar ubicación manual
function validarUbicacionManual() {
  if (this.value.trim() && !userLocation) {
    mostrarMensaje('Para una mejor precisión, usa la opción de GPS', 'error');
  }
}

// Animaciones al cargar
function animateOnLoad() {
  // Animación de elementos con retraso escalonado
  document.querySelectorAll('section').forEach((section, index) => {
    section.style.animation = `fadeInUp 0.8s ease ${index * 0.2}s forwards`;
    section.style.opacity = '0';
  });
  
  // Animación del formulario
  form.classList.add('loaded');
}

// Funcion para actualizar carrusel
function updateCarousel() {
  const width = slides[0].getBoundingClientRect().width;
  track.style.transform = `translateX(-${currentIndex * width}px)`;
}

// Iniciar auto slide del carrusel
function startCarousel() {
  carouselInterval = setInterval(() => {
    currentIndex = (currentIndex === slides.length - 1) ? 0 : currentIndex + 1;
    updateCarousel();
  }, 5000);
}

// Reiniciar intervalo del carrusel
function resetCarouselInterval() {
  clearInterval(carouselInterval);
  startCarousel();
}

// Inicializar mapa
function inicializarMapa(lat, lng) {
  // Destruir mapa existente si hay uno
  if (mapa) {
    mapa.remove();
  }
  
  // Crear nuevo mapa
  mapa = L.map(mapaElement).setView([lat, lng], 16);
  
  // Añadir capa de tiles con tema oscuro
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(mapa);
  
  // Añadir marcador
  marcador = L.marker([lat, lng]).addTo(mapa)
    .bindPopup('Tu ubicación actual')
    .openPopup();
  
  // Mostrar contenedor del mapa
  mapaContainer.classList.add('visible');
}

// Obtener ubicación GPS
function obtenerUbicacion() {
  if (!navigator.geolocation) {
    mostrarMensaje('Geolocalización no soportada por tu navegador', 'error');
    return;
  }
  
  gpsStatus.textContent = 'Obteniendo ubicación...';
  gpsStatus.style.color = 'var(--color-yellow)';
  
  navigator.geolocation.getCurrentPosition(
    position => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      
      // Guardar ubicación del usuario
      userLocation = { lat, lng };
      
      // Actualizar campo de ubicación
      ubicacionInput.value = `Lat: ${lat.toFixed(6)}, Lon: ${lng.toFixed(6)}`;
      gpsStatus.textContent = 'Ubicación obtenida correctamente';
      gpsStatus.style.color = 'limegreen';
      
      // Inicializar mapa con la ubicación
      inicializarMapa(lat, lng);
      
      // Ocultar mensaje después de 3 segundos
      setTimeout(() => {
        gpsStatus.textContent = '';
      }, 3000);
    },
    error => {
      let mensajeError = 'No se pudo obtener la ubicación. ';
      
      switch(error.code) {
        case error.PERMISSION_DENIED:
          mensajeError += 'Permiso denegado por el usuario.';
          break;
        case error.POSITION_UNAVAILABLE:
          mensajeError += 'La información de ubicación no está disponible.';
          break;
        case error.TIMEOUT:
          mensajeError += 'Tiempo de espera agotado.';
          break;
        default:
          mensajeError += 'Error desconocido.';
      }
      
      gpsStatus.textContent = mensajeError;
      gpsStatus.style.color = 'red';
      mostrarMensaje(mensajeError, 'error');
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    }
  );
}

// Toggle menú hamburguesa
function toggleMenu() {
  navMenu.classList.toggle('open');
  menuToggle.classList.toggle('open');
  
  // Animar ícono hamburguesa
  const spans = menuToggle.querySelectorAll('span');
  if(menuToggle.classList.contains('open')) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
  } else {
    spans[0].style.transform = 'none';
    spans[1].style.opacity = '1';
    spans[2].style.transform = 'none';
  }
}

// Cerrar modal de bienvenida
function cerrarModal() {
  modal.classList.add('hidden');
  // Esperar que el modal desaparezca antes de hacer scroll
  setTimeout(() => {
    document.getElementById('reportar').scrollIntoView({ behavior: 'smooth' });
  }, 500);
}

// Validar formulario
function validarFormulario(e) {
  e.preventDefault();
  
  // Validar campos obligatorios
  const camposObligatorios = form.querySelectorAll('[required]');
  let valido = true;
  
  camposObligatorios.forEach(campo => {
    if (!campo.value.trim()) {
      campo.style.borderColor = 'red';
      valido = false;
    } else {
      campo.style.borderColor = '';
    }
  });
  
  // Validar que se haya obtenido la ubicación por GPS
  if (!userLocation) {
    mostrarMensaje('Debes obtener tu ubicación mediante GPS', 'error');
    btnObtenerUbicacion.style.border = '1px solid red';
    valido = false;
  } else {
    btnObtenerUbicacion.style.border = '';
  }
  
  // Validar archivos
  if (!fotoInput.files.length) {
    fotoInput.style.border = '1px solid red';
    valido = false;
  } else {
    fotoInput.style.border = '';
  }
  
  if (!videoInput.files.length) {
    videoInput.style.border = '1px solid red';
    valido = false;
  } else {
    videoInput.style.border = '';
  }
  
  if (!valido) {
    mostrarMensaje('Por favor, completa todos los campos obligatorios', 'error');
    return;
  }
  
  // Simular envío exitoso
  mostrarMensaje('¡Reporte enviado con éxito! Nos pondremos en contacto pronto.', 'success');
  
  // Resetear formulario después de éxito
  setTimeout(() => {
    form.reset();
    fotoPreview.innerHTML = '';
    videoPreview.innerHTML = '';
    mapaContainer.classList.remove('visible');
    userLocation = null;
    fechaInput.value = today;
  }, 3000);
}

// Mostrar mensajes
function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = '';
  mensaje.classList.add('show', tipo);
  
  // Ocultar mensaje después de 5 segundos
  setTimeout(() => {
    mensaje.classList.remove('show');
  }, 5000);
}

// Previsualizar archivos
function previewFile(event, previewElement, type) {
  const file = event.target.files[0];
  if (!file) return;
  
  previewElement.innerHTML = '';
  
  if (type === 'image') {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = document.createElement('img');
      img.src = e.target.result;
      previewElement.appendChild(img);
    };
    reader.readAsDataURL(file);
  } else if (type === 'video') {
    const video = document.createElement('video');
    video.controls = true;
    video.src = URL.createObjectURL(file);
    video.style.maxWidth = '100%';
    previewElement.appendChild(video);
  }
}

// Navegación suave
function smoothScroll(e) {
  e.preventDefault();
  const targetId = this.getAttribute('href');
  const targetElement = document.querySelector(targetId);
  
  if (targetElement) {
    // Cerrar menú móvil si está abierto
    if (navMenu.classList.contains('open')) {
      toggleMenu();
    }
    
    targetElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}

// Iniciar la aplicación cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', init);