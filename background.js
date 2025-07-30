// Función para activar el proxy
// Ahora lee la configuración desde chrome.storage antes de activarse
function activateProxy() {
  chrome.storage.local.get(['proxyHost', 'proxyPort'], (result) => {
    // Usar valores guardados o predeterminados si no existen
    const host = result.proxyHost || '127.0.0.1';
    const port = result.proxyPort || 1080;

    const config = {
      mode: "fixed_servers",
      rules: {
        singleProxy: {
          scheme: "socks5",
          host: host,
          port: port
        },
        bypassList: ["<local>"] // Omitir el proxy para direcciones locales
      }
    };

    chrome.proxy.settings.set({ value: config, scope: "regular" }, () => {
      console.log(`Proxy activado en ${host}:${port}`);
    });
  });
}

// Función para desactivar el proxy
function deactivateProxy() {
  // El modo "system" usa la configuración de proxy del sistema (es decir, deshabilita el proxy de la extensión)
  chrome.proxy.settings.set({ value: { mode: "system" }, scope: "regular" }, () => {
    console.log("Proxy desactivado.");
  });
}

// Escuchar mensajes desde el script del popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Obtener el estado actual del proxy (activado/desactivado)
  if (request.action === "getProxyState") {
    chrome.storage.local.get(['proxyEnabled'], (result) => {
      sendResponse({ enabled: !!result.proxyEnabled });
    });
    return true; // Indica una respuesta asíncrona
  }
  
  // Activar o desactivar el proxy
  if (request.action === "toggleProxy") {
    const willEnable = request.enable;
    if (willEnable) {
      activateProxy();
    } else {
      deactivateProxy();
    }
    // Guardar el nuevo estado (activado/desactivado)
    chrome.storage.local.set({ proxyEnabled: willEnable });
    sendResponse({ success: true, enabled: willEnable });
  }
  return true; // Indica una respuesta asíncrona
});

// Al iniciar el navegador, verificar el estado guardado y aplicar la configuración del proxy si es necesario
chrome.runtime.onStartup.addListener(() => {
    chrome.storage.local.get(['proxyEnabled'], (result) => {
        if (result.proxyEnabled) {
            activateProxy();
        }
    });
});