document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => navLinks.classList.toggle('active'));
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('active'));
    });
  }

  const navbar = document.querySelector('.navbar');
  if (navbar) window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 50));

  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealElements.forEach(el => revealObserver.observe(el));
  } else revealElements.forEach(el => el.classList.add('active'));

  // CS-style developer-console easter egg: physical number-row 2 opens it; Escape closes it.
  const devConsole = document.createElement('section');
  devConsole.className = 'cs-console';
  devConsole.hidden = true;
  devConsole.setAttribute('role', 'dialog');
  devConsole.setAttribute('aria-modal', 'true');
  devConsole.setAttribute('aria-labelledby', 'cs-console-title');
  devConsole.innerHTML = `
    <div class="cs-console-window">
      <header class="cs-console-header">
        <div><span class="cs-console-kicker">COUNTER-STRIKE // PORTFOLIO BUILD</span><h2 id="cs-console-title">Developer Console</h2></div>
        <button class="cs-console-close" type="button" aria-label="Close console (Escape)">×</button>
      </header>
      <div class="cs-console-body" aria-live="polite">
        <p><span class="cs-prompt">&gt;</span> connecting to starlie_server...</p>
        <p class="cs-success">[ OK ] connection established</p>
        <p><span class="cs-prompt">&gt;</span> loading player profile: <strong>starlieu</strong></p>
        <p class="cs-success">[ OK ] skill issue module loaded</p>
        <p><span class="cs-prompt">&gt;</span> matchmaking_status</p>
        <p class="cs-warning">[ INFO ] searching for teammates... still searching.</p>
        <p class="cs-console-tip">try <code>help</code> or hit <kbd>ESC</kbd> to leave</p>
      </div>
      <form class="cs-console-input-row" autocomplete="off">
        <label class="cs-prompt" for="cs-console-input">&gt;</label>
        <input id="cs-console-input" class="cs-console-input" type="text" maxlength="80" spellcheck="false" aria-label="Console command" placeholder="help" />
        <button class="cs-console-submit" type="submit">RUN</button>
      </form>
    </div>`;
  document.body.appendChild(devConsole);

  const consoleInput = devConsole.querySelector('.cs-console-input');
  const consoleBody = devConsole.querySelector('.cs-console-body');
  const consoleClose = devConsole.querySelector('.cs-console-close');
  let consoleWasOpen = null;
  const closeConsole = () => {
    devConsole.hidden = true;
    document.body.classList.remove('cs-console-open');
    if (consoleWasOpen && typeof consoleWasOpen.focus === 'function') consoleWasOpen.focus();
  };
  const openConsole = () => {
    consoleWasOpen = document.activeElement;
    devConsole.hidden = false;
    document.body.classList.add('cs-console-open');
    consoleInput.focus();
  };
  const mobileConsoleButton = document.getElementById('consoleHintMobile');
  if (mobileConsoleButton) mobileConsoleButton.addEventListener('click', openConsole);

  document.addEventListener('keydown', event => {
    const target = event.target;
    const typing = target instanceof HTMLElement && (target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName));
    if (event.key === 'Escape' && !devConsole.hidden) { closeConsole(); return; }
    if (event.code === 'Digit2' && !event.shiftKey && !typing && devConsole.hidden && !event.ctrlKey && !event.altKey && !event.metaKey) {
      event.preventDefault();
      openConsole();
    }
  });
  consoleClose.addEventListener('click', closeConsole);
  devConsole.addEventListener('click', event => { if (event.target === devConsole) closeConsole(); });

  const bots = { CT: 0, T: 0 };
  const emitConsoleLine = (text, className = '') => {
    const line = document.createElement('p');
    if (className) line.className = className;
    line.textContent = text;
    consoleBody.appendChild(line);
    consoleBody.scrollTop = consoleBody.scrollHeight;
  };
  const showBotRoster = () => {
    let roster = document.getElementById('cs-bot-roster');
    if (!roster) {
      roster = document.createElement('aside');
      roster.id = 'cs-bot-roster';
      roster.setAttribute('aria-live', 'polite');
      roster.style.cssText = 'position:fixed;z-index:900;right:1rem;bottom:1rem;max-width:min(260px,calc(100vw - 2rem));padding:.75rem 1rem;border:1px solid rgba(191,172,194,.48);border-radius:10px;background:rgba(17,17,21,.92);color:#f4f0f7;font:12px/1.5 ui-monospace,monospace;box-shadow:0 8px 30px rgba(0,0,0,.35)';
      document.body.appendChild(roster);
    }
    roster.textContent = `BOT LOBBY · CT ${bots.CT} | T ${bots.T}`;
    roster.hidden = bots.CT + bots.T === 0;
  };
  const formatBotCounts = () => `BOT LOBBY: ${bots.CT} CT / ${bots.T} T`;
  const runCommand = rawCommand => {
    const parts = rawCommand.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!parts.length) return;
    const [command, ...args] = parts;
    const original = rawCommand.trim();
    emitConsoleLine(`> ${original}`, 'cs-prompt');
    const ok = text => emitConsoleLine(text, 'cs-success');
    const info = text => emitConsoleLine(text, 'cs-warning');
    const error = text => emitConsoleLine(text, 'cs-warning');
    switch (command) {
      case 'help':
        info('Commands: help, status, rank, aboutwebsite, bot_add [ct|t], bot_kick [ct|t|all], bot_list, site_glow, site_reset, clear.');
        break;
      case 'status':
        ok(`STATUS: online-ish | ${formatBotCounts()} | site running client-side`);
        break;
      case 'rank':
        ok('CURRENT RANK: Silver I in finding bugs, Global Elite in breaking CSS.');
        break;
      case 'aboutwebsite':
        ok('WEBSITE MODULES: HTML Living Standard (no fixed “5.x” version) | CSS: native CSS, no framework/versioned library | JavaScript: vanilla ES6+ (no React) | Discord Rich Presence: Lanyard WebSocket API | fonts: Google Fonts (Plus Jakarta Sans, Space Grotesk).');
        break;
      case 'bot_add': {
        const side = (args[0] || (Math.random() < 0.5 ? 'ct' : 't')).toUpperCase();
        const amount = args[1] === undefined ? 1 : Number(args[1]);
        if (!['CT', 'T'].includes(side)) { error('Usage: bot_add [ct|t] [1-5]'); break; }
        if (!Number.isInteger(amount) || amount < 1 || amount > 5) { error('Bot amount must be an integer from 1 to 5.'); break; }
        const total = bots.CT + bots.T;
        if (total + amount > 10) { error('Lobby full: maximum 10 bots. Use bot_kick first.'); break; }
        bots[side] += amount;
        showBotRoster();
        ok(`${amount} bot${amount === 1 ? '' : 's'} joined ${side === 'CT' ? 'Counter-Terrorist' : 'Terrorist'} side. ${formatBotCounts()}`);
        break;
      }
      case 'bot_kick': {
        const side = (args[0] || 'all').toUpperCase();
        if (!['CT', 'T', 'ALL'].includes(side)) { error('Usage: bot_kick [ct|t|all]'); break; }
        if (side === 'ALL') { bots.CT = 0; bots.T = 0; }
        else bots[side] = 0;
        showBotRoster();
        ok(`${side === 'ALL' ? 'All bots' : `${side} bots`} removed. ${formatBotCounts()}`);
        break;
      }
      case 'bot_list':
        ok(formatBotCounts());
        break;
      case 'site_glow':
        document.body.classList.add('cs-site-glow');
        ok('Site glow enabled. Run site_reset to turn it off.');
        break;
      case 'site_reset':
        document.body.classList.remove('cs-site-glow');
        bots.CT = 0; bots.T = 0; showBotRoster();
        ok('Client-side effects reset; bot lobby cleared.');
        break;
      case 'clear':
        consoleBody.replaceChildren();
        break;
      default:
        error(`Unknown command: ${original}. Try "help".`);
    }
  };

  devConsole.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    runCommand(consoleInput.value);
    consoleInput.value = '';
    consoleBody.scrollTop = consoleBody.scrollHeight;
  });

  // Show application activities only; never expose profile or online status.
  const presenceCard = document.getElementById('discord-presence');
  if (presenceCard) {
    const userId = '1242039694540279838';
    const activityLabel = document.getElementById('discord-activity-label');
    const activityName = document.getElementById('discord-activity-name');
    const activityDetails = document.getElementById('discord-activity-details');
    const activityState = document.getElementById('discord-activity-state');
    const activityArt = document.getElementById('discord-activity-art');
    const activityImage = document.getElementById('discord-activity-image');
    const activitySmallImage = document.getElementById('discord-activity-small-image');
    const progress = document.getElementById('discord-activity-progress');
    const progressFill = document.getElementById('discord-activity-fill');
    const elapsedTime = document.getElementById('discord-activity-elapsed');
    const durationTime = document.getElementById('discord-activity-duration');
    let socket, heartbeat, reconnectTimer, progressTimer;
    let reconnectDelay = 1000;
    let closedByPage = false;
    let renderVersion = 0;
    let currentTimestamps = null;

    [activityImage, activitySmallImage].forEach(image => {
      if (!image) return;
      image.loading = 'eager';
      image.decoding = 'async';
      image.fetchPriority = 'high';
    });

    const typeLabels = { 0: 'Playing', 1: 'Streaming', 2: 'Listening to', 3: 'Watching', 5: 'Competing in' };
    const candidatesFor = (key, activity) => {
      if (!key) return [];
      if (/^https?:\/\//i.test(key)) return [key];
      if (key.startsWith('mp:external/')) {
        const rest = key.slice('mp:external/'.length);
        const match = rest.match(/^(https?%3A%2F%2F[^/]+(?:%2F[^/]+)*)\/(?:\d+)(?:\?.*)?$/i);
        if (match) { try { return [decodeURIComponent(match[1])]; } catch (_) {} }
        try { const decoded = decodeURIComponent(rest); const urlMatch = decoded.match(/https?:\/\/[^\s]+/i); if (urlMatch) return [urlMatch[0]]; } catch (_) {}
        return [`https://media.discordapp.net/external/${rest}`];
      }
      if (key.startsWith('spotify:')) return [`https://i.scdn.co/image/${key.slice('spotify:'.length)}`];
      if (key.startsWith('https://i.scdn.co/')) return [key];
      const appId = activity.application_id;
      if (!appId) return [];
      const encodedKey = encodeURIComponent(key.replace(/^mp:/, ''));
      return [
        `https://cdn.discordapp.com/app-assets/${appId}/${encodedKey}.png?size=512`,
        `https://cdn.discordapp.com/app-assets/${appId}/${encodedKey}.webp?size=512`,
        `https://cdn.discordapp.com/app-assets/${appId}/${encodedKey}.jpg?size=512`,
        `https://cdn.discordapp.com/app-assets/${appId}/${encodedKey}?size=512`,
        `https://cdn.discordapp.com/app-assets/${appId}/${encodedKey}.png`,
        `https://cdn.discordapp.com/applications/${appId}/assets/${encodedKey}.png?size=512`,
        `https://cdn.discordapp.com/applications/${appId}/assets/${encodedKey}.webp?size=512`
      ];
    };
    const formatTime = milliseconds => {
      const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
      return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
    };
    const updateProgress = () => {
      if (!currentTimestamps || !currentTimestamps.start || !currentTimestamps.end) return;
      const duration = Math.max(0, currentTimestamps.end - currentTimestamps.start);
      const elapsed = Math.min(duration, Math.max(0, Date.now() - currentTimestamps.start));
      progressFill.style.width = `${duration ? elapsed / duration * 100 : 0}%`;
      elapsedTime.textContent = formatTime(elapsed);
      durationTime.textContent = formatTime(duration);
    };
    const loadAsset = async (keys, activity) => {
      for (const key of keys) {
        for (const url of candidatesFor(key, activity)) {
          const probe = new Image();
          const loaded = await new Promise(resolve => { probe.onload = () => resolve(true); probe.onerror = () => resolve(false); probe.src = url; });
          if (loaded) return url;
        }
      }
      return '';
    };
    const renderPresence = async data => {
      const activities = Array.isArray(data && data.activities) ? data.activities : [];
      const activity = activities.find(item => item && item.type !== 4 && (item.name || item.details || item.state || item.assets));
      const version = ++renderVersion;
      if (!activity) { presenceCard.hidden = true; clearInterval(progressTimer); currentTimestamps = null; return; }
      const label = typeLabels[activity.type] || 'Activity';
      activityLabel.textContent = activity.type === 2 && activity.name === 'Spotify' ? `Listening to ${activity.details || activity.name}` : `${label}${activity.type === 1 && activity.url ? ` ${activity.name || ''}` : ''}`.trim();
      activityName.textContent = activity.name || 'Rich Presence';
      activityDetails.textContent = activity.details || ''; activityDetails.hidden = !activity.details;
      activityState.textContent = activity.state || ''; activityState.hidden = !activity.state;
      const timestamps = activity.timestamps || {};
      currentTimestamps = activity.type === 2 && timestamps.start && timestamps.end ? timestamps : null;
      clearInterval(progressTimer);
      if (currentTimestamps) { progress.hidden = false; updateProgress(); progressTimer = setInterval(updateProgress, 1000); } else progress.hidden = true;
      const [largeUrl, smallUrl] = await Promise.all([loadAsset([activity.assets && activity.assets.large_image], activity), loadAsset([activity.assets && activity.assets.small_image], activity)]);
      if (version !== renderVersion) return;
      const mainUrl = largeUrl || smallUrl;
      if (mainUrl) { activityImage.src = mainUrl; activityImage.hidden = false; activityArt.hidden = false; }
      else { activityImage.removeAttribute('src'); activityImage.hidden = true; activityArt.hidden = true; }
      if (largeUrl && smallUrl && largeUrl !== smallUrl) { activitySmallImage.src = smallUrl; activitySmallImage.hidden = false; }
      else { activitySmallImage.removeAttribute('src'); activitySmallImage.hidden = true; }
      presenceCard.hidden = false;
    };
    const scheduleReconnect = () => {
      if (closedByPage || reconnectTimer) return;
      reconnectTimer = setTimeout(() => { reconnectTimer = null; reconnectDelay = Math.min(reconnectDelay * 2, 30000); connect(); }, reconnectDelay);
    };
    const connect = () => {
      if (closedByPage) return;
      try { socket = new WebSocket('wss://api.lanyard.rest/socket'); } catch (_) { scheduleReconnect(); return; }
      socket.addEventListener('open', () => { reconnectDelay = 1000; });
      socket.addEventListener('message', event => {
        let message; try { message = JSON.parse(event.data); } catch (_) { return; }
        if (message.op === 1 && message.d && message.d.heartbeat_interval) {
          clearInterval(heartbeat);
          heartbeat = setInterval(() => { if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ op: 3 })); }, message.d.heartbeat_interval);
          socket.send(JSON.stringify({ op: 2, d: { subscribe_to_id: userId } }));
        } else if (message.op === 0 && (message.t === 'INIT_STATE' || message.t === 'PRESENCE_UPDATE')) renderPresence(message.d);
      });
      socket.addEventListener('close', () => { clearInterval(heartbeat); socket = null; scheduleReconnect(); });
      socket.addEventListener('error', () => { if (socket) socket.close(); });
    };
    connect();
    window.addEventListener('beforeunload', () => {
      closedByPage = true; clearInterval(heartbeat); clearInterval(progressTimer); clearTimeout(reconnectTimer); if (socket) socket.close();
    });
  }

  const canvas = document.getElementById('starsCanvas');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = canvas.width = window.innerWidth;
      let height = canvas.height = window.innerHeight;
      window.addEventListener('resize', () => { width = canvas.width = window.innerWidth; height = canvas.height = window.innerHeight; });
      const numStars = Math.floor((width * height) / 10000);
      const stars = [];
      for (let i = 0; i < numStars; i++) stars.push({ x: Math.random() * width, y: Math.random() * height, radius: Math.random() * 1.2, alpha: Math.random(), speed: 0.003 + Math.random() * 0.005 });
      function renderStars() {
        ctx.clearRect(0, 0, width, height);
        stars.forEach(star => {
          star.alpha += star.speed;
          if (star.alpha > 1 || star.alpha < 0) star.speed = -star.speed;
          ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(200, 180, 255, ${Math.max(0, star.alpha * 0.5)})`; ctx.fill();
        });
        requestAnimationFrame(renderStars);
      }
      renderStars();
    }
  }
});