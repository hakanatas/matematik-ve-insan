document.addEventListener('DOMContentLoaded', () => {

  // --- STATE VARIABLES ---
  let currentLang = 'en';
  let currentTheme = 'dark';
  
  // --- LANGUAGE SWITCHER ---
  const langBtn = document.getElementById('lang-switch-btn');
  const langLabel = document.getElementById('lang-label');
  
  langBtn.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'tr' : 'en';
    document.body.setAttribute('data-current-lang', currentLang);
    langLabel.textContent = currentLang === 'en' ? 'TR' : 'EN';
    
    // Update active widget sub-labels
    updateWorthVerdict();
    updateCoffeeCaption();
  });

  // --- THEME SWITCHER ---
  const themeBtn = document.getElementById('theme-switch-btn');
  const themeIconSun = document.getElementById('theme-icon-sun');
  const themeIconMoon = document.getElementById('theme-icon-moon');
  const themeLabel = document.getElementById('theme-label');
  const themeLabelTr = document.getElementById('theme-label-tr');

  themeBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', currentTheme);
    
    if (currentTheme === 'dark') {
      themeIconSun.style.display = 'none';
      themeIconMoon.style.display = 'block';
      themeLabel.textContent = 'Light';
      themeLabelTr.textContent = 'Aydınlık';
    } else {
      themeIconSun.style.display = 'block';
      themeIconMoon.style.display = 'none';
      themeLabel.textContent = 'Dark';
      themeLabelTr.textContent = 'Karanlık';
    }
  });

  // --- SCROLLYTELLING WIDGET SWITCHER ---
  const widgets = {
    intro: document.getElementById('widget-intro'),
    worth: document.getElementById('widget-worth'),
    coffee: document.getElementById('widget-coffee'),
    math: document.getElementById('widget-math'),
    postcard: document.getElementById('widget-postcard')
  };

  function switchWidget(activeType) {
    Object.keys(widgets).forEach(key => {
      if (key === activeType) {
        widgets[key].style.display = 'flex';
        widgets[key].style.opacity = '0';
        // Force reflow and add smooth transition
        setTimeout(() => {
          widgets[key].style.transition = 'opacity 0.6s ease';
          widgets[key].style.opacity = '1';
        }, 50);
      } else {
        widgets[key].style.display = 'none';
      }
    });
  }

  // --- TIMELINE DOTS NAVIGATION ---
  const dots = document.querySelectorAll('.timeline-dot');
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const targetSecId = `sec-${dot.getAttribute('data-target-section')}`;
      const element = document.getElementById(targetSecId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  function updateTimelineDots(activeIndex) {
    dots.forEach(dot => {
      if (dot.getAttribute('data-target-section') === String(activeIndex)) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  // --- ACTIVE SECTION DETECTION (IntersectionObserver) ---
  const sections = document.querySelectorAll('.scroll-section');
  const activeSectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const section = entry.target;
        const widgetType = section.getAttribute('data-widget-type');
        const sectionIndex = section.id.split('-')[1];
        
        switchWidget(widgetType);
        updateTimelineDots(sectionIndex);
      }
    });
  }, {
    rootMargin: "-25% 0px -25% 0px", // triggers when centered in viewport
    threshold: 0.1
  });

  sections.forEach(sec => activeSectionObserver.observe(sec))  // --- INTRO CANVAS PARTICLES LOGIC ---
  const introCanvas = document.getElementById('intro-particles-canvas');
  let introCtx = null;
  let particles = [];
  let animationFrameId = null;
  let mouse = { x: null, y: null, radius: 110 };

  if (introCanvas) {
    introCtx = introCanvas.getContext('2d');
    
    function resizeCanvas() {
      const parent = introCanvas.parentElement;
      introCanvas.width = parent.clientWidth;
      introCanvas.height = parent.clientHeight;
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    // Create particles
    const particleCount = 40;
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * introCanvas.width,
        y: Math.random() * introCanvas.height,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        radius: Math.random() * 2 + 1.5
      });
    }
    
    introCanvas.parentElement.addEventListener('mousemove', (e) => {
      const rect = introCanvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    
    introCanvas.parentElement.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
    
    function animateParticles() {
      if (widgets.intro.style.display !== 'none') {
        introCtx.clearRect(0, 0, introCanvas.width, introCanvas.height);
        
        const isDark = document.body.getAttribute('data-theme') === 'dark';
        const primaryColor = isDark ? 'rgba(168, 85, 247, 0.45)' : 'rgba(124, 58, 237, 0.4)';
        const dotColor = isDark ? '#a855f7' : '#7c3aed';
        
        // Draw and update particles
        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          
          if (p.x < 0 || p.x > introCanvas.width) p.vx *= -1;
          if (p.y < 0 || p.y > introCanvas.height) p.vy *= -1;
          
          // Mouse repulsion force
          if (mouse.x !== null && mouse.y !== null) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < mouse.radius) {
              const force = (mouse.radius - dist) / mouse.radius;
              const angle = Math.atan2(dy, dx);
              p.x += Math.cos(angle) * force * 1.8;
              p.y += Math.sin(angle) * force * 1.8;
            }
          }
          
          introCtx.fillStyle = dotColor;
          introCtx.beginPath();
          introCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          introCtx.fill();
        });
        
        // Draw constellation lines
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 85) {
              const opacity = (85 - dist) / 85 * 0.22;
              introCtx.strokeStyle = isDark ? `rgba(168, 85, 247, ${opacity})` : `rgba(124, 58, 237, ${opacity})`;
              introCtx.lineWidth = 0.9;
              introCtx.beginPath();
              introCtx.moveTo(particles[i].x, particles[i].y);
              introCtx.lineTo(particles[j].x, particles[j].y);
              introCtx.stroke();
            }
          }
        }
      }
      animationFrameId = requestAnimationFrame(animateParticles);
    }
    
    animateParticles();
  }

  // --- WIDGET 1: WORTH SLIDER GRAPHIC LOGIC ---
  const worthSlider = document.getElementById('worth-slider-input');
  const perfVal = document.getElementById('perf-val');
  const performancePath = document.getElementById('performance-path');
  const worthVerdictText = document.getElementById('worth-verdict-text');
  const worthDot = document.getElementById('worth-dot');
  const perfDot = document.getElementById('perf-dot');
  const graphTooltip = document.getElementById('graph-tooltip');
  
  const verdicts = {
    failing: {
      en: "Failing grade. Your worth is still 100%.",
      tr: "Düşük başarı. İnsani değeriniz hâlâ %100."
    },
    average: {
      en: "Average performance. Your worth is still 100%.",
      tr: "Ortalama başarı. İnsani değeriniz hâlâ %100."
    },
    good: {
      en: "Good performance. Your worth is still 100%.",
      tr: "Yüksek başarı. İnsani değeriniz hâlâ %100."
    },
    excellent: {
      en: "Perfect score! Your worth is still 100%.",
      tr: "Kusursuz başarı! İnsani değeriniz hâlâ %100."
    }
  };

  function updateWorthVerdict() {
    if (!worthSlider) return;
    const val = parseInt(worthSlider.value);
    perfVal.textContent = val + '%';
    
    const targetY = 162 - (val * 1.44); // Maps 0-100 to 162-18
    const targetX = val * 4; // Maps 0-100 to 0-400
    performancePath.setAttribute('d', `M 0 162 C 100 ${162 - val * 0.3}, 200 ${140 - val * 0.9}, 400 ${targetY}`);
    
    // Update SVG indicator circles
    if (worthDot) {
      worthDot.setAttribute('cx', targetX);
    }
    if (perfDot) {
      perfDot.setAttribute('cx', targetX);
      perfDot.setAttribute('cy', targetY);
    }
    
    // Update floating tooltip content & position
    if (graphTooltip) {
      const tooltipText = currentLang === 'en' 
        ? `Performance: ${val}% | Worth: 100%` 
        : `Başarı: %${val} | Değer: %100`;
      graphTooltip.textContent = tooltipText;
      
      const leftPct = (targetX / 400) * 100;
      const topPct = (targetY / 180) * 100;
      graphTooltip.style.left = `calc(${leftPct}% - 70px)`;
      graphTooltip.style.top = `calc(${topPct}% - 48px)`;
      graphTooltip.style.opacity = '1';
    }
    
    // Update verdict text
    let key = 'average';
    if (val < 30) key = 'failing';
    else if (val >= 30 && val < 70) key = 'average';
    else if (val >= 70 && val < 90) key = 'good';
    else key = 'excellent';
    
    if (worthVerdictText) {
      worthVerdictText.querySelector('.lang-en').textContent = verdicts[key].en;
      worthVerdictText.querySelector('.lang-tr').textContent = verdicts[key].tr;
    }
  }

  if (worthSlider) {
    worthSlider.addEventListener('input', updateWorthVerdict);
    updateWorthVerdict();
  }

  // --- WIDGET 2: COFFEE CUP POUR & SIP LOGIC ---
  const cupLiquid = document.getElementById('cup-liquid');
  const steamContainer = document.getElementById('steam-container');
  const coffeePourBtn = document.getElementById('coffee-pour-btn');
  const coffeeSipBtn = document.getElementById('coffee-sip-btn');
  const coffeeTxt = document.getElementById('coffee-txt');
  const cupContainer = document.getElementById('cup-container');
  const coffeeStream = document.getElementById('coffee-stream');
  
  let coffeeLevel = 0; // percentage
  let isCoffeePouring = false;

  const coffeeCaptions = [
    {
      en: '"I\'m sorry about your mother. Let me take you to coffee."',
      tr: '"Anneniz için gerçekten üzgünüm. Gelin size bir kahve ısmarlayayım."'
    },
    {
      en: 'Refilled with more grace! You are always worth having coffee with.',
      tr: 'Bardağınız lütufla tazelendi! Sırf var olduğunuz için kahve içilmeye değersiniz.'
    }
  ];

  const sipQuotes = {
    en: [
      "A sip of grace... take a deep breath.",
      "Your worth isn't tied to your output. Enjoy the warmth.",
      "Failure is a safe place to learn and grow.",
      "Even if you fail, you are still worth having coffee with.",
      "Grace is unearned goodness. Receive it freely."
    ],
    tr: [
      "Lütuftan bir yudum... Derin bir nefes alın.",
      "Değeriniz ürettiğiniz şeylere bağlı değildir. Sıcaklığın tadını çıkarın.",
      "Başarısızlık, öğrenmek ve büyümek için güvenli bir alandır.",
      "Başarısız olsanız bile, siz hâlâ kahve içilmeye değer birisiniz.",
      "Lütuf, hak edilmemiş bir nezakettir. Karşılıksızca kabul edin."
    ]
  };

  function fillCoffee() {
    if (isCoffeePouring || coffeeLevel >= 85) return;
    isCoffeePouring = true;
    
    // Animate Stream pouring down
    if (coffeeStream) {
      coffeeStream.style.height = '145px';
    }
    
    setTimeout(() => {
      if (cupLiquid) {
        cupLiquid.style.height = '85%';
      }
      coffeeLevel = 85;
      
      setTimeout(() => {
        if (coffeeStream) {
          coffeeStream.style.height = '0';
        }
        isCoffeePouring = false;
        
        if (steamContainer) steamContainer.style.opacity = '1';
        if (coffeePourBtn) coffeePourBtn.style.display = 'none';
        if (coffeeSipBtn) coffeeSipBtn.style.display = 'block';
        
        if (coffeeTxt) {
          coffeeTxt.style.opacity = '1';
          coffeeTxt.style.transform = 'translateY(0)';
          const captionObj = coffeeCaptions[0];
          coffeeTxt.querySelector('.lang-en').textContent = captionObj.en;
          coffeeTxt.querySelector('.lang-tr').textContent = captionObj.tr;
        }
      }, 900);
    }, 400);
  }

  function sipCoffee() {
    if (isCoffeePouring || coffeeLevel <= 0) return;
    
    coffeeLevel -= 17; // Drains in 5 sips
    if (coffeeLevel < 0) coffeeLevel = 0;
    
    if (cupLiquid) {
      cupLiquid.style.height = `${coffeeLevel}%`;
    }
    
    if (coffeeLevel <= 0) {
      if (steamContainer) steamContainer.style.opacity = '0';
      if (coffeePourBtn) coffeePourBtn.style.display = 'block';
      if (coffeeSipBtn) coffeeSipBtn.style.display = 'none';
      
      if (coffeeTxt) {
        coffeeTxt.querySelector('.lang-en').textContent = "Empty cup. Pour another to reflect on grace.";
        coffeeTxt.querySelector('.lang-tr').textContent = "Bardak boşaldı. Lütuf üzerine düşünmek için tekrar doldurun.";
      }
    } else {
      const randIdx = Math.floor(Math.random() * sipQuotes.en.length);
      if (coffeeTxt) {
        coffeeTxt.querySelector('.lang-en').textContent = sipQuotes.en[randIdx];
        coffeeTxt.querySelector('.lang-tr').textContent = sipQuotes.tr[randIdx];
      }
    }
  }

  function updateCoffeeCaption() {
    if (coffeeLevel === 0) {
      if (coffeeTxt) {
        coffeeTxt.querySelector('.lang-en').textContent = "Empty cup. Pour another to reflect on grace.";
        coffeeTxt.querySelector('.lang-tr').textContent = "Bardak boşaldı. Lütuf üzerine düşünmek için tekrar doldurun.";
      }
    } else if (coffeeLevel === 85) {
      if (coffeeTxt) {
        const captionObj = coffeeCaptions[0];
        coffeeTxt.querySelector('.lang-en').textContent = captionObj.en;
        coffeeTxt.querySelector('.lang-tr').textContent = captionObj.tr;
      }
    }
  }

  if (coffeePourBtn) {
    coffeePourBtn.addEventListener('click', fillCoffee);
  }
  if (coffeeSipBtn) {
    coffeeSipBtn.addEventListener('click', sipCoffee);
  }
  if (cupContainer) {
    cupContainer.addEventListener('click', () => {
      if (coffeeLevel <= 0) {
        fillCoffee();
      } else {
        sipCoffee();
      }
    });
  }

  // --- WIDGET 3: MATH DECK ROTATION & MINI-VISUALIZATIONS ---
  const mathCards = document.querySelectorAll('.math-card');
  const nextBtn = document.getElementById('deck-next-btn');
  const prevBtn = document.getElementById('deck-prev-btn');
  let cardIndex = 0;
  const totalCards = mathCards.length;

  function rotateDeck(direction) {
    if (direction === 'next') {
      cardIndex = (cardIndex + 1) % totalCards;
    } else {
      cardIndex = (cardIndex - 1 + totalCards) % totalCards;
    }
    
    mathCards.forEach((card, idx) => {
      card.classList.remove('active', 'next', 'back');
      
      if (idx === cardIndex) {
        card.classList.add('active');
      } else if (idx === (cardIndex + 1) % totalCards) {
        card.classList.add('next');
      } else {
        card.classList.add('back');
      }
    });
  }

  if (nextBtn) nextBtn.addEventListener('click', () => rotateDeck('next'));
  if (prevBtn) prevBtn.addEventListener('click', () => rotateDeck('prev'));
  
  mathCards.forEach(card => {
    card.addEventListener('click', () => rotateDeck('next'));
  });

  // Math visual 1: Möbius strip animation
  const mobiusTrack = document.getElementById('mobius-track');
  const mobiusDot = document.getElementById('mobius-dot');
  let mobiusProgress = 0;
  
  function animateMobius() {
    if (mobiusTrack && mobiusDot && widgets.math.style.display !== 'none' && cardIndex === 0) {
      mobiusProgress += 0.55;
      const totalLength = mobiusTrack.getTotalLength();
      const pt = mobiusTrack.getPointAtLength((mobiusProgress) % totalLength);
      mobiusDot.setAttribute('cx', pt.x);
      mobiusDot.setAttribute('cy', pt.y);
      
      const sideFactor = Math.sin((mobiusProgress / totalLength) * Math.PI * 2);
      mobiusDot.setAttribute('r', 5 + sideFactor * 1.5);
      mobiusDot.setAttribute('fill', sideFactor > 0 ? 'var(--secondary)' : 'var(--primary)');
    }
    requestAnimationFrame(animateMobius);
  }
  animateMobius();

  // Math visual 2: Banach-Tarski split
  const banachRoot = document.getElementById('banach-root');
  if (banachRoot) {
    banachRoot.addEventListener('click', (e) => {
      e.stopPropagation(); // Stop from rotating math card deck
      banachRoot.classList.toggle('split');
    });
  }

  // Math visual 3: Sum of Odd Integers grid
  const oddsumGrid = document.getElementById('oddsum-grid-container');
  const oddsumSlider = document.getElementById('oddsum-slider-input');
  const oddsumN = document.getElementById('oddsum-n-val');
  const oddsumNTr = document.getElementById('oddsum-n-val-tr');
  const oddsumSum = document.getElementById('oddsum-sum-val');
  const oddsumSumTr = document.getElementById('oddsum-sum-val-tr');
  
  function initOddsumGrid() {
    if (!oddsumGrid) return;
    oddsumGrid.innerHTML = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const dot = document.createElement('div');
        dot.classList.add('oddsum-dot');
        dot.dataset.r = r;
        dot.dataset.c = c;
        oddsumGrid.appendChild(dot);
      }
    }
    updateOddsumGrid();
  }
  
  function updateOddsumGrid() {
    if (!oddsumSlider || !oddsumGrid) return;
    const n = parseInt(oddsumSlider.value);
    
    if (oddsumN) oddsumN.textContent = n;
    if (oddsumNTr) oddsumNTr.textContent = n;
    if (oddsumSum) oddsumSum.textContent = n * n;
    if (oddsumSumTr) oddsumSumTr.textContent = n * n;
    
    const dots = oddsumGrid.querySelectorAll('.oddsum-dot');
    dots.forEach(dot => {
      const r = parseInt(dot.dataset.r);
      const c = parseInt(dot.dataset.c);
      const shell = Math.max(r, c); // Shell index
      
      if (shell < n) {
        dot.classList.add('active');
        if (shell === 0) {
          dot.style.backgroundColor = 'var(--primary)';
          dot.style.boxShadow = '0 0 6px var(--primary-glow)';
        } else if (shell === 1) {
          dot.style.backgroundColor = 'var(--secondary)';
          dot.style.boxShadow = '0 0 6px var(--secondary-glow)';
        } else if (shell === 2) {
          dot.style.backgroundColor = 'var(--accent)';
          dot.style.boxShadow = '0 0 6px var(--accent-glow)';
        } else if (shell === 3) {
          dot.style.backgroundColor = 'hsl(190, 85%, 55%)';
          dot.style.boxShadow = '0 0 6px hsla(190, 85%, 55%, 0.4)';
        } else {
          dot.style.backgroundColor = 'hsl(300, 80%, 65%)';
          dot.style.boxShadow = '0 0 6px hsla(300, 80%, 65%, 0.4)';
        }
      } else {
        dot.classList.remove('active');
        dot.style.backgroundColor = 'var(--card-border)';
        dot.style.boxShadow = 'none';
      }
    });
  }
  
  if (oddsumSlider) {
    oddsumSlider.addEventListener('input', updateOddsumGrid);
    oddsumSlider.addEventListener('click', (e) => e.stopPropagation()); // prevent card deck rotation
  }
  initOddsumGrid();

  // --- WIDGET 4: POSTCARD INTERACTIVE BUILDER ---
  const pMsgInput = document.getElementById('postcard-msg-input');
  const pSigInput = document.getElementById('postcard-sig-input');
  const pCardMsg = document.getElementById('p-card-msg');
  const pCardSig = document.getElementById('p-card-sig');
  const postcardInner = document.getElementById('postcard-inner-el');
  const postcardFlipBtn = document.getElementById('postcard-flip-btn');
  const postcardFront = document.getElementById('postcard-front-el');
  const postcardContainer = document.getElementById('widget-postcard');
  const themeDotBtns = document.querySelectorAll('.theme-dot-btn');
  
  let currentPostcardTheme = 'theme-default';
  
  const defaultMsg = {
    en: "Thank you for believing in me when I doubted myself. Your grace changed my journey.",
    tr: "Kendimden şüphe duyduğumda bana inandığınız için teşekkür ederim. Lütfunuz yolumu değiştirdi."
  };

  // Input bindings
  if (pMsgInput) {
    pMsgInput.addEventListener('input', () => {
      if (pCardMsg) {
        pCardMsg.innerHTML = pMsgInput.value.replace(/\n/g, '<br>') || 
          (currentLang === 'en' ? defaultMsg.en : defaultMsg.tr);
      }
    });
  }

  if (pSigInput) {
    pSigInput.addEventListener('input', () => {
      if (pCardSig) {
        pCardSig.textContent = pSigInput.value ? `~ ${pSigInput.value}` : '~ Anonymous';
      }
    });
  }

  // 3D card flip
  function togglePostcardFlip() {
    if (postcardInner) {
      postcardInner.classList.toggle('flipped');
    }
  }

  if (postcardFlipBtn) postcardFlipBtn.addEventListener('click', togglePostcardFlip);
  if (postcardFront) postcardFront.addEventListener('click', togglePostcardFlip);

  // Themes
  themeDotBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeDotBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      if (postcardContainer) {
        postcardContainer.classList.remove(currentPostcardTheme);
        currentPostcardTheme = btn.getAttribute('data-theme');
        postcardContainer.classList.add(currentPostcardTheme);
      }
    });
  });

  // Copy Text
  const copyBtn = document.getElementById('postcard-copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const textToCopy = `${(pMsgInput && pMsgInput.value) || (currentLang === 'en' ? defaultMsg.en : defaultMsg.tr)}\n\n~ ${(pSigInput && pSigInput.value) || 'Anonymous'}`;
      navigator.clipboard.writeText(textToCopy).then(() => {
        const alertMsg = currentLang === 'en' ? 'Postcard text copied to clipboard!' : 'Postkart metni panoya kopyalandı!';
        alert(alertMsg);
      });
    });
  }

  // Export Canvas Image with Theme Colors
  const genBtn = document.getElementById('postcard-gen-btn');
  if (genBtn) genBtn.addEventListener('click', exportPostcard);

  const themeColors = {
    'theme-default': { bgStart: '#15102a', bgEnd: '#0b0918', primary: '#a855f7', secondary: '#10b981' },
    'theme-gold': { bgStart: '#3d2a08', bgEnd: '#1c1303', primary: '#f59e0b', secondary: '#eab308' },
    'theme-lavender': { bgStart: '#2d1b4c', bgEnd: '#130a24', primary: '#c084fc', secondary: '#a855f7' },
    'theme-ocean': { bgStart: '#082d3d', bgEnd: '#03131c', primary: '#06b6d4', secondary: '#10b981' }
  };

  function exportPostcard() {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');
    
    const activeColors = themeColors[currentPostcardTheme] || themeColors['theme-default'];
    
    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 800, 500);
    grad.addColorStop(0, activeColors.bgStart);
    grad.addColorStop(1, activeColors.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 500);
    
    // Subtle inner glowing border
    ctx.strokeStyle = activeColors.primary;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    ctx.strokeRect(15, 15, 770, 470);
    ctx.globalAlpha = 1.0;
    
    // Divider line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(480, 40);
    ctx.lineTo(480, 460);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Stamp
    ctx.strokeStyle = activeColors.primary;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(670, 45, 85, 105);
    ctx.setLineDash([]);
    ctx.fillStyle = activeColors.primary;
    ctx.globalAlpha = 0.08;
    ctx.fillRect(670, 45, 85, 105);
    ctx.globalAlpha = 1.0;
    
    // Stamp interior icon
    ctx.fillStyle = activeColors.primary;
    ctx.font = '36px sans-serif';
    ctx.fillText('✉', 696, 110);
    
    // Address lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(510, 280 + i * 45);
      ctx.lineTo(740, 280 + i * 45);
      ctx.stroke();
    }
    
    // Draw text message
    ctx.fillStyle = '#f3f4f6';
    ctx.font = 'italic 22px Georgia, serif';
    const text = (pMsgInput && pMsgInput.value) || (currentLang === 'en' ? defaultMsg.en : defaultMsg.tr);
    wrapText(ctx, text, 45, 85, 400, 34);
    
    // Draw Signature
    ctx.fillStyle = activeColors.primary;
    ctx.font = 'bold italic 19px Georgia, serif';
    const signature = (pSigInput && pSigInput.value) ? `~ ${pSigInput.value}` : '~ Anonymous';
    ctx.fillText(signature, 220, 430);
    
    // Trigger download
    const link = document.createElement('a');
    link.download = 'postcard_of_grace.png';
    link.href = canvas.toDataURL();
    link.click();
  }

  function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + ' ';
      let metrics = context.measureText(testLine);
      let testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        context.fillText(line, x, y);
        line = words[n] + ' ';
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    context.fillText(line, x, y);
  }

  // --- SCROLL ANIMATION FALLBACK FOR BROWSERS WITHOUT NATIVE CSS SUPPORT ---
  const hasNativeScrollAnimations = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  
  if (!hasNativeScrollAnimations) {
    const fallbackObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const ratio = entry.intersectionRatio;
        entry.target.style.opacity = ratio;
        entry.target.style.transform = `translateY(${(1 - ratio) * 35}px)`;
      });
    }, {
      threshold: Array.from({ length: 51 }, (_, i) => i / 50)
    });
    
    sections.forEach(sec => fallbackObserver.observe(sec));
  }
});
