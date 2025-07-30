document.addEventListener('DOMContentLoaded', () => {
  // Obtener elementos de la UI
  const hostInput = document.getElementById('hostInput');
  const portInput = document.getElementById('portInput');
  const saveButton = document.getElementById('saveButton');
  const toggleButton = document.getElementById('toggleButton');
  const statusDiv = document.getElementById('status');
  const feedbackDiv = document.getElementById('feedback');
  let proxyIsEnabled = false;

  // Función para actualizar la UI (botón de activar/desactivar y texto de estado)
  function updateUI(enabled) {
    proxyIsEnabled = enabled;
    if (enabled) {
      toggleButton.textContent = 'Desactivar Proxy';
      toggleButton.style.backgroundColor = '#dc3545'; // Rojo
      statusDiv.textContent = 'Estado: Activado';
      statusDiv.style.color = 'green';
    } else {
      toggleButton.textContent = 'Activar Proxy';
      toggleButton.style.backgroundColor = '#007bff'; // Azul
      statusDiv.textContent = 'Estado: Desactivado';
      statusDiv.style.color = 'red';
    }
  }

  // Al abrir el popup, cargar el estado y la configuración guardados
  chrome.storage.local.get(['proxyEnabled', 'proxyHost', 'proxyPort'], (result) => {
    // Rellenar los campos de host y puerto con valores guardados o predeterminados
    hostInput.value = result.proxyHost || '127.0.0.1';
    portInput.value = result.proxyPort || 1080;
    
    // Actualizar el estado del botón de activación
    updateUI(!!result.proxyEnabled);
  });

  // Evento para el botón de Guardar
  saveButton.addEventListener('click', () => {
    const host = hostInput.value;
    const port = parseInt(portInput.value, 10);

    if (!host || !port) {
      feedbackDiv.textContent = 'Por favor, complete ambos campos.';
      feedbackDiv.style.color = 'red';
      return;
    }
    
    // Guardar la configuración en chrome.storage
    chrome.storage.local.set({ proxyHost: host, proxyPort: port }, () => {
      feedbackDiv.textContent = '¡Configuración guardada!';
      // Limpiar el mensaje después de 2 segundos
      setTimeout(() => { feedbackDiv.textContent = ''; }, 2000);
    });
  });

  // Evento para el botón de Activar/Desactivar
  toggleButton.addEventListener('click', () => {
    // Enviar mensaje al script de fondo para que cambie el estado del proxy
    chrome.runtime.sendMessage({ action: "toggleProxy", enable: !proxyIsEnabled }, (response) => {
      if (response && response.success) {
        updateUI(response.enabled);
      }
    });
  });
});