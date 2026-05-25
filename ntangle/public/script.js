document.addEventListener('DOMContentLoaded', () => {
    
    // Prevent iOS Safari pinch-to-zoom
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('gesturechange', (e) => e.preventDefault());
    document.addEventListener('gestureend', (e) => e.preventDefault());
    
    // Prevent double-tap to zoom on the whole document
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
    
    // Haptic feedback
    const triggerHaptic = () => {
        if (navigator.vibrate) {
            navigator.vibrate(10);
        }
    };

    // Generic button attachment
    const attachButtonEvent = (btnId, endpoint) => {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        
        btn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); 
            triggerHaptic();
            fetch(endpoint, { method: 'POST' }).catch(console.error);
        });
    };

    // Attach endpoints
    attachButtonEvent('btn-vol-up', '/api/vol-up');
    attachButtonEvent('btn-vol-down', '/api/vol-down');
    attachButtonEvent('btn-mute', '/api/mute');
    
    attachButtonEvent('btn-play-pause', '/api/play-pause');
    attachButtonEvent('btn-skip-back', '/api/skip-back');
    attachButtonEvent('btn-skip-fwd', '/api/skip-fwd');
    
    attachButtonEvent('btn-brightness-up', '/api/brightness-up');
    attachButtonEvent('btn-brightness-down', '/api/brightness-down');
    
    // Sleep with confirmation to prevent accidents
    const sleepBtn = document.getElementById('btn-sleep');
    if (sleepBtn) {
        sleepBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            triggerHaptic();
            if (confirm("Put your Mac to sleep?")) {
                fetch('/api/sleep', { method: 'POST' }).catch(console.error);
            }
        });
    }



    // Prevent default context menu
    document.oncontextmenu = () => false;

    // Battery Polling
    const updateBattery = async () => {
        try {
            const res = await fetch('/api/battery');
            const data = await res.json();
            if (data.success && data.percent !== null) {
                const battStatus = document.getElementById('battery-status');
                const battPercent = document.getElementById('battery-percent');
                
                battPercent.innerText = data.percent + '%';
                if (data.isCharging) {
                    battStatus.classList.add('charging');
                } else {
                    battStatus.classList.remove('charging');
                }
            }
        } catch (e) {
            console.error('Battery fetch err:', e);
        }
    };
    
    // Poll battery immediately and then every 30s
    updateBattery();
    setInterval(updateBattery, 30000);

    // Media State Polling
    const playPauseBtn = document.getElementById('btn-play-pause');
    const updateMediaState = async () => {
        if (!playPauseBtn) return;
        try {
            const res = await fetch('/api/media-state');
            const data = await res.json();
            if (data.success) {
                if (data.state === 'playing') {
                    // Pause icon
                    playPauseBtn.innerHTML = `<svg viewBox="0 0 24 24" width="36" height="36" stroke="currentColor" stroke-width="2" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="6" y="4" width="4" height="16"></rect>
                        <rect x="14" y="4" width="4" height="16"></rect>
                    </svg>`;
                } else {
                    // Play icon
                    playPauseBtn.innerHTML = `<svg viewBox="0 0 24 24" width="36" height="36" stroke="currentColor" stroke-width="2" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>`;
                }
            }
        } catch (e) {
            console.error('Media state fetch err:', e);
        }
    };

    if (playPauseBtn) {
        playPauseBtn.addEventListener('pointerdown', () => {
            // Check state again shortly after toggling
            setTimeout(updateMediaState, 400); 
        });
    }

    updateMediaState();
    setInterval(updateMediaState, 1500);
});
