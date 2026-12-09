/** Inline script that runs before paint so the saved theme never flashes. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');var m=window.matchMedia('(prefers-color-scheme:light)');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t)}else if(m.matches){document.documentElement.setAttribute('data-theme','light')}}catch(e){}})()`;
