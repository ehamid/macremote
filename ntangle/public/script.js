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
        
        const removeActive = () => btn.classList.remove('active');

        btn.addEventListener('pointerdown', (e) => {
            e.preventDefault(); 
            btn.classList.add('active');
            triggerHaptic();
            fetch(endpoint, { method: 'POST' }).catch(console.error);
        });

        btn.addEventListener('pointerup', removeActive);
        btn.addEventListener('pointerleave', removeActive);
        btn.addEventListener('pointercancel', removeActive);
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

    // Keyboard & Text Input
    const keyboardInput = document.getElementById('keyboard-input');
    const keyboardForm = document.getElementById('keyboard-form');
    
    const sendKey = async (endpoint, body = {}) => {
        triggerHaptic();
        try {
            await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
        } catch (e) {
            console.error('Key send err:', e);
        }
    };

    if (keyboardForm && keyboardInput) {
        // Form submit (hitting Return on phone's virtual keyboard)
        keyboardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = keyboardInput.value;
            sendKey('/api/type', { text, pressEnter: true });
            keyboardInput.value = '';
            keyboardInput.blur();
        });

        // Dedicated Enter button
        const enterBtn = document.getElementById('btn-key-enter');
        if (enterBtn) {
            enterBtn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                enterBtn.classList.add('active');
                const text = keyboardInput.value;
                sendKey('/api/type', { text, pressEnter: true });
                keyboardInput.value = '';
                keyboardInput.blur();
            });
            const removeActive = () => enterBtn.classList.remove('active');
            enterBtn.addEventListener('pointerup', removeActive);
            enterBtn.addEventListener('pointerleave', removeActive);
            enterBtn.addEventListener('pointercancel', removeActive);
        }

        // Dedicated Send button (text only without enter)
        const sendBtn = document.getElementById('btn-key-send');
        if (sendBtn) {
            sendBtn.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                sendBtn.classList.add('active');
                const text = keyboardInput.value;
                if (text) {
                    sendKey('/api/type', { text, pressEnter: false });
                    keyboardInput.value = '';
                }
            });
            const removeActive = () => sendBtn.classList.remove('active');
            sendBtn.addEventListener('pointerup', removeActive);
            sendBtn.addEventListener('pointerleave', removeActive);
            sendBtn.addEventListener('pointercancel', removeActive);
        }

        // Toggle password mask button
        const toggleMaskBtn = document.getElementById('btn-toggle-mask');
        const eyeIcon = document.getElementById('eye-icon');
        if (toggleMaskBtn && eyeIcon) {
            toggleMaskBtn.addEventListener('click', (e) => {
                e.preventDefault();
                triggerHaptic();
                if (keyboardInput.type === 'password') {
                    keyboardInput.type = 'text';
                    eyeIcon.innerHTML = `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`;
                } else {
                    keyboardInput.type = 'password';
                    eyeIcon.innerHTML = `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>`;
                }
            });
        }
    }

    attachButtonEvent('btn-key-space', '/api/key/space');
    attachButtonEvent('btn-key-backspace', '/api/key/backspace');
    attachButtonEvent('btn-wake', '/api/wake');
    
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
