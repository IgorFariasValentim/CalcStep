/**
 * CalcStep Application Controller
 * Com easter egg de quebra da calculadora e expansão multidisciplinar.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // App State
  let currentOperation = 'general'; // 'general' | 'derive' | 'integrate'
  let isHubUnlocked = false;

  // DOM Elements
  const btnGeneral = document.getElementById('btn-general');
  const btnDerive = document.getElementById('btn-derive');
  const btnIntegrate = document.getElementById('btn-integrate');
  const mathInput = document.getElementById('math-input');
  const inputPrefix = document.getElementById('input-prefix');
  const inputSuffix = document.getElementById('input-suffix');
  const clearBtn = document.getElementById('clear-btn');
  const solveBtn = document.getElementById('solve-btn');
  const keyBtns = document.querySelectorAll('.key-btn:not(#key-backspace):not(#key-equals)');
  const keyBackspace = document.getElementById('key-backspace');
  const keyEquals = document.getElementById('key-equals');
  const equalsIndicator = document.getElementById('equals-indicator');
  const displayResultValue = document.getElementById('display-result-value');
  const solutionSection = document.getElementById('solution-section');
  const emptyState = document.getElementById('empty-state');
  const previewMath = document.getElementById('preview-math');
  const stepsContainer = document.getElementById('steps-container');
  const exampleChips = document.querySelectorAll('.example-chip');
  const ruleTooltip = document.getElementById('rule-tooltip');
  const finalResultCard = document.querySelector('.final-result-card');
  const finalResultValue = document.getElementById('final-result-value');
  
  // Graph Elements
  const canvas = document.getElementById('graph-canvas');
  const ctx = canvas.getContext('2d');
  const toggleGraphBtn = document.getElementById('toggle-graph');
  const graphWrapper = document.getElementById('graph-wrapper');
  let isGraphMinimized = false;

  // Easter Egg & Hub Elements
  const secretHammer = document.getElementById('secret-hammer');
  const secretRepair = document.getElementById('secret-repair');
  const calcCard = document.getElementById('calc-card');
  const calcFace = document.getElementById('calc-face');
  const eyeLeft = document.getElementById('eye-left');
  const eyeRight = document.getElementById('eye-right');
  const pupilLeft = document.getElementById('pupil-left');
  const pupilRight = document.getElementById('pupil-right');

  const calcCracks = document.getElementById('calc-cracks');
  const hubGhost = document.getElementById('hub-ghost');
  const floatingGhost = document.getElementById('floating-ghost');
  const hubSection = document.getElementById('hub-section');
  const calcHeaderActions = document.getElementById('calc-header-actions');
  const backToHubBtns = document.querySelectorAll('.back-to-hub-btn');
  
  const hubCardMath = document.getElementById('hub-card-math');
  const hubCardPhysics = document.getElementById('hub-card-physics');
  const hubCardAstro = document.getElementById('hub-card-astro');
  const hubCardPhilosophy = document.getElementById('hub-card-philosophy');
  
  const physicsModule = document.getElementById('physics-module');
  const astroModule = document.getElementById('astro-module');
  const philosophyModule = document.getElementById('philosophy-module');

  // Rule definitions for interactive tooltips
  const mathematicalRules = {
    'sum-rule': {
      title: 'Regra da Soma e Diferença',
      formula: '\\frac{d}{dx}[f(x) \\pm g(x)] = f\'(x) \\pm g\'(x)',
      description: 'A derivada ou integral de uma soma/diferença de termos é igual à soma/diferença das derivadas ou integrais de cada termo individualmente.'
    },
    'constant-rule': {
      title: 'Regra do Fator Constante',
      formula: '\\int c \\cdot f(x) \\, dx = c \\int f(x) \\, dx',
      description: 'Constantes multiplicativas podem ser retiradas da operação de integração ou diferenciação para simplificar o cálculo do operando.'
    },
    'power-rule': {
      title: 'Regra da Potência',
      formula: '\\frac{d}{dx} x^n = n x^{n-1} \\quad \\Big| \\quad \\int x^n \\, dx = \\frac{x^{n+1}}{n+1}',
      description: 'Para termos de potência de x: na derivada, multiplicamos pelo expoente e subtraímos 1. Na integral, somamos 1 ao expoente e dividimos pelo novo valor.'
    },
    'final-result': {
      title: 'Simplificação e Resultado',
      formula: 'f(x) \\implies F(x) \\text{ ou } f\'(x)',
      description: 'Somamos os resultados de todos os termos individuais resolvidos, efetuamos as simplificações aritméticas e adicionamos a constante C na integral.'
    }
  };

  // 1. Operation Switcher Handler
  function setOperation(op) {
    currentOperation = op;
    const root = document.documentElement;

    if (op === 'general') {
      btnGeneral.classList.add('active');
      btnDerive.classList.remove('active');
      btnIntegrate.classList.remove('active');
      
      inputPrefix.textContent = '';
      inputSuffix.textContent = '';
      mathInput.placeholder = 'Ex: 2 + 3 * sqrt(16)';
      
      // Update accent CSS variables to General color (Purple)
      root.style.setProperty('--accent-color', 'var(--color-general)');
      root.style.setProperty('--accent-glow', 'var(--color-general-glow)');
      root.style.setProperty('--accent-gradient', 'var(--color-general-gradient)');
    } else if (op === 'derive') {
      btnGeneral.classList.remove('active');
      btnDerive.classList.add('active');
      btnIntegrate.classList.remove('active');
      
      inputPrefix.textContent = 'd/dx [';
      inputSuffix.textContent = ']';
      mathInput.placeholder = 'Ex: 3x^2 - 5x + 4';
      
      // Update accent CSS variables to Cyan
      root.style.setProperty('--accent-color', 'var(--color-derive)');
      root.style.setProperty('--accent-glow', 'var(--color-derive-glow)');
      root.style.setProperty('--accent-gradient', 'var(--color-derive-gradient)');
    } else {
      btnGeneral.classList.remove('active');
      btnDerive.classList.remove('active');
      btnIntegrate.classList.add('active');
      
      inputPrefix.innerHTML = '&int; (';
      inputSuffix.textContent = ') dx';
      mathInput.placeholder = 'Ex: 4x^3 - 2x + 1';

      // Update accent CSS variables to Emerald
      root.style.setProperty('--accent-color', 'var(--color-integrate)');
      root.style.setProperty('--accent-glow', 'var(--color-integrate-glow)');
      root.style.setProperty('--accent-gradient', 'var(--color-integrate-gradient)');
    }

    updateInputPreview();
  }

  btnGeneral.addEventListener('click', () => setOperation('general'));
  btnDerive.addEventListener('click', () => setOperation('derive'));
  btnIntegrate.addEventListener('click', () => setOperation('integrate'));

  // 2. Keyboard Buttons and Math Input
  keyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-value');
      const start = mathInput.selectionStart;
      const end = mathInput.selectionEnd;
      const text = mathInput.value;
      
      mathInput.value = text.substring(0, start) + val + text.substring(end);
      mathInput.focus();
      
      // Move cursor to right place after insertion
      const newCursorPos = start + val.length;
      mathInput.setSelectionRange(newCursorPos, newCursorPos);
      
      updateInputPreview();
    });
  });

  keyBackspace.addEventListener('click', () => {
    const start = mathInput.selectionStart;
    const end = mathInput.selectionEnd;
    const text = mathInput.value;

    if (start === end) {
      if (start > 0) {
        mathInput.value = text.substring(0, start - 1) + text.substring(start);
        mathInput.setSelectionRange(start - 1, start - 1);
      }
    } else {
      mathInput.value = text.substring(0, start) + text.substring(end);
      mathInput.setSelectionRange(start, start);
    }
    
    mathInput.focus();
    updateInputPreview();
  });

  mathInput.addEventListener('input', updateInputPreview);

  clearBtn.addEventListener('click', () => {
    mathInput.value = '';
    solutionSection.style.display = 'none';
    emptyState.style.display = 'flex';
    mathInput.focus();
    updateInputPreview();
  });

  function resetDisplayResult() {
    if (equalsIndicator) equalsIndicator.style.display = 'none';
    if (displayResultValue) displayResultValue.innerHTML = '';
  }

  // Live KaTeX preview of current input expression
  function updateInputPreview() {
    resetDisplayResult();
    const val = mathInput.value.trim();
    if (!val) {
      previewMath.innerHTML = '';
      return;
    }

    try {
      let latexExpr = currentOperation === 'general'
        ? CalcStepSolver.exprToLatexGeneral(val)
        : CalcStepSolver.exprToLatex(val);
      let fullLatex = '';
      
      if (currentOperation === 'general') {
        fullLatex = latexExpr;
      } else if (currentOperation === 'derive') {
        fullLatex = `\\frac{d}{dx}\\left(${latexExpr}\\right)`;
      } else {
        fullLatex = `\\int \\left(${latexExpr}\\right) \\, dx`;
      }
      
      katex.render(fullLatex, previewMath, { throwOnError: false });
    } catch (e) {
      // If incomplete or malformed expression, render it raw
      previewMath.textContent = val;
    }
  }

  // Examples chip loading
  exampleChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const expr = chip.getAttribute('data-expr');
      const op = chip.getAttribute('data-op');
      
      setOperation(op);
      mathInput.value = expr;
      updateInputPreview();
      
      // Auto-trigger calculation
      solveBtn.click();
    });
  });

  // Bind Equals Button in Virtual Keyboard
  if (keyEquals) {
    keyEquals.addEventListener('click', () => {
      solveBtn.click();
    });
  }

  // Bind Physical Enter Key
  mathInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      solveBtn.click();
    }
  });

  // Solve Calculation
  solveBtn.addEventListener('click', () => {
    const expr = mathInput.value.trim();
    if (!expr) {
      alert("Por favor, insira uma expressão matemática antes de calcular!");
      return;
    }

    emptyState.style.display = 'none';
    solutionSection.style.display = 'flex';
    updateInputPreview();

    stepsContainer.innerHTML = '';

    let solution = null;
    try {
      if (currentOperation === 'general') {
        solution = CalcStepSolver.solveGeneral(expr);
      } else if (currentOperation === 'derive') {
        solution = CalcStepSolver.solveDerivative(expr);
      } else {
        solution = CalcStepSolver.solveIntegral(expr);
      }

      if (solution.error) {
        finalResultCard.style.display = 'none';
        resetDisplayResult();
        stepsContainer.innerHTML = `
          <div class="step-card" style="border-left-color: var(--error); border-left-width: 4px; border-left-style: solid;">
            <div class="step-header">
              <span class="step-number" style="background: rgba(239, 68, 68, 0.15); color: var(--error);">Aviso</span>
              <span class="step-title">Expressão Não Suportada</span>
            </div>
            <div class="step-explanation">
              ${solution.error}
            </div>
          </div>
        `;
        return;
      }

      // Display result on the calculator screen
      if (equalsIndicator && displayResultValue) {
        equalsIndicator.style.display = 'inline';
        let displayResultLatex = '';
        if (currentOperation === 'general') {
          displayResultLatex = solution.result;
        } else if (currentOperation === 'derive') {
          displayResultLatex = `f'(x) = ${solution.result}`;
        } else {
          displayResultLatex = `F(x) = ${solution.result}`;
        }
        renderKatexSecurely(displayResultLatex, displayResultValue);
      }

      // Display Final Result Card
      finalResultCard.style.display = 'flex';
      let finalResultLatex = '';
      if (currentOperation === 'general') {
        finalResultLatex = solution.result;
      } else if (currentOperation === 'derive') {
        finalResultLatex = `f'(x) = ${solution.result}`;
      } else {
        finalResultLatex = `F(x) = ${solution.result}`;
      }
      renderKatexSecurely(finalResultLatex, finalResultValue);

      solution.steps.forEach((step, idx) => {
        const card = createStepCard(step, idx + 1);
        card.style.animationDelay = `${idx * 0.25}s`;
        stepsContainer.appendChild(card);
      });

      document.querySelectorAll('.step-result-math, .step-formula').forEach(el => {
        const latex = el.getAttribute('data-latex');
        if (latex) {
          renderKatexSecurely(latex, el);
        }
      });

      // Plot Graph
      plotGraph(expr, solution.result, currentOperation);

    } catch (err) {
      console.error(err);
      finalResultCard.style.display = 'none';
      stepsContainer.innerHTML = `
        <div class="step-card" style="border-left-color: var(--error)">
          <div class="step-header">
            <span class="step-number" style="background: rgba(239, 68, 68, 0.15); color: var(--error);">Erro</span>
            <span class="step-title">Não foi possível resolver a expressão</span>
          </div>
          <div class="step-explanation">
            Ocorreu um erro ao analisar ou computar o passo a passo. Verifique a sintaxe da expressão.
            <br><small style="color: var(--text-tertiary)">Detalhe: ${err.message}</small>
          </div>
        </div>
      `;
    }
  });

  function createStepCard(step, num) {
    const card = document.createElement('div');
    card.className = 'step-card';
    
    let badgeHtml = '';
    if (step.rule) {
      const ruleText = mathematicalRules[step.rule]?.title || 'Regra';
      badgeHtml = `
        <span class="rule-badge" data-rule="${step.rule}">
          <i data-lucide="help-circle" style="width:13px; height:13px;"></i>
          ${ruleText}
        </span>
      `;
    }

    card.innerHTML = `
      <div class="step-header">
        <span class="step-number">Passo ${num}</span>
        <span class="step-title">${step.title}</span>
        ${badgeHtml}
      </div>
      <p class="step-explanation">${step.explanation}</p>
      <div class="step-math-block">
        ${step.formula ? `<div class="step-formula" data-latex="${step.formula}"></div>` : ''}
        <div class="step-result-math" data-latex="\\[ ${step.latex} \\]"></div>
      </div>
    `;

    lucide.createIcons({
      node: card
    });

    const badge = card.querySelector('.rule-badge');
    if (badge) {
      badge.addEventListener('mouseenter', (e) => showTooltip(e, step.rule));
      badge.addEventListener('mouseleave', hideTooltip);
    }

    return card;
  }

  // Tooltip Functions
  function showTooltip(e, ruleKey) {
    const rule = mathematicalRules[ruleKey];
    if (!rule) return;

    const rect = e.currentTarget.getBoundingClientRect();
    
    document.getElementById('tooltip-title').textContent = rule.title;
    document.getElementById('tooltip-description').textContent = rule.description;

    const mathEl = document.getElementById('tooltip-formula');
    renderKatexSecurely(rule.formula, mathEl, { throwOnError: false, displayMode: true });

    ruleTooltip.style.display = 'block';
    
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const scrollX = window.scrollX || document.documentElement.scrollLeft;

    const tooltipHeight = ruleTooltip.offsetHeight;
    const tooltipWidth = ruleTooltip.offsetWidth;

    ruleTooltip.style.top = `${rect.top + scrollY - tooltipHeight - 12}px`;
    ruleTooltip.style.left = `${rect.left + scrollX + (rect.width / 2) - (tooltipWidth / 2)}px`;
  }

  function hideTooltip() {
    ruleTooltip.style.display = 'none';
  }

  function renderKatexSecurely(latex, element, options = { displayMode: true, throwOnError: false }) {
    let clean = latex.trim();
    if (clean.startsWith('\\[') && clean.endsWith('\\]')) {
      clean = clean.substring(2, clean.length - 2).trim();
    } else if (clean.startsWith('$$') && clean.endsWith('$$')) {
      clean = clean.substring(2, clean.length - 2).trim();
    }
    katex.render(clean, element, options);
  }

  window.addEventListener('scroll', hideTooltip);
  window.addEventListener('resize', hideTooltip);

  // Minimize Graph
  toggleGraphBtn.addEventListener('click', () => {
    isGraphMinimized = !isGraphMinimized;
    if (isGraphMinimized) {
      graphWrapper.style.maxHeight = '0px';
      toggleGraphBtn.innerHTML = '<i data-lucide="eye-off"></i>';
    } else {
      graphWrapper.style.maxHeight = '500px';
      toggleGraphBtn.innerHTML = '<i data-lucide="eye"></i>';
      const expr = mathInput.value.trim();
      if (expr) solveBtn.click();
    }
    lucide.createIcons({ node: toggleGraphBtn });
  });

  // Graph Plotter
  function plotGraph(expr, resultLatex, mode) {
    const graphCard = canvas.closest('.graph-card');
    if (mode === 'general') {
      if (graphCard) graphCard.style.display = 'none';
      return;
    } else {
      if (graphCard) graphCard.style.display = 'block';
    }

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    
    ctx.clearRect(0, 0, width, height);

    const scaleX = width / 10;
    const scaleY = height / 10;
    const originX = width / 2;
    const originY = height / 2;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;

    for (let x = -5; x <= 5; x++) {
      let px = originX + x * scaleX;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }

    for (let y = -5; y <= 5; y++) {
      let py = originY - y * scaleY;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
    ctx.stroke();

    const parsedOriginal = CalcStepSolver.splitTerms(expr).map(t => CalcStepSolver.parseTerm(t));
    
    function evalFunction(parsedTerms, xVal) {
      let sum = 0;
      parsedTerms.forEach(t => {
        if (t.type === 'constant') {
          sum += t.coeff;
        } else if (t.type === 'power') {
          sum += t.coeff * Math.pow(xVal, t.power);
        } else if (t.type === 'sin') {
          sum += t.coeff * Math.sin(xVal);
        } else if (t.type === 'cos') {
          sum += t.coeff * Math.cos(xVal);
        } else if (t.type === 'exp') {
          sum += t.coeff * Math.exp(xVal);
        }
      });
      return sum;
    }

    function evalResult(xVal) {
      if (mode === 'derive') {
        let sum = 0;
        parsedOriginal.forEach(orig => {
          if (orig.type === 'power') {
            sum += orig.coeff * orig.power * Math.pow(xVal, orig.power - 1);
          } else if (orig.type === 'sin') {
            sum += orig.coeff * Math.cos(xVal);
          } else if (orig.type === 'cos') {
            sum += -orig.coeff * Math.sin(xVal);
          } else if (orig.type === 'exp') {
            sum += orig.coeff * Math.exp(xVal);
          }
        });
        return sum;
      } else {
        let sum = 0;
        parsedOriginal.forEach(orig => {
          if (orig.type === 'constant') {
            sum += orig.coeff * xVal;
          } else if (orig.type === 'power') {
            if (orig.power === -1) {
              sum += orig.coeff * Math.log(Math.abs(xVal));
            } else {
              sum += (orig.coeff / (orig.power + 1)) * Math.pow(xVal, orig.power + 1);
            }
          } else if (orig.type === 'sin') {
            sum += -orig.coeff * Math.cos(xVal);
          } else if (orig.type === 'cos') {
            sum += orig.coeff * Math.sin(xVal);
          } else if (orig.type === 'exp') {
            sum += orig.coeff * Math.exp(xVal);
          }
        });
        return sum;
      }
    }

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    let first = true;
    for (let px = 0; px < width; px++) {
      let xVal = (px - originX) / scaleX;
      let yVal = evalFunction(parsedOriginal, xVal);
      let py = originY - yVal * scaleY;

      if (!isNaN(py) && isFinite(py)) {
        if (first) {
          ctx.moveTo(px, py);
          first = false;
        } else {
          ctx.lineTo(px, py);
        }
      }
    }
    ctx.stroke();

    const accentColor = mode === 'derive' ? '#06b6d4' : '#10b981';
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    first = true;
    for (let px = 0; px < width; px++) {
      let xVal = (px - originX) / scaleX;
      let yVal = evalResult(xVal);
      let py = originY - yVal * scaleY;

      if (!isNaN(py) && isFinite(py)) {
        if (first) {
          ctx.moveTo(px, py);
          first = false;
        } else {
          ctx.lineTo(px, py);
        }
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ==========================================
  // EASTER EGG & SHATTER PHYSICS CONTROLLER
  // ==========================================

  // Mascot Face & Speech Logic
  let currentFaceState = 'normal';

  // Petting states
  let lastCursorX = null;
  let lastDirection = 0;
  let directionChangeCount = 0;
  let lastDirectionChangeTime = 0;
  let isHappy = false;
  let happyTimeout = null;

  // Speech bubble elements and phrases
  const speechBubble = document.getElementById('calc-speech-bubble');
  const hubSpeechBubble = document.getElementById('hub-speech-bubble');
  let lastSpeechTime = 0;
  let currentSpeechType = '';

  const mercyPhrases = [
    "Por favor, não me quebre! 😭🙏",
    "Tenha piedade! Eu calculo tudo certo! 🥺",
    "Misericórdia! Eu amo resolver derivadas! 💔",
    "Não faça isso, eu tenho família! 😭",
    "Piedade, mestre! 🥺🙏"
  ];

  const happyPhrases = [
    "Hmm... Que gostoso! 😊",
    "Hehehe, isso faz cócegas! 💚",
    "Assim eu calculo até mais rápido! ✨",
    "Você é tão gentil! 🥰"
  ];

  const indignantPhrases = [
    "Ainda estou chateado com você... 😤",
    "Precisava ter quebrado minha carcaça física? 😒",
    "Agora sou um fantasma sábio, mas sem corpo! 👻",
    "Não fale comigo, estou calculando sua audácia. 📐",
    "Se você me consertar eu te perdoo! 🥺🔧"
  ];

  function showSpeechBubble(type) {
    if (!speechBubble) return;
    const now = Date.now();
    if (type === currentSpeechType && now - lastSpeechTime < 1500) {
      speechBubble.style.display = 'block';
      speechBubble.style.opacity = '1';
      return;
    }

    let text = '';
    if (type === 'mercy') {
      text = mercyPhrases[Math.floor(Math.random() * mercyPhrases.length)];
    } else if (type === 'happy') {
      text = happyPhrases[Math.floor(Math.random() * happyPhrases.length)];
    }

    speechBubble.innerText = text;
    speechBubble.style.display = 'block';
    speechBubble.style.opacity = '1';
    lastSpeechTime = now;
    currentSpeechType = type;
  }

  function hideSpeechBubble() {
    if (speechBubble) {
      speechBubble.style.opacity = '0';
      setTimeout(() => {
        if (speechBubble.style.opacity === '0') {
          speechBubble.style.display = 'none';
        }
      }, 250);
    }
    currentSpeechType = '';
  }

  let lastHubSpeechTime = 0;
  function showHubSpeechBubble() {
    if (!hubSpeechBubble) return;
    const now = Date.now();
    if (now - lastHubSpeechTime > 3000 || hubSpeechBubble.style.display === 'none') {
      const text = indignantPhrases[Math.floor(Math.random() * indignantPhrases.length)];
      hubSpeechBubble.innerText = text;
      hubSpeechBubble.style.display = 'block';
      hubSpeechBubble.style.opacity = '1';
      lastHubSpeechTime = now;
    }
  }

  function hideHubSpeechBubble() {
    if (hubSpeechBubble) {
      hubSpeechBubble.style.opacity = '0';
      setTimeout(() => {
        if (hubSpeechBubble.style.opacity === '0') {
          hubSpeechBubble.style.display = 'none';
        }
      }, 250);
    }
  }

  function spawnPetParticle() {
    const cardRect = calcCard.getBoundingClientRect();
    const particle = document.createElement('div');
    particle.className = 'pet-particle';
    const emojis = ['❤️', '✨', '💖', '🥰', '⭐'];
    particle.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    
    const randomOffset = (Math.random() - 0.5) * 120;
    particle.style.left = `${cardRect.width / 2 + randomOffset}px`;
    particle.style.top = `10px`;
    particle.style.setProperty('--x-offset', `${(Math.random() - 0.5) * 60}px`);
    
    calcCard.appendChild(particle);
    setTimeout(() => {
      particle.remove();
    }, 1200);
  }

  function triggerHappyPetState() {
    isHappy = true;
    directionChangeCount = 0;
    
    spawnPetParticle();
    showSpeechBubble('happy');

    if (happyTimeout) clearTimeout(happyTimeout);
    happyTimeout = setTimeout(() => {
      isHappy = false;
      hideSpeechBubble();
    }, 2500);
  }

  function updateMascotFace(cursorX, cursorY) {
    if (isHubUnlocked) {
      // Hub ghost ocular tracking
      if (hubGhost && hubGhost.style.display !== 'none') {
        const hubEyes = hubGhost.querySelectorAll('.eye');
        hubEyes.forEach(eye => {
          const pupil = eye.querySelector('.pupil');
          if (!pupil) return;
          const rect = eye.getBoundingClientRect();
          const eyeCenterX = rect.left + rect.width / 2;
          const eyeCenterY = rect.top + rect.height / 2;

          const dx = cursorX - eyeCenterX;
          const dy = cursorY - eyeCenterY;
          const angle = Math.atan2(dy, dx);
          const distance = Math.min(3, Math.sqrt(dx*dx + dy*dy) / 20);

          const pupilX = Math.cos(angle) * distance;
          const pupilY = Math.sin(angle) * distance;

          pupil.style.transform = `translate(${pupilX}px, ${pupilY}px)`;
        });

        // Hub ghost hover speech check
        const ghRect = hubGhost.getBoundingClientRect();
        const dxG = cursorX - (ghRect.left + ghRect.width / 2);
        const dyG = cursorY - (ghRect.top + ghRect.height / 2);
        const gDist = Math.sqrt(dxG*dxG + dyG*dyG);
        if (gDist < 120) {
          showHubSpeechBubble();
        } else {
          hideHubSpeechBubble();
        }
      }
      return;
    }

    // Eye pupil tracking for calculator face
    const pupils = [
      { eye: eyeLeft, pupil: pupilLeft },
      { eye: eyeRight, pupil: pupilRight }
    ];

    pupils.forEach(({ eye, pupil }) => {
      if (!eye || !pupil) return;
      const rect = eye.getBoundingClientRect();
      const eyeCenterX = rect.left + rect.width / 2;
      const eyeCenterY = rect.top + rect.height / 2;

      const dx = cursorX - eyeCenterX;
      const dy = cursorY - eyeCenterY;
      const angle = Math.atan2(dy, dx);

      const maxDist = currentFaceState === 'terrified' ? 2 : 4;
      const distance = Math.min(maxDist, Math.sqrt(dx*dx + dy*dy) / 18);

      const pupilX = Math.cos(angle) * distance;
      const pupilY = Math.sin(angle) * distance;

      pupil.style.transform = `translate(${pupilX}px, ${pupilY}px)`;
    });

    // Distance calculation from hammer to face
    const cardRect = calcCard.getBoundingClientRect();
    const faceCenterX = cardRect.left + cardRect.width / 2;
    const faceCenterY = cardRect.top + 20;

    let hammerX = cursorX;
    let hammerY = cursorY;

    if (!isDraggingHammer) {
      const hRect = secretHammer.getBoundingClientRect();
      hammerX = hRect.left + hRect.width / 2;
      hammerY = hRect.top + hRect.height / 2;
    }

    const dxHammer = hammerX - faceCenterX;
    const dyHammer = hammerY - faceCenterY;
    const hammerDistance = Math.sqrt(dxHammer*dxHammer + dyHammer*dyHammer);

    let nextState = 'normal';

    if (isDraggingHammer) {
      if (hammerDistance < 180) {
        nextState = 'terrified';
        showSpeechBubble('mercy');
      } else if (hammerDistance < 380) {
        nextState = 'worried';
        showSpeechBubble('mercy');
      } else {
        nextState = 'suspicious';
        hideSpeechBubble();
      }
    } else if (isHappy) {
      nextState = 'happy';
    } else {
      hideSpeechBubble();
      const dxCursor = cursorX - faceCenterX;
      const dyCursor = cursorY - faceCenterY;
      const cursorDistance = Math.sqrt(dxCursor*dxCursor + dyCursor*dyCursor);
      if (cursorDistance < 130) {
        nextState = 'suspicious';
      }
    }

    if (nextState !== currentFaceState) {
      currentFaceState = nextState;
      
      calcFace.classList.remove('state-worried', 'state-suspicious', 'state-terrified', 'state-happy');
      calcCard.classList.remove('calc-card-terrified');
      calcCard.classList.remove('state-worried', 'state-suspicious', 'state-terrified', 'state-happy');

      if (currentFaceState === 'worried') {
        calcFace.classList.add('state-worried');
        calcCard.classList.add('state-worried');
      } else if (currentFaceState === 'suspicious') {
        calcFace.classList.add('state-suspicious');
        calcCard.classList.add('state-suspicious');
      } else if (currentFaceState === 'terrified') {
        calcFace.classList.add('state-terrified');
        calcCard.classList.add('state-terrified');
        calcCard.classList.add('calc-card-terrified');
      } else if (currentFaceState === 'happy') {
        calcFace.classList.add('state-happy');
        calcCard.classList.add('state-happy');
      }
    }
  }

  // Mouse tracking listener with petting logic
  window.addEventListener('mousemove', (e) => {
    updateMascotFace(e.clientX, e.clientY);

    // Petting detection
    if (!isHubUnlocked && !isDraggingHammer) {
      const cardRect = calcCard.getBoundingClientRect();
      const pettingZoneHeight = 70;
      if (
        e.clientX >= cardRect.left &&
        e.clientX <= cardRect.right &&
        e.clientY >= cardRect.top - 20 &&
        e.clientY <= cardRect.top + pettingZoneHeight
      ) {
        if (lastCursorX !== null) {
          const dx = e.clientX - lastCursorX;
          if (Math.abs(dx) > 2) {
            const currentDirection = dx > 0 ? 1 : -1;
            if (lastDirection !== 0 && currentDirection !== lastDirection) {
              const now = Date.now();
              if (now - lastDirectionChangeTime < 700) {
                directionChangeCount++;
                if (directionChangeCount >= 3) {
                  triggerHappyPetState();
                }
              } else {
                directionChangeCount = 1;
              }
              lastDirectionChangeTime = now;
            }
            lastDirection = currentDirection;
          }
        }
        lastCursorX = e.clientX;
      } else {
        lastCursorX = null;
        lastDirection = 0;
        directionChangeCount = 0;
      }
    } else {
      lastCursorX = null;
      lastDirection = 0;
      directionChangeCount = 0;
    }
  });

  // Blink Loop
  function randomBlink() {
    if (isHubUnlocked) {
      // Hub ghost blinking!
      if (hubGhost && hubGhost.style.display !== 'none') {
        const hubEyes = hubGhost.querySelectorAll('.eye');
        hubEyes.forEach(eye => {
          eye.classList.add('blink');
          setTimeout(() => eye.classList.remove('blink'), 150);
        });
      }
      setTimeout(randomBlink, 3000 + Math.random() * 4000);
      return;
    }
    if (currentFaceState !== 'terrified') {
      eyeLeft.classList.add('blink');
      eyeRight.classList.add('blink');
      setTimeout(() => {
        eyeLeft.classList.remove('blink');
        eyeRight.classList.remove('blink');
      }, 150);
    }
    setTimeout(randomBlink, 3000 + Math.random() * 4000);
  }
  setTimeout(randomBlink, 3000);

  let isDraggingHammer = false;
  let hammerStartX = 0;
  let hammerStartY = 0;

  secretHammer.addEventListener('pointerdown', (e) => {
    isDraggingHammer = true;
    secretHammer.style.transition = 'none';
    secretHammer.style.transform = 'rotate(-30deg) scale(1.15)';
    
    const rect = secretHammer.getBoundingClientRect();
    hammerStartX = e.clientX - rect.left;
    hammerStartY = e.clientY - rect.top;
    
    secretHammer.setPointerCapture(e.pointerId);
  });

  secretHammer.addEventListener('pointermove', (e) => {
    if (!isDraggingHammer) return;
    const x = e.clientX - hammerStartX;
    const y = e.clientY - hammerStartY;
    
    secretHammer.style.left = `${x}px`;
    secretHammer.style.top = `${y}px`;
    secretHammer.style.right = 'auto';
    secretHammer.style.bottom = 'auto';
    secretHammer.style.transform = 'rotate(-30deg) scale(1.15)';

    updateMascotFace(e.clientX, e.clientY);
  });

  secretHammer.addEventListener('pointerup', (e) => {
    if (!isDraggingHammer) return;
    isDraggingHammer = false;
    secretHammer.releasePointerCapture(e.pointerId);
    
    const calcRect = calcCard.getBoundingClientRect();
    const hammerRect = secretHammer.getBoundingClientRect();
    
    const centerX = hammerRect.left + hammerRect.width / 2;
    const centerY = hammerRect.top + hammerRect.height / 2;
    
    const isOverCalc = (
      centerX >= calcRect.left &&
      centerX <= calcRect.right &&
      centerY >= calcRect.top &&
      centerY <= calcRect.bottom
    );
    
    if (isOverCalc) {
      // Play hammering animation
      secretHammer.classList.add('hammer-slam');
      
      // Wait for strike slam
      setTimeout(() => {
        triggerShatterEffect();
      }, 250);
    } else {
      resetHammerPos();
      updateMascotFace(e.clientX, e.clientY);
    }
  });

  function resetHammerPos() {
    secretHammer.classList.remove('hammer-slam');
    secretHammer.style.transition = 'all var(--transition-slow)';
    secretHammer.style.left = 'auto';
    secretHammer.style.top = 'auto';
    secretHammer.style.right = '24px';
    secretHammer.style.bottom = '24px';
    secretHammer.style.transform = '';
  }

  // Repair/Rebuild click handler
  secretRepair.addEventListener('click', () => {
    isHubUnlocked = false;
    isHappy = false;
    hideSpeechBubble();
    hideHubSpeechBubble();
    
    // Hide everything
    hideAllViews();
    
    // Stop orbit animation if running
    if (orbitAnimationId) cancelAnimationFrame(orbitAnimationId);
    
    // Hide cracks and reset face state
    calcCracks.style.display = 'none';
    currentFaceState = 'normal';
    calcFace.classList.remove('state-worried', 'state-suspicious', 'state-terrified', 'state-happy');
    calcCard.classList.remove('calc-card-terrified', 'state-worried', 'state-suspicious', 'state-terrified', 'state-happy');
    pupilLeft.style.transform = '';
    pupilRight.style.transform = '';

    // Animate calc card reconstruction
    calcCard.style.display = 'flex';
    calcCard.style.opacity = '0';
    calcCard.style.transform = 'scale(0.95)';
    
    setTimeout(() => {
      calcCard.style.transition = 'all var(--transition-slow)';
      calcCard.style.opacity = '1';
      calcCard.style.transform = 'scale(1)';
    }, 50);

    // Hide portal back-navigation actions
    calcHeaderActions.style.display = 'none';

    // Swap buttons
    secretRepair.style.display = 'none';
    secretHammer.style.display = 'flex';
    
    // Reset hammer positioning
    resetHammerPos();
  });

  function triggerShatterEffect() {
    isHubUnlocked = true;
    hideSpeechBubble();
    
    // Freeze face in shock
    calcFace.classList.remove('state-worried', 'state-suspicious', 'state-happy');
    calcFace.classList.add('state-terrified');
    pupilLeft.style.transform = 'scale(0.8)';
    pupilRight.style.transform = 'scale(0.8)';

    // Show cracks instantly
    calcCracks.style.display = 'block';

    // Play Screen Shake
    calcCard.classList.add('shake-element');
    document.body.classList.add('shake-element');

    // Trigger floating ghost animation (soul leaving physical body!)
    const cardRect = calcCard.getBoundingClientRect();
    floatingGhost.style.left = `${cardRect.left + cardRect.width / 2 - 25}px`;
    floatingGhost.style.top = `${cardRect.top + cardRect.height / 2 - 30}px`;
    floatingGhost.style.display = 'flex';
    
    // Restart animation
    floatingGhost.style.animation = 'none';
    floatingGhost.offsetHeight; // trigger reflow
    floatingGhost.style.animation = 'floatGhostAnim 1.5s ease-out forwards';

    // Wait 350ms for crack drawing animation to settle before shattering
    setTimeout(() => {
      // Generate physical shattering shard pieces
      const numShards = 25;
      const shards = [];

      for (let i = 0; i < numShards; i++) {
        const shard = document.createElement('div');
        shard.className = 'shatter-piece';

        const w = Math.random() * 45 + 15;
        const h = Math.random() * 45 + 15;
        const startX = cardRect.left + Math.random() * cardRect.width;
        const startY = cardRect.top + Math.random() * cardRect.height;

        shard.style.width = `${w}px`;
        shard.style.height = `${h}px`;
        shard.style.left = `${startX}px`;
        shard.style.top = `${startY}px`;

        // Random shard poly clip path
        shard.style.clipPath = `polygon(
          ${Math.random() * 20}% ${Math.random() * 20}%, 
          ${80 + Math.random() * 20}% ${Math.random() * 20}%, 
          ${80 + Math.random() * 20}% ${80 + Math.random() * 20}%, 
          ${Math.random() * 20}% ${80 + Math.random() * 20}%
        )`;

        document.body.appendChild(shard);

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 12 + 6;
        
        shards.push({
          el: shard,
          x: startX,
          y: startY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 5, // Upward initial launch force
          rot: 0,
          vrot: Math.random() * 360 - 180,
          opacity: 1
        });
      }

      // Hide secret hammer
      secretHammer.style.display = 'none';

      // Hide floating ghost (it's flown away)
      setTimeout(() => {
        floatingGhost.style.display = 'none';
      }, 1150);

      // Animate Shards
      let gravity = 0.5;
      let frame = 0;
      
      function animateShards() {
        frame++;
        let stillAnimating = false;

        shards.forEach(s => {
          if (s.opacity <= 0) return;
          
          s.vy += gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.rot += s.vrot * 0.03;
          s.opacity -= 0.02;

          s.el.style.left = `${s.x}px`;
          s.el.style.top = `${s.y}px`;
          s.el.style.transform = `rotate(${s.rot}deg)`;
          s.el.style.opacity = s.opacity;

          stillAnimating = true;
        });

        if (stillAnimating && frame < 60) {
          requestAnimationFrame(animateShards);
        } else {
          shards.forEach(s => s.el.remove());
        }
      }

      requestAnimationFrame(animateShards);

      // Swap Calc Card to Multidisciplinary Hub
      setTimeout(() => {
        // Remove shake classes
        calcCard.classList.remove('shake-element');
        document.body.classList.remove('shake-element');

        // Swap main views
        calcCard.style.display = 'none';
        hubSection.style.display = 'flex';
        
        // Reveal Hub actions on card panels
        calcHeaderActions.style.display = 'flex';
        
        // Display repair/wrench button
        secretRepair.style.display = 'flex';
      }, 550);
    }, 350);
  }

  // ==========================================
  // NAVIGATION BETWEEN MODULES & HUB
  // ==========================================

  function hideAllViews() {
    calcCard.style.display = 'none';
    hubSection.style.display = 'none';
    physicsModule.style.display = 'none';
    astroModule.style.display = 'none';
    philosophyModule.style.display = 'none';
  }

  backToHubBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      hideAllViews();
      hubSection.style.display = 'flex';
    });
  });

  hubCardMath.addEventListener('click', () => {
    hideAllViews();
    calcCard.style.display = 'flex';
    updateInputPreview();
  });

  hubCardPhysics.addEventListener('click', () => {
    hideAllViews();
    physicsModule.style.display = 'flex';
    initializePhysicsModule();
  });

  hubCardAstro.addEventListener('click', () => {
    hideAllViews();
    astroModule.style.display = 'flex';
    initializeAstroModule();
  });

  hubCardPhilosophy.addEventListener('click', () => {
    hideAllViews();
    philosophyModule.style.display = 'flex';
    initializePhilosophyModule();
  });

  // ==========================================
  // SUB-MODULE A: PHYSICS SIMULATOR
  // ==========================================

  const phyCanvas = document.getElementById('physics-canvas');
  const phyCtx = phyCanvas.getContext('2d');
  
  const phyVelInput = document.getElementById('phy-velocity');
  const phyAngInput = document.getElementById('phy-angle');
  const phyGravInput = document.getElementById('phy-gravity');
  
  const valPhyVel = document.getElementById('val-phy-velocity');
  const valPhyAng = document.getElementById('val-phy-angle');
  const valPhyGrav = document.getElementById('val-phy-gravity');
  
  const runPhysicsBtn = document.getElementById('run-physics');
  const physicsSteps = document.getElementById('physics-steps');

  // Sync Slider values
  phyVelInput.addEventListener('input', () => valPhyVel.textContent = phyVelInput.value);
  phyAngInput.addEventListener('input', () => valPhyAng.textContent = phyAngInput.value);
  phyGravInput.addEventListener('input', () => valPhyGrav.textContent = parseFloat(phyGravInput.value).toFixed(1));

  function initializePhysicsModule() {
    // Reset Canvas and run simulation
    runPhysicsSimulation();
  }

  runPhysicsBtn.addEventListener('click', runPhysicsSimulation);

  function runPhysicsSimulation() {
    const v0 = parseFloat(phyVelInput.value);
    const thetaDeg = parseFloat(phyAngInput.value);
    const g = parseFloat(phyGravInput.value);
    
    const theta = (thetaDeg * Math.PI) / 180;
    
    // Velocities
    const v0x = v0 * Math.cos(theta);
    const v0y = v0 * Math.sin(theta);
    
    // Physics Calculus
    const tRise = v0y / g;
    const tTotal = 2 * tRise;
    const maxHeight = (v0y * v0y) / (2 * g);
    const maxRange = v0x * tTotal;

    // Draw simulation path
    const dpr = window.devicePixelRatio || 1;
    const rect = phyCanvas.getBoundingClientRect();
    phyCanvas.width = rect.width * dpr;
    phyCanvas.height = rect.height * dpr;
    phyCtx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    phyCtx.clearRect(0, 0, w, h);

    // Grid details
    phyCtx.strokeStyle = 'rgba(255,255,255,0.03)';
    phyCtx.lineWidth = 1;
    const pad = 30;
    
    for (let i = pad; i < w; i += 40) {
      phyCtx.beginPath();
      phyCtx.moveTo(i, 0);
      phyCtx.lineTo(i, h);
      phyCtx.stroke();
    }
    for (let i = pad; i < h; i += 40) {
      phyCtx.beginPath();
      phyCtx.moveTo(0, h - i);
      phyCtx.lineTo(w, h - i);
      phyCtx.stroke();
    }

    // Coordinates mapping
    // Scale path to fit viewport
    const scaleX = (w - pad * 2) / (maxRange || 1);
    const scaleY = (h - pad * 2) / (maxHeight || 1);
    const scale = Math.min(scaleX, scaleY, 8); // Keep aspect ratio cap

    // Draw ground axis
    phyCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    phyCtx.lineWidth = 2;
    phyCtx.beginPath();
    phyCtx.moveTo(pad, h - pad);
    phyCtx.lineTo(w - pad, h - pad);
    phyCtx.stroke();

    // Draw launch point
    phyCtx.fillStyle = 'var(--color-physics)';
    phyCtx.beginPath();
    phyCtx.arc(pad, h - pad, 6, 0, Math.PI*2);
    phyCtx.fill();

    // Draw Parabolic curve
    phyCtx.strokeStyle = 'var(--color-physics)';
    phyCtx.lineWidth = 3;
    phyCtx.beginPath();
    
    let first = true;
    let animPoints = [];
    const steps = 100;
    
    for (let i = 0; i <= steps; i++) {
      let t = (tTotal * i) / steps;
      let x = v0x * t;
      let y = v0y * t - 0.5 * g * t * t;
      
      let px = pad + x * scale;
      let py = h - pad - y * scale;
      
      animPoints.push({ x: px, y: py });
      
      if (first) {
        phyCtx.moveTo(px, py);
        first = false;
      } else {
        phyCtx.lineTo(px, py);
      }
    }
    phyCtx.stroke();

    // Little animation sweep
    let animIdx = 0;
    function drawHammerAnimation() {
      if (animIdx >= animPoints.length) return;
      
      // Redraw canvas state
      phyCtx.clearRect(0, 0, w, h);
      // Re-draw grid & axis
      phyCtx.strokeStyle = 'rgba(255,255,255,0.03)';
      for (let i = pad; i < w; i += 40) {
        phyCtx.beginPath(); phyCtx.moveTo(i, 0); phyCtx.lineTo(i, h); phyCtx.stroke();
      }
      for (let i = pad; i < h; i += 40) {
        phyCtx.beginPath(); phyCtx.moveTo(0, h - i); phyCtx.lineTo(w, h - i); phyCtx.stroke();
      }
      phyCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      phyCtx.beginPath(); phyCtx.moveTo(pad, h - pad); phyCtx.lineTo(w - pad, h - pad); phyCtx.stroke();
      
      // Base trajectory line
      phyCtx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
      phyCtx.lineWidth = 3;
      phyCtx.beginPath();
      phyCtx.moveTo(animPoints[0].x, animPoints[0].y);
      for (let j = 1; j <= animIdx; j++) {
        phyCtx.lineTo(animPoints[j].x, animPoints[j].y);
      }
      phyCtx.stroke();

      // Current hammer particle position
      const p = animPoints[animIdx];
      phyCtx.fillStyle = 'var(--color-physics)';
      phyCtx.beginPath();
      phyCtx.arc(p.x, p.y, 8, 0, Math.PI*2);
      phyCtx.fill();
      
      // Outer glow
      phyCtx.strokeStyle = 'rgba(249, 115, 22, 0.5)';
      phyCtx.lineWidth = 4;
      phyCtx.beginPath();
      phyCtx.arc(p.x, p.y, 12, 0, Math.PI*2);
      phyCtx.stroke();

      animIdx += 2;
      requestAnimationFrame(drawHammerAnimation);
    }
    requestAnimationFrame(drawHammerAnimation);

    // Generate Step explanatory cards
    physicsSteps.innerHTML = '';
    
    const cardsData = [
      {
        title: 'Decomposição Vetorial da Velocidade',
        explanation: `A velocidade inicial $v_0 = ${v0}\\text{ m/s}$ a um ângulo de $\\theta = ${thetaDeg}^\\circ$ é decomposta nos eixos horizontal ($x$) e vertical ($y$):`,
        formula: `\\[ v_{0x} = v_0 \\cos(\\theta) \\quad | \\quad v_{0y} = v_0 \\sin(\\theta) \\]`,
        latex: `v_{0x} = ${v0} \\cdot \\cos(${thetaDeg}^\\circ) = ${v0x.toFixed(2)}\\text{ m/s} \\\\ v_{0y} = ${v0} \\cdot \\sin(${thetaDeg}^\\circ) = ${v0y.toFixed(2)}\\text{ m/s}`
      },
      {
        title: 'Cálculo do Tempo de Subida e Voo Total',
        explanation: `Na subida, a gravidade retardadora $g = ${g}\\text{ m/s}^2$ reduz a velocidade vertical a zero. O tempo total de voo é o dobro do tempo de subida:`,
        formula: `\\[ t_{subida} = \\frac{v_{0y}}{g} \\quad | \\quad t_{total} = 2 \\cdot t_{subida} \\]`,
        latex: `t_{subida} = \\frac{${v0y.toFixed(2)}}{${g}} = ${tRise.toFixed(2)}\\text{ s} \\\\ t_{total} = 2 \\cdot ${tRise.toFixed(2)} = ${tTotal.toFixed(2)}\\text{ s}`
      },
      {
        title: 'Cálculo da Altura Máxima Atingida',
        explanation: 'A altura máxima ocorre no instante em que a velocidade vertical se anula ($t = t_{subida}$):',
        formula: `\\[ H_{max} = \\frac{v_{0y}^2}{2g} \\]`,
        latex: `H_{max} = \\frac{(${v0y.toFixed(2)})^2}{2 \\cdot ${g}} = ${maxHeight.toFixed(2)}\\text{ m}`
      },
      {
        title: 'Cálculo do Alcance Horizontal Máximo',
        explanation: 'Como o movimento horizontal possui velocidade constante (desprezando a resistência do ar), o alcance é o produto da velocidade horizontal pelo tempo total de voo:',
        formula: `\\[ R = v_{0x} \\cdot t_{total} \\]`,
        latex: `R = ${v0x.toFixed(2)} \\cdot ${tTotal.toFixed(2)} = ${maxRange.toFixed(2)}\\text{ m}`
      }
    ];

    cardsData.forEach((step, idx) => {
      const card = createSimpleStepCard(step, idx + 1, 'physics');
      physicsSteps.appendChild(card);
    });

    // Render KaTeX Math in physics
    document.querySelectorAll('#physics-steps .step-result-math, #physics-steps .step-formula').forEach(el => {
      const l = el.getAttribute('data-latex');
      if (l) renderKatexSecurely(l, el);
    });
  }

  function createSimpleStepCard(step, num, ruleTheme) {
    const card = document.createElement('div');
    card.className = 'step-card';
    card.style.borderLeftColor = `var(--color-${ruleTheme})`;
    card.innerHTML = `
      <div class="step-header">
        <span class="step-number" style="background: var(--color-${ruleTheme}-glow); color: var(--color-${ruleTheme});">Passo ${num}</span>
        <span class="step-title">${step.title}</span>
      </div>
      <p class="step-explanation">${step.explanation}</p>
      <div class="step-math-block">
        ${step.formula ? `<div class="step-formula" data-latex="${step.formula}"></div>` : ''}
        <div class="step-result-math" data-latex="\\[ ${step.latex} \\]"></div>
      </div>
    `;
    return card;
  }

  // ==========================================
  // SUB-MODULE B: ASTROPHYSICS SIMULATOR
  // ==========================================

  const astroCanvas = document.getElementById('astro-canvas');
  const astroCtx = astroCanvas.getContext('2d');
  
  const astroSpeedInput = document.getElementById('astro-speed');
  const astroMassInput = document.getElementById('astro-mass');
  
  const valAstroSpeed = document.getElementById('val-astro-speed');
  const valAstroMass = document.getElementById('val-astro-mass');
  
  const runAstroBtn = document.getElementById('run-astro');
  const astroSteps = document.getElementById('astro-steps');

  astroSpeedInput.addEventListener('input', () => valAstroSpeed.textContent = parseFloat(astroSpeedInput.value).toFixed(1));
  astroMassInput.addEventListener('input', () => valAstroMass.textContent = parseFloat(astroMassInput.value).toFixed(1));

  let orbitAnimationId = null;

  function initializeAstroModule() {
    runAstroSimulation();
  }

  runAstroBtn.addEventListener('click', runAstroSimulation);

  function runAstroSimulation() {
    if (orbitAnimationId) cancelAnimationFrame(orbitAnimationId);

    const vOrb = parseFloat(astroSpeedInput.value);
    const starMass = parseFloat(astroMassInput.value);

    const dpr = window.devicePixelRatio || 1;
    const rect = astroCanvas.getBoundingClientRect();
    astroCanvas.width = rect.width * dpr;
    astroCanvas.height = rect.height * dpr;
    astroCtx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const originX = w / 2;
    const originY = h / 2;

    // Simulation Orbital parameters (scaled physics)
    let px = originX + 100;
    let py = originY;
    let vx = 0;
    let vy = -vOrb * 3.0; // scale factor

    let planetHistory = [];
    let time = 0;

    function animateOrbit() {
      // Keplerian physics update (Euler-Cromer integration)
      let dx = px - originX;
      let dy = py - originY;
      let rSq = dx * dx + dy * dy;
      let r = Math.sqrt(rSq);
      
      // Gravitational force constant scaled
      const G = 150;
      let accel = (G * starMass) / (rSq * r || 1);
      
      let ax = -accel * dx;
      let ay = -accel * dy;

      vx += ax * 0.05;
      vy += ay * 0.05;

      px += vx * 0.05;
      py += vy * 0.05;

      // Draw Star & Planet
      astroCtx.clearRect(0, 0, w, h);

      // Grid background
      astroCtx.strokeStyle = 'rgba(255,255,255,0.02)';
      astroCtx.lineWidth = 1;
      for (let i = 0; i < w; i += 40) {
        astroCtx.beginPath(); astroCtx.moveTo(i, 0); astroCtx.lineTo(i, h); astroCtx.stroke();
      }
      for (let i = 0; i < h; i += 40) {
        astroCtx.beginPath(); astroCtx.moveTo(0, i); astroCtx.lineTo(w, i); astroCtx.stroke();
      }

      // Kepler's Second Law: equal areas in equal times representation
      // Store trace sector points
      planetHistory.push({ x: px, y: py });
      if (planetHistory.length > 500) planetHistory.shift();

      // Sweeping Area sectors coloring
      astroCtx.fillStyle = 'rgba(37, 99, 235, 0.04)';
      astroCtx.beginPath();
      astroCtx.moveTo(originX, originY);
      for (let i = 0; i < planetHistory.length; i += 10) {
        astroCtx.lineTo(planetHistory[i].x, planetHistory[i].y);
      }
      astroCtx.closePath();
      astroCtx.fill();

      // Trace line path
      astroCtx.strokeStyle = 'rgba(37, 99, 235, 0.4)';
      astroCtx.lineWidth = 2;
      astroCtx.beginPath();
      planetHistory.forEach((p, idx) => {
        if (idx === 0) astroCtx.moveTo(p.x, p.y);
        else astroCtx.lineTo(p.x, p.y);
      });
      astroCtx.stroke();

      // Star (Focus of Orbit)
      astroCtx.fillStyle = '#f59e0b';
      astroCtx.beginPath();
      astroCtx.arc(originX, originY, 14 + starMass * 3, 0, Math.PI*2);
      astroCtx.fill();
      // Solar Glow
      astroCtx.strokeStyle = 'rgba(245, 158, 11, 0.25)';
      astroCtx.lineWidth = 6;
      astroCtx.beginPath();
      astroCtx.arc(originX, originY, 20 + starMass * 3, 0, Math.PI*2);
      astroCtx.stroke();

      // Planet
      astroCtx.fillStyle = '#60a5fa';
      astroCtx.beginPath();
      astroCtx.arc(px, py, 6, 0, Math.PI*2);
      astroCtx.fill();

      orbitAnimationId = requestAnimationFrame(animateOrbit);
    }
    requestAnimationFrame(animateOrbit);

    // Compute Math Step descriptions for Astronomy
    astroSteps.innerHTML = '';

    // Kepler Ellipse eccentricity calculation estimation
    const GM = 150 * starMass;
    const rStart = 100;
    const specEnergy = (vy * vy) / 2 - GM / rStart;
    const angMomentum = rStart * Math.abs(vy);
    const eccentricity = Math.sqrt(1 + (2 * specEnergy * angMomentum * angMomentum) / (GM * GM || 1));
    const escapeVel = Math.sqrt((2 * GM) / rStart) / 3.0; // Scaled to matches inputs

    let orbitType = 'Elíptica';
    if (eccentricity < 0.1) orbitType = 'Circular';
    else if (eccentricity >= 1) orbitType = 'Parabólica/Hiperbólica';

    const cardsData = [
      {
        title: 'Lei da Gravitação Universal de Newton',
        explanation: 'A força central atrativa que curva a trajetória da órbita do planeta é proporcional à massa solar e cai com o quadrado da distância:',
        formula: '\\[ F_g = G \\frac{M \\cdot m}{r^2} \\]',
        latex: `F_g = G \\frac{${starMass}\\text{ M}_\\odot \\cdot m}{r^2}`
      },
      {
        title: 'Velocidade de Escape do Campo Gravitacional',
        explanation: `Na distância atual, para se desvincular da atração gravitacional da estrela de massa $M = ${starMass}\\text{ M}_\\odot$, a velocidade limite é calculada por:`,
        formula: '\\[ v_{esc} = \\sqrt{\\frac{2GM}{r}} \\]',
        latex: `v_{esc} = \\sqrt{\\frac{2 \\cdot 1.0 \\cdot ${starMass}}{r_{start}}} \\approx ${escapeVel.toFixed(2)}\\text{ km/s} \\quad \\text{(Atual } v = ${vOrb.toFixed(2)}\\text{ km/s)}`
      },
      {
        title: 'Excentricidade e Tipo de Órbita',
        explanation: `De acordo com a energia específica e o momento angular calculados no ponto de aproximação, a excentricidade orbital $e$ indica a forma do caminho orbital:`,
        formula: '\\[ e = \\sqrt{1 + \\frac{2 \\mathcal{E} h^2}{\\mu^2}} \\]',
        latex: `e \\approx ${eccentricity.toFixed(3)} \\implies \\text{Órbita } \\mathbf{${orbitType}}`
      }
    ];

    cardsData.forEach((step, idx) => {
      const card = createSimpleStepCard(step, idx + 1, 'astro');
      astroSteps.appendChild(card);
    });

    document.querySelectorAll('#astro-steps .step-result-math, #astro-steps .step-formula').forEach(el => {
      const l = el.getAttribute('data-latex');
      if (l) renderKatexSecurely(l, el);
    });
  }

  // ==========================================
  // SUB-MODULE C: PHILOSOPHY SOCRATIC DIALOGUE
  // ==========================================

  const chatContainer = document.getElementById('dialogue-chat');
  const chatOptions = document.getElementById('dialogue-options');
  const philoButtons = document.querySelectorAll('.philosopher-btn');
  
  let currentPhilosopher = 'socrates';

  philoButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      philoButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentPhilosopher = btn.getAttribute('data-philo');
      initializePhilosophyDialogue();
    });
  });

  function initializePhilosophyModule() {
    initializePhilosophyDialogue();
  }

  const dialogueTrees = {
    socrates: {
      intro: "Saudações, meu caro amigo. Dizem que buscas a verdade por meio da dialética. Eu nada sei, mas posso questionar. Que essência moral desejas discutir?",
      options: [
        {
          text: "O que define a verdadeira Justiça?",
          flow: [
            {
              speaker: 'user',
              text: "Acho que justiça é agir corretamente, dando a cada um exatamente o que merece."
            },
            {
              speaker: 'assistant',
              step: 'Passo 1: Ironia Socrática',
              title: 'Exposição da Incompatibilidade',
              text: "Belo princípio! Mas me pergunto: se um amigo nos confiasse armas em estado lúcido e nos pedisse de volta em um surto de loucura, dar-lhe as armas seria justo (já que são dele) ou prejudicial? A justiça estaria em devolver ou em proteger a vida?"
            },
            {
              text: "Entendo. Então a justiça exige proteger o bem supremo e não apenas devolver bens materialmente.",
              options: [
                {
                  speaker: 'user',
                  text: "De fato, a justiça deve prezar pela harmonia do bem e da alma."
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 2: Refutação Lógica',
                  title: 'Quebra de Contradição',
                  text: "Perfeito! Prosseguimos. Mas para saber o que é harmonia do bem, devemos conceber o próprio Bem. Se agirmos com justiça sem conhecer o Bem verdadeiro, nossa justiça é fruto da razão ou apenas de crenças comuns?"
                },
                {
                  speaker: 'user',
                  text: "Deve ser baseada na pura sabedoria e na razão profunda."
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 3: Maiêutica (Parto de Ideia)',
                  title: 'A Síntese da Alma',
                  text: "Eis o nascimento do saber! A justiça não está nos atos isolados, mas na ordem da alma guiada pela sabedoria racional. Você mesmo encontrou o raciocínio. Desejas debater mais?"
                }
              ]
            }
          ]
        },
        {
          text: "O que constitui a Verdade?",
          flow: [
            {
              speaker: 'user',
              text: "A verdade é o conhecimento obtido pela observação direta da natureza."
            },
            {
              speaker: 'assistant',
              step: 'Passo 1: Ironia',
              title: 'O Mito da Caverna',
              text: "Uma definição empírica intrigante! Mas pense: os olhos físicos não nos enganam frequentemente, por exemplo, ao vermos um remo parecer quebrado sob a água? O que observamos é a essência real do objeto ou apenas sua sombra projetada?"
            },
            {
              text: "As sombras. Então a verdade reside nos princípios eternos e ideias imutáveis por trás das aparências.",
              options: [
                {
                  speaker: 'user',
                  text: "Verdade. O mundo sensível engana, as Ideias eternas não."
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 2: Refutação',
                  title: 'A Divisão Racional',
                  text: "Se as ideias são eternas, como a mente humana pode acessá-las? Nós as recordamos do reino inteligível (reminiscência) ou as formamos pelas experiências terrenas?"
                },
                {
                  speaker: 'user',
                  text: "Nós as relembramos ao forçar a reflexão e exercitar a dialética."
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 3: Maiêutica',
                  title: 'Parto de Conceito',
                  text: "Correto. O conhecimento é, portanto, reminiscência dialética do inteligível. A mente dá à luz à verdade racional ao libertar-se das aparências físicas do mundo."
                }
              ]
            }
          ]
        }
      ]
    },
    kant: {
      intro: "Bem-vindo. A razão pura exige que investiguemos os fundamentos do dever moral e as leis inteligíveis que regem a autonomia humana. O que desejas debater?",
      options: [
        {
          text: "É correto mentir em uma situação extrema para proteger alguém?",
          flow: [
            {
              speaker: 'user',
              text: "Sim, mentir para salvar uma vida humana é um dever humanitário superior."
            },
            {
              speaker: 'assistant',
              step: 'Passo 1: Imperativo Categórico',
              title: 'Regra da Universalidade',
              text: "Entendo a inclinação empática. Mas analise: podes desejar que a mentira se torne uma lei universal da natureza? Se todos mentissem para fins benéficos, a própria promessa e a linguagem perderiam a credibilidade, autodestruindo a própria instituição da mentira."
            },
            {
              text: "Então mentir sempre corrompe a própria moralidade estrutural.",
              options: [
                {
                  speaker: 'user',
                  text: "De fato, a consistência lógica da lei moral seria destruída."
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 2: O Homem como Fim',
                  title: 'Isolamento do Dever Puro',
                  text: "Exato. A pessoa de quem você mente é tratada como um meio para um fim ilusório, não como um fim racional em si mesma. O dever ético deve ser incondicional, livre das consequências mundanas."
                },
                {
                  speaker: 'user',
                  text: "Mesmo que as consequências no mundo real sejam trágicas?"
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 3: Autonomia Prática',
                  title: 'Síntese da Dignidade',
                  text: "Sim. A dignidade humana reside em agir pela pura vontade de cumprir o dever determinado pela razão universal, independentemente da dor ou do prazer. Só assim o ser humano é verdadeiramente livre da causalidade física."
                }
              ]
            }
          ]
        }
      ]
    },
    nietzsche: {
      intro: "Então você ousa questionar? A moralidade comum é apenas um disfarce do medo e da fraqueza. Qual dogma cristão ou racional você deseja desconstruir comigo?",
      options: [
        {
          text: "Qual é a real origem do Bem e do Mal?",
          flow: [
            {
              speaker: 'user',
              text: "O bem é o amor ao próximo, a compaixão e a negação do egoísmo."
            },
            {
              speaker: 'assistant',
              step: 'Passo 1: Genealogia da Moral',
              title: 'Origem Histórica dos Valores',
              text: "Um discurso clássico dos cordeiros! A moral do altruísmo e do autossacrifício foi forjada pelo ressentimento dos fracos para subjugar os fortes e saudáveis. Você chama de 'Bem' aquilo que é apenas a sua própria fraqueza moralizada."
            },
            {
              text: "Se a bondade altruísta é fruto do medo, como avaliar nossos atos?",
              options: [
                {
                  speaker: 'user',
                  text: "Devemos agir de acordo com a força, a vitalidade e a afirmação de nós mesmos."
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 2: Vontade de Poder',
                  title: 'Fator Vital do Crescimento',
                  text: "Sim! A vida é essência de apropriação, agressão e superação. Todo ser vivo expande suas forças (Vontade de Poder). A negação do poder próprio em prol dos outros é apenas veneno e declínio existencial."
                },
                {
                  speaker: 'user',
                  text: "Então devemos abolir todas as regras comuns e leis sociais?"
                },
                {
                  speaker: 'assistant',
                  step: 'Passo 3: O Além-do-Homem (Übermensch)',
                  title: 'Síntese da Transvaloração',
                  text: "Não se trata de quebrar regras como delinquência comum, mas de criar novos valores individuais! O Übermensch esculpe a própria existência como obra de arte além das amarras morais das massas."
                }
              ]
            }
          ]
        }
      ]
    }
  };

  function initializePhilosophyDialogue() {
    chatContainer.innerHTML = '';
    chatOptions.innerHTML = '';
    
    const tree = dialogueTrees[currentPhilosopher];
    
    // Add Intro bubble
    appendChatBubble('assistant', tree.intro);
    
    // Render initial selector options
    tree.options.forEach(opt => {
      const chip = document.createElement('button');
      chip.className = 'dialogue-chip';
      chip.textContent = opt.text;
      chip.addEventListener('click', () => startDialogueFlow(opt.flow));
      chatOptions.appendChild(chip);
    });
  }

  function appendChatBubble(speaker, text, step = null, title = null) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${speaker}`;
    
    let content = text;
    if (step && title) {
      content = `<strong style="color:var(--color-philosophy); display:block; margin-bottom:4px;">${step}: ${title}</strong>${text}`;
    }
    
    bubble.innerHTML = content;
    chatContainer.appendChild(bubble);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function startDialogueFlow(flow) {
    chatOptions.innerHTML = '';
    
    let currentIdx = 0;
    
    function next() {
      if (currentIdx >= flow.length) {
        // Return to selection options
        setTimeout(initializePhilosophyDialogue, 4000);
        return;
      }

      const node = flow[currentIdx];
      
      if (node.options) {
        // If node has interactive options, render chips to let user choose
        node.options.forEach(opt => {
          const chip = document.createElement('button');
          chip.className = 'dialogue-chip';
          chip.textContent = opt.speaker === 'user' ? opt.text : 'Avançar';
          
          chip.addEventListener('click', () => {
            chatOptions.innerHTML = '';
            // Render user bubble
            appendChatBubble('user', opt.text);
            
            // Render philosopher reply
            setTimeout(() => {
              appendChatBubble('assistant', opt.text ? opt.text : '', opt.step, opt.title);
              // Wait and next
              currentIdx += 2;
              next();
            }, 1000);
          });
          
          chatOptions.appendChild(chip);
        });
      } else {
        // Linear message flow
        appendChatBubble(node.speaker, node.text, node.step, node.title);
        currentIdx++;
        setTimeout(next, 1500);
      }
    }

    next();
  }

  // Pre-initialize view of input
  updateInputPreview();
});
