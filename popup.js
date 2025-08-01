document.addEventListener('DOMContentLoaded', () => {
  const hostInput = document.getElementById('hostInput');
  const portInput = document.getElementById('portInput');
  const saveButton = document.getElementById('saveButton');
  const toggleButton = document.getElementById('toggleButton');
  const statusDiv = document.getElementById('status');
  const feedbackDiv = document.getElementById('feedback');

  let isEnabled = false;

  // 更新UI显示
  function updateUI() {
    if (isEnabled) {
      toggleButton.textContent = 'Desactivar Proxy';
      toggleButton.style.backgroundColor = '#dc3545'; // red
      statusDiv.textContent = 'Estado: Activado';
      statusDiv.style.color = 'green';
    } else {
      toggleButton.textContent = 'Activar Proxy';
      toggleButton.style.backgroundColor = '#007bff'; // blue
      statusDiv.textContent = 'Estado: Desactivado';
      statusDiv.style.color = 'red';
    }
  }
  
  // 从存储加载配置和状态
  browser.storage.local.get(['proxyHost', 'proxyPort', 'isEnabled']).then((result) => {
    if (result.proxyHost) {
      hostInput.value = result.proxyHost;
    }
    if (result.proxyPort) {
      portInput.value = result.proxyPort;
    }
    isEnabled = !!result.isEnabled;
    updateUI();
  });

  // 保存按钮事件
  saveButton.addEventListener('click', () => {
    const host = hostInput.value.trim();
    const port = portInput.value.trim();
    if (host && port) {
      browser.storage.local.set({ proxyHost: host, proxyPort: parseInt(port) }).then(() => {
        feedbackDiv.textContent = '¡Configuración guardada!';
        setTimeout(() => {
            feedbackDiv.textContent = '';
        }, 2000);
      });
    } else {
        feedbackDiv.textContent = 'IP y Puerto no pueden estar vacíos.';
        feedbackDiv.style.color = 'red';
        setTimeout(() => {
            feedbackDiv.textContent = '';
            feedbackDiv.style.color = 'green';
        }, 2000);
    }
  });

  // 切换代理按钮事件
  toggleButton.addEventListener('click', () => {
    isEnabled = !isEnabled;
    
    if (isEnabled) {
      // 激活代理
      browser.storage.local.get(['proxyHost', 'proxyPort']).then((result) => {
        if (result.proxyHost && result.proxyPort) {
          // 向 background.js 发送消息来激活代理
          browser.runtime.sendMessage({
            action: 'activate',
            host: result.proxyHost,
            port: result.proxyPort
          });
          browser.storage.local.set({ isEnabled: true });
          updateUI();
        } else {
          alert("Por favor, guarde una configuración de IP y puerto primero.");
          isEnabled = false; // 切换失败，恢复状态
        }
      });
    } else {
      // 停用代理
      browser.runtime.sendMessage({ action: 'deactivate' });
      browser.storage.local.set({ isEnabled: false });
      updateUI();
    }
  });
});
