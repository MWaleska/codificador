class LocalStorageProtector {
  constructor() {
    this.originalData = this.captureOriginalData();
    this.isProtecting = false;
    this.initProtection();
  }
  
  captureOriginalData() {
    const data = {
      usuarioLogado: localStorage.getItem('usuarioLogado'),
      tipoUsuario: localStorage.getItem('tipoUsuario'),
      timestamp: Date.now()
    };
    console.log('🔒 Dados originais capturados:', data);
    return data;
  }
  
  initProtection() {
    setInterval(() => this.protectData(), 100);
    
    window.addEventListener('beforeunload', () => this.protectData());
    document.addEventListener('visibilitychange', () => this.protectData());
    
    this.interceptLocalStorage();
    
    console.log('✅ Sistema de proteção do localStorage ativado');
  }
  
  interceptLocalStorage() {
    const originalSetItem = localStorage.setItem;
    const originalRemoveItem = localStorage.removeItem;
    const originalClear = localStorage.clear;
    
    localStorage.setItem = (key, value) => {
      if ((key === 'usuarioLogado' || key === 'tipoUsuario') && !this.isProtecting) {
        console.warn(`⚠️ BLOQUEIO: Tentativa de alterar ${key} para ${value}`);
        console.warn('🔒 Mantendo valor original:', this.originalData[key]);
        return;
      }
      return originalSetItem.call(localStorage, key, value);
    };
    
    localStorage.removeItem = (key) => {
      if ((key === 'usuarioLogado' || key === 'tipoUsuario') && !this.isProtecting) {
        console.warn(`⚠️ BLOQUEIO: Tentativa de remover ${key}`);
        return;
      }
      return originalRemoveItem.call(localStorage, key);
    };
    
    localStorage.clear = () => {
      if (!this.isProtecting) {
        console.warn('⚠️ BLOQUEIO: Tentativa de limpar localStorage');
        return;
      }
      return originalClear.call(localStorage);
    };
  }
  
  protectData() {
    if (this.isProtecting) return;
    
    const currentUsuario = localStorage.getItem('usuarioLogado');
    const currentTipo = localStorage.getItem('tipoUsuario');
    
    let needsRestore = false;
    
    if (currentUsuario !== this.originalData.usuarioLogado) {
      console.warn(`🔧 RESTAURANDO usuarioLogado: ${currentUsuario} → ${this.originalData.usuarioLogado}`);
      needsRestore = true;
    }
    
    if (currentTipo !== this.originalData.tipoUsuario) {
      console.warn(`🔧 RESTAURANDO tipoUsuario: ${currentTipo} → ${this.originalData.tipoUsuario}`);
      needsRestore = true;
    }
    
    if (needsRestore) {
      this.isProtecting = true;
      localStorage.setItem('usuarioLogado', this.originalData.usuarioLogado);
      localStorage.setItem('tipoUsuario', this.originalData.tipoUsuario);
      this.isProtecting = false;
    }
  }
  
  forceProtect() {
    console.log('🛡️ Proteção forçada ativada');
    this.protectData();
  }
  
  getOriginalData() {
    return { ...this.originalData };
  }
}

let globalProtector;

function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light"
  document.documentElement.setAttribute("data-theme", savedTheme)
  updateThemeButton(savedTheme)
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme")
  const newTheme = currentTheme === "dark" ? "light" : "dark"
  document.documentElement.setAttribute("data-theme", newTheme)
  localStorage.setItem("theme", newTheme)
  updateThemeButton(newTheme)
}

function updateThemeButton(theme) {
  const button = document.getElementById("theme-toggle")
  if (button) {
    button.textContent = theme === "dark" ? "☀️" : "🌙"
  }
}

function login() {
  const usuario = document.getElementById("usuario").value
  const senha = document.getElementById("senha").value
  
  fetch("http://localhost:5000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, senha }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.status === "ok") {
        console.log(`🔐 LOGIN SEGURO: ${usuario} como ${data.tipo}`);
        
        localStorage.setItem("usuarioLogado", usuario)
        localStorage.setItem("tipoUsuario", data.tipo)
        
        globalProtector = new LocalStorageProtector();
        
        if (data.tipo === "administrador") {
          window.location.href = "admin.html"
        } else if (data.tipo === "editor") {
          window.location.href = "editor.html"
        } else if (data.tipo === "codificador") {
          window.location.href = "codificador.html"
        } else {
          window.location.href = "index.html"
        }
      } else {
        alert(data.mensagem || "Erro no login")
      }
    })
    .catch(() => alert("Erro na comunicação com o servidor."))
}

function logout() {
  console.log('🚪 LOGOUT SEGURO');
  
  if (globalProtector) {
    globalProtector.isProtecting = true;
  }
  
  localStorage.clear()
  window.location.href = "index.html"
}

function voltarPagina() {
  if (globalProtector) {
    globalProtector.forceProtect();
    const originalData = globalProtector.getOriginalData();
    const tipoUsuario = originalData.tipoUsuario;
    
    console.log(`🔄 NAVEGAÇÃO PROTEGIDA - Tipo: ${tipoUsuario}`);
    
    let destino = "index.html";
    
    if (tipoUsuario === "administrador") {
      destino = "admin.html";
    } else if (tipoUsuario === "editor") {
      destino = "editor.html";
    } else if (tipoUsuario === "codificador") {
      destino = "codificador.html";
    }
    
    console.log(`🎯 Redirecionando para: ${destino}`);
    globalProtector.forceProtect();
    window.location.href = destino;
  } else {
    const tipoUsuario = localStorage.getItem("tipoUsuario");
    let destino = "index.html";
    
    if (tipoUsuario === "administrador") {
      destino = "admin.html";
    } else if (tipoUsuario === "editor") {
      destino = "editor.html";
    } else if (tipoUsuario === "codificador") {
      destino = "codificador.html";
    }
    
    window.location.href = destino;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Sistema Principal - Versão com Proteção Robusta");
  
  initTheme()
  const themeButton = document.getElementById("theme-toggle")
  if (themeButton) {
    themeButton.addEventListener("click", toggleTheme)
  }
  
  const usuarioLogado = localStorage.getItem('usuarioLogado');
  const tipoUsuario = localStorage.getItem('tipoUsuario');
  
  if (usuarioLogado && tipoUsuario) {
    console.log(`🔒 Inicializando proteção para: ${usuarioLogado} (${tipoUsuario})`);
    globalProtector = new LocalStorageProtector();
  }
  
  console.log('✅ Sistema principal inicializado com proteção robusta!');
})

window.addEventListener('error', function(e) {
  console.error('❌ Erro global capturado:', e.error);
  if (globalProtector) {
    globalProtector.forceProtect();
  }
});

window.addEventListener('unhandledrejection', function(e) {
  console.error('❌ Promise rejeitada:', e.reason);
  if (globalProtector) {
    globalProtector.forceProtect();
  }
});

window.sistemaProtegido = {
  login,
  logout,
  voltarPagina,
  toggleTheme,
  getProtector: () => globalProtector,
  forceProtect: () => globalProtector ? globalProtector.forceProtect() : null
};
