(async () => { try { await window.bridge.initialize(); } catch (e) { } const s = document.createElement('script'); s.src = 'game.js'; document.body.append(s); })();
