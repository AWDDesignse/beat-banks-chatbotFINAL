import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js';

var TMG_LOGO = 'https://www.dropbox.com/scl/fi/2cirls1ok1tc1x4xfs3h3/TMG-LOGO.png?rlkey=qodd8zp9obl1vc77c8qdfnwic&raw=1';

createChat({
  webhookUrl: 'https://n8ntunnel.aristole.info/webhook/ffcf29b6-19e9-40fd-81a6-132910560043/chat',
  webhookConfig: { method: 'POST', headers: {} },
  target: '#n8n-chat',
  mode: 'window',
  chatInputKey: 'chatInput',
  chatSessionKey: 'sessionId',
  loadPreviousSession: false,
  showWelcomeScreen: false,
  defaultLanguage: 'en',
  initialMessages: [
    "Welcome to The Mortgage Group, Beat-Banks! I'm Mia, how can I help you today?"
  ],
  i18n: {
    en: {
      title: 'Beat-Banks',
      subtitle: '',
      footer: '',
      getStarted: 'Start Chat',
      inputPlaceholder: 'Message...',
    }
  },
  metadata: { source: 'beat-banks-website' },
  enableStreaming: false,
  open: true,
});

// Inject logo img into header, next to h1
function injectHeaderLogo() {
  var heading = document.querySelector('.chat-heading');
  if (!heading || document.querySelector('.bb-header-left')) return;

  var h1 = heading.querySelector('h1');
  var buttons = heading.querySelector('div:last-child');
  if (!h1) return;

  var left = document.createElement('div');
  left.className = 'bb-header-left';

  var img = document.createElement('img');
  img.src = TMG_LOGO;
  img.className = 'bb-header-logo';
  img.alt = 'TMG';

  left.appendChild(img);
  left.appendChild(h1);

  heading.innerHTML = '';
  heading.appendChild(left);
  if (buttons) heading.appendChild(buttons);
}

function injectAvatars() {
  var botMsgs = document.querySelectorAll('.chat-message.chat-message-from-bot');
  botMsgs.forEach(function(msg) {
    if (msg._avatarDone) return;
    msg._avatarDone = true;

    var wrapper = msg.parentElement;
    if (!wrapper) return;

    // Check if avatar already added
    if (wrapper.querySelector('.bb-avatar')) return;

    // Wrap message + avatar in a flex row
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:row;align-items:flex-end;gap:8px;margin-bottom:4px;';

    var avatar = document.createElement('img');
    avatar.src = TMG_LOGO;
    avatar.className = 'bb-avatar';
    avatar.style.cssText = 'width:32px;height:32px;border-radius:50%;object-fit:cover;flex-shrink:0;';

    wrapper.insertBefore(row, msg);
    row.appendChild(avatar);
    row.appendChild(msg);
  });
}

function injectChips() {
  var list = document.querySelector('.chat-messages-list');
  if (!list || document.querySelector('.bb-chips')) return;
  var msgs = list.querySelectorAll('.chat-message');
  if (msgs.length < 1) return;

  var chips = [
    {
      value: 'Buy a home',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'
    },
    {
      value: 'Refinance',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15"/></svg>'
    },
    {
      value: 'Book an appointment',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
    },
    {
      value: 'I have a question',
      icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>'
    },
  ];

  var wrap = document.createElement('div');
  wrap.className = 'bb-chips';

  chips.forEach(function(c) {
    var btn = document.createElement('button');
    btn.className = 'bb-chip';
    btn.style.cssText = btn.style.cssText + 'display:inline-flex;align-items:center;gap:6px;';
    btn.innerHTML = c.icon + '<span>' + c.value + '</span>';
    btn.onclick = function() {
      var ta = document.querySelector('.chat-inputs textarea');
      var send = document.querySelector('.chat-input-send-button');
      if (ta && send) {
        var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        setter.call(ta, c.value || c.label);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        setTimeout(function() { send.click(); wrap.remove(); }, 80);
      }
    };
    wrap.appendChild(btn);
  });

  // Place chips just above the input footer, full width to match input
  var footer = document.querySelector('.chat-layout .chat-footer');
  if (footer && footer.parentElement) {
    footer.parentElement.insertBefore(wrap, footer);
  } else {
    list.appendChild(wrap);
  }
}

