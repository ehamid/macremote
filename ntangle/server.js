const express = require('express');
const { exec, execFile } = require('child_process');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 3000;

app.use(express.json());
// Serve the static frontend PWA
app.use(express.static(path.join(__dirname, 'public')));

// Helper to run AppleScript or Bash
function runCommand(cmd, res, parseOutput = false) {
  exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error executing command: ${error.message}`);
      return res.status(500).json({ success: false, error: error.message });
    }
    if (parseOutput) {
       return res.json({ success: true, output: stdout.trim() });
    }
    res.json({ success: true });
  });
}

// Volume Controls
app.post('/api/vol-up', (req, res) => {
  runCommand(`osascript -e 'set volume output volume (output volume of (get volume settings) + 10)'`, res);
});

app.post('/api/vol-down', (req, res) => {
  runCommand(`osascript -e 'set volume output volume (output volume of (get volume settings) - 10)'`, res);
});

app.post('/api/mute', (req, res) => {
  runCommand(`osascript -e 'set volume output muted not (output muted of (get volume settings))'`, res);
});

// Media Controls
app.get('/api/media-state', (req, res) => {
    exec('nowplaying-cli get playbackRate playbackState', (error, stdout, stderr) => {
        if (error) {
            return res.json({ success: true, state: 'stopped' });
        }
        
        const outString = stdout.trim().toLowerCase();
        
        // 1 means playing, 0 means paused/stopped. 'playing' is for playbackState.
        // Even if it returns '1.0' or 'playing', we catch it here.
        if (outString.includes('playing') || outString.includes('1.0') || outString === '1' || outString.includes('1\n') || outString.startsWith('1')) {
            return res.json({ success: true, state: 'playing' });
        } else {
            return res.json({ success: true, state: 'paused' });
        }
    });
});

app.post('/api/play-pause', (req, res) => {
  runCommand(`nowplaying-cli togglePlayPause`, res);
});

// Fast-forward / rewind using Left and Right Arrow keys
app.post('/api/skip-back', (req, res) => {
  runCommand(`osascript -e 'tell application "System Events" to key code 123'`, res);
});

app.post('/api/skip-fwd', (req, res) => {
  runCommand(`osascript -e 'tell application "System Events" to key code 124'`, res);
});

// System Controls
app.post('/api/brightness-up', (req, res) => {
  runCommand(`osascript -e 'tell application "System Events" to key code 144'`, res);
});

app.post('/api/brightness-down', (req, res) => {
  runCommand(`osascript -e 'tell application "System Events" to key code 145'`, res);
});

app.post('/api/sleep', (req, res) => {
  runCommand(`pmset sleepnow`, res);
});

// Keyboard & Input Controls (text input, enter, login after sleep)
app.post('/api/type', (req, res) => {
  const { text = '', pressEnter = false } = req.body || {};
  
  // Wake display if sleeping so keystrokes register
  exec('caffeinate -u -t 2');

  const args = [];
  if (text && typeof text === 'string' && text.length > 0) {
    const escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    args.push('-e', `tell application "System Events" to keystroke "${escaped}"`);
  }
  if (pressEnter) {
    args.push('-e', `tell application "System Events" to key code 36`);
  }

  if (args.length === 0) {
    return res.json({ success: true });
  }

  execFile('osascript', args, (error) => {
    if (error) {
      console.error(`Error typing: ${error.message}`);
      return res.status(500).json({ success: false, error: error.message });
    }
    res.json({ success: true });
  });
});

app.post('/api/key/enter', (req, res) => {
  exec('caffeinate -u -t 2');
  runCommand(`osascript -e 'tell application "System Events" to key code 36'`, res);
});

app.post('/api/key/space', (req, res) => {
  runCommand(`osascript -e 'tell application "System Events" to key code 49'`, res);
});

app.post('/api/key/backspace', (req, res) => {
  runCommand(`osascript -e 'tell application "System Events" to key code 51'`, res);
});

app.post('/api/wake', (req, res) => {
  exec('caffeinate -u -t 2', (error) => {
    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
    res.json({ success: true });
  });
});


// Battery Status
app.get('/api/battery', (req, res) => {
    // pmset -g batt output looks like: 
    // Now drawing from 'Battery Power'
    // -InternalBattery-0 (id=123) 100%; discharging; 10:00 remaining
    exec('pmset -g batt', (error, stdout, stderr) => {
        if (error) {
            return res.json({ success: false });
        }
        
        let percent = null;
        let isCharging = false;
        
        const match = stdout.match(/(\d+)%/);
        if (match) {
            percent = parseInt(match[1]);
        }
        if (stdout.includes('AC Power') || stdout.includes('charging')) {
            isCharging = true;
        }
        // discharging has 'discharging'

        res.json({ success: true, percent, isCharging });
    });
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
    let locals = [];
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
            if (net.family === 'IPv4' && !net.internal) {
                locals.push(net.address);
            }
        }
    }
    const ip = locals.length > 0 ? locals[0] : 'localhost';
    
    console.log(`\x1b[32m%s\x1b[0m`, `=============================================`);
    console.log(`\x1b[1m📱 Connect your iPhone to: http://${ip}:${PORT}\x1b[0m`);
    console.log(`\x1b[32m%s\x1b[0m`, `=============================================`);
});
