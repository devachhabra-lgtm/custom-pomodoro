const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("focusLoopDesktop",{isDesktop:true,openFloatingTimer:()=>ipcRenderer.invoke("focus-loop:open-floating"),closeFloatingTimer:()=>ipcRenderer.invoke("focus-loop:close-floating")});