// Expand textarea only when content exceeds one line
function watchTextareaHeight() {
  var footer = document.querySelector('.chat-layout .chat-footer');
  if (!footer || footer._heightWatched) return;
  footer._heightWatched = true;

  new MutationObserver(function() {
    var ta = footer.querySelector('textarea');
    if (ta && !ta._heightWatched) {
      ta._heightWatched = true;
      var singleLineHeight = 36;
      ta.addEventListener('input', function() {
        // Reset to measure natural scroll height
        ta.style.height = singleLineHeight + 'px';
        ta.style.maxHeight = singleLineHeight + 'px';
        ta.style.overflow = 'hidden';
        if (ta.scrollHeight > singleLineHeight + 4) {
          ta.classList.add('expanded');
          ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
          ta.style.maxHeight = '120px';
          ta.style.overflow = 'auto';
        } else {
          ta.classList.remove('expanded');
          ta.style.height = singleLineHeight + 'px';
          ta.style.maxHeight = singleLineHeight + 'px';
          ta.style.overflow = 'hidden';
        }
      });
    }
  }).observe(footer, { childList: true, subtree: true });
}

// Send button color handled in Framer custom code

function injectWelcome() {
  var list = document.querySelector('.chat-messages-list');
  if (!list || document.querySelector('.bb-welcome')) return;

  var el = document.createElement('div');
  el.className = 'bb-welcome';

  var img = document.createElement('img');
  img.src = TMG_LOGO;
  img.style.cssText = 'width:72px;height:72px;border-radius:50%;object-fit:cover;';

  var title = document.createElement('div');
  title.style.cssText = 'font-size:18px;font-weight:700;color:#1A1A1A;font-family:UCityPro,sans-serif;';
  title.textContent = 'Beat-Banks';

  var sub = document.createElement('div');
  sub.style.cssText = 'font-size:13px;color:#6B6B6B;margin-bottom:48px;';
  sub.textContent = 'How can I help you today?';

  el.appendChild(img);
  el.appendChild(title);
  el.appendChild(sub);
  list.insertBefore(el, list.firstChild);
}

// Watch for ##BOOKING## trigger and inject real iframe
function renderIframes() {
  var botMsgs = document.querySelectorAll('.chat-message.chat-message-from-bot');
  botMsgs.forEach(function(msg) {
    if (msg._iframeRendered) return;
    var text = msg.textContent || msg.innerText || msg.innerHTML || '';
    if (!text.includes('##BOOKING##')) return;
    msg._iframeRendered = true;

    setTimeout(function() {
      // Replace in all child text nodes
      msg.innerHTML = msg.innerHTML
        .replace(/##BOOKING##/g, '')
        .replace(/&lt;iframe[^&]*&gt;.*?&lt;\/iframe&gt;/g, '')
        .replace(/<iframe[^>]*>.*?<\/iframe>/g, '');

      var iframe = document.createElement('iframe');
      iframe.src = 'https://outlook.office.com/book/BeatBanksBooking@beat-banks.com/?ismsaljsauthenabled';
      iframe.setAttribute('scrolling', 'yes');
      iframe.setAttribute('width', '100%');
      iframe.setAttribute('height', '500');
      iframe.style.cssText = 'width:100%;height:500px;border:0;border-radius:12px;margin-top:8px;display:block;';

      msg.appendChild(iframe);
      msg.style.maxWidth = '95%';
      msg.style.width = '95%';
    }, 300);
  });
}

// Toggle open/close state on the wrapper for arrow vs pill styling
function watchToggleState() {
  var wrapper = document.querySelector('.chat-window-wrapper');
  if (!wrapper || wrapper._toggleWatched) return;
  wrapper._toggleWatched = true;

  var toggle = wrapper.querySelector('.chat-window-toggle');
  if (!toggle) return;

  toggle.addEventListener('click', function() {
    setTimeout(function() {
      var win = wrapper.querySelector('.chat-window');
      var isOpen = win && win.style.display !== 'none' && getComputedStyle(win).opacity !== '0';
      wrapper.classList.toggle('chat-window-open', isOpen);
    }, 200);
  });
}

new MutationObserver(function() {
  injectHeaderLogo();
  injectAvatars();
  injectChips();
  renderIframes();
  watchTextareaHeight();
  watchToggleState();
  injectWelcome();
}).observe(document.body, { childList: true, subtree: true });

// Show bubble only after logo loads
var logoImg = new Image();
logoImg.onload = function() {
  function showWidget() {
    var w = document.querySelector('.chat-window-wrapper');
    if (w) { w.classList.add('bb-ready'); return; }
    new MutationObserver(function(m, obs) {
      var w2 = document.querySelector('.chat-window-wrapper');
      if (w2) { w2.classList.add('bb-ready'); obs.disconnect(); }
    }).observe(document.body, { childList: true, subtree: true });
  }
  showWidget();
};
logoImg.onerror = function() {
  setTimeout(function() {
    var w = document.querySelector('.chat-window-wrapper');
    if (w) w.classList.add('bb-ready');
  }, 2000);
};
logoImg.src = TMG_LOGO;
