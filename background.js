// --- 默认代理配置 ---
const PROXY_DISABLED = {
  proxyType: "none"
};

// --- 功能函数 ---

// 设置代理
function setProxy(host, port) {
  const config = {
    proxyType: "manual",
    socks: `${host}:${port}`,
    socksVersion: 5,
  };
  browser.proxy.settings.set({ value: config });
  console.log(`Proxy SOCKS5 activado: ${host}:${port}`);
}

// 清除代理
function clearProxy() {
  browser.proxy.settings.set({ value: PROXY_DISABLED });
  console.log("Proxy desactivado.");
}

// --- 事件监听器 ---

// 监听来自 popup 的消息
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'activate') {
    setProxy(message.host, message.port);
    sendResponse({ success: true, status: 'activado' });
  } else if (message.action === 'deactivate') {
    clearProxy();
    sendResponse({ success: true, status: 'desactivado' });
  }
  return true; // 保持消息通道开放以进行异步响应
});

// 扩展首次安装或更新时，初始化状态
browser.runtime.onInstalled.addListener(() => {
  browser.storage.local.get(['isEnabled', 'proxyHost', 'proxyPort'], (result) => {
    if (result.isEnabled && result.proxyHost && result.proxyPort) {
      setProxy(result.proxyHost, result.proxyPort);
    } else {
      clearProxy();
      // 如果需要，可以设置一个默认的关闭状态
      browser.storage.local.set({ isEnabled: false });
    }
  });
});
