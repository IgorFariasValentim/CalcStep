/**
 * CalcStep Solver Engine
 * Proporciona parsing e resolução passo a passo para derivadas e integrais básicas.
 */

class CalcStepSolver {
  /**
   * Limpa e formata a string de entrada para facilitar o parsing.
   * @param {string} expr - Expressão matemática (ex: "3x^2 - 5x + sin(x)")
   * @returns {string} Expressão normalizada
   */
  static normalize(expr) {
    return expr
      .replace(/\s+/g, '') // Remove todos os espaços
      .replace(/(\d)(x)/gi, '$1*$2') // Adiciona * implícito (ex: 2x -> 2*x)
      .replace(/\*+/g, '*') // Evita múltiplos asteriscos
      .replace(/1\/x/gi, 'x^-1') // Traduz 1/x para x^-1 para parsing da potência
      .replace(/e\^x/gi, 'exp(x)'); // Padroniza e^x como exp(x)
  }

  /**
   * Divide a expressão em termos somados ou subtraídos.
   * Respeita os parênteses (ex: "sin(x) - cos(2x)" -> ["sin(x)", "-cos(2x)"])
   * @param {string} expr 
   * @returns {Array<string>} Termos individuais com seus sinais
   */
  static splitTerms(expr) {
    const terms = [];
    let currentTerm = "";
    let parenDepth = 0;

    // Normaliza antes de dividir
    const normalized = this.normalize(expr);

    for (let i = 0; i < normalized.length; i++) {
      const char = normalized[i];

      if (char === '(') parenDepth++;
      if (char === ')') parenDepth--;

      // Se encontrar um '+' ou '-' fora de parênteses, temos uma quebra de termo
      if ((char === '+' || char === '-') && parenDepth === 0 && currentTerm.length > 0) {
        terms.push(currentTerm);
        currentTerm = char; // Começa o próximo termo com o sinal correspondente
      } else {
        // Se for o primeiro caractere e for '+', podemos omitir para simplificar
        if (i === 0 && char === '+') {
          continue;
        }
        currentTerm += char;
      }
    }
    
    if (currentTerm.length > 0) {
      terms.push(currentTerm);
    }

    return terms;
  }

  /**
   * Analisa um termo individual para identificar seus componentes.
   * Suporta polinômios (cx^n), constantes (c), e funções simples (c*sin(x), c*cos(x), c*exp(x))
   * @param {string} termStr 
   * @returns {Object} Representação estruturada do termo
   */
  static parseTerm(termStr) {
    let sign = 1;
    let cleanStr = termStr;

    if (cleanStr.startsWith('-')) {
      sign = -1;
      cleanStr = cleanStr.substring(1);
    } else if (cleanStr.startsWith('+')) {
      cleanStr = cleanStr.substring(1);
    }

    // Identificar coeficiente inicial se houver multiplicador (ex: "3*x^2" ou "3*sin(x)")
    let coeff = 1;
    let parts = cleanStr.split('*');
    
    if (parts.length > 1 && !isNaN(parts[0])) {
      coeff = parseFloat(parts[0]);
      cleanStr = parts.slice(1).join('*');
    } else if (!isNaN(cleanStr)) {
      // É apenas um número constante
      return {
        type: 'constant',
        coeff: sign * parseFloat(cleanStr),
        raw: termStr
      };
    }

    // Verifica se sobrou apenas "x" ou "x^power"
    if (cleanStr === 'x') {
      return {
        type: 'power',
        coeff: sign * coeff,
        power: 1,
        raw: termStr
      };
    }

    const powerMatch = cleanStr.match(/^x\^(-?\d+(\.\d+)?)$/);
    if (powerMatch) {
      return {
        type: 'power',
        coeff: sign * coeff,
        power: parseFloat(powerMatch[1]),
        raw: termStr
      };
    }

    // Funções trigonométricas e exponenciais básicas
    if (cleanStr === 'sin(x)') {
      return {
        type: 'sin',
        coeff: sign * coeff,
        raw: termStr
      };
    }

    if (cleanStr === 'cos(x)') {
      return {
        type: 'cos',
        coeff: sign * coeff,
        raw: termStr
      };
    }

    if (cleanStr === 'exp(x)') {
      return {
        type: 'exp',
        coeff: sign * coeff,
        raw: termStr
      };
    }

    // Fallback para termos desconhecidos
    return {
      type: 'unknown',
      coeff: sign * coeff,
      content: cleanStr,
      raw: termStr
    };
  }

  /**
   * Formata matematicamente um termo em LaTeX.
   */
  static formatLatex(coeff, variablePart) {
    if (coeff === 0) return '';
    let signStr = coeff < 0 ? '-' : '';
    let absCoeff = Math.abs(coeff);
    
    let coeffStr = '';
    if (absCoeff !== 1 || variablePart === '') {
      coeffStr = absCoeff.toString();
    }
    
    return `${signStr}${coeffStr}${variablePart}`;
  }

  /**
   * Resolve a derivada passo a passo.
   * @param {string} expr 
   * @returns {Object} Passos de resolução e resultado final
   */
  static solveDerivative(expr) {
    const rawTerms = this.splitTerms(expr);
    const parsedTerms = rawTerms.map(t => this.parseTerm(t));
    const steps = [];

    // Passo 1: Separar termos pela regra da soma
    let step1Latex = '\\frac{d}{dx} \\left(';
    step1Latex += parsedTerms.map(t => this.termToLatex(t)).join(' + ').replace(/\+ \-/g, '- ');
    step1Latex += '\\right)';
    
    let step1Expl = 'Pela <strong>Regra da Soma/Diferença</strong>, a derivada de uma soma é a soma das derivadas dos termos individuais:';
    let step1Formula = '\\[ \\frac{d}{dx}(f(x) + g(x)) = \\frac{d}{dx}f(x) + \\frac{d}{dx}g(x) \\]';
    let step1Result = '\\frac{d}{dx}\\left(' + parsedTerms.map(t => this.termToLatex(t)).join('\\right) + \\frac{d}{dx}\\left(').replace(/\+ \\frac\{d\}\{dx\}\\left\(\-/g, '- \\frac{d}{dx}\\left(') + '\\right)';

    steps.push({
      title: 'Regra da Soma e Diferença',
      explanation: step1Expl,
      formula: step1Formula,
      latex: step1Result,
      rule: 'sum-rule'
    });

    // Passo 2: Extrair constantes
    const constantSteps = [];
    const derivedTerms = [];

    parsedTerms.forEach((term, index) => {
      let termLatex = this.termToLatex(term);
      let absCoeff = Math.abs(term.coeff);
      let signPrefix = term.coeff < 0 ? '-' : '+';
      
      if (term.type === 'constant') {
        constantSteps.push(`Para o termo constante $${termLatex}$, sua derivada é diretamente $0$.`);
        derivedTerms.push({ coeff: 0, latex: '0' });
      } else if (absCoeff !== 1) {
        // Extrai a constante
        let innerTerm = { ...term, coeff: term.coeff < 0 ? -1 : 1 };
        let innerLatex = this.termToLatex(innerTerm);
        constantSteps.push(`Para o termo $${termLatex}$, aplicamos a <strong>Regra da Constante Multiplicativa</strong>, colocando o coeficiente fora: $${term.coeff < 0 ? '-' : ''}${absCoeff} \\cdot \\frac{d}{dx}(${innerLatex.replace(/^-/, '')})$.`);
        
        let localDeriv = this.deriveSingle(innerTerm);
        derivedTerms.push({ coeff: term.coeff, ...localDeriv });
      } else {
        let localDeriv = this.deriveSingle(term);
        constantSteps.push(`Para o termo $${termLatex}$, derivamos diretamente.`);
        derivedTerms.push({ coeff: term.coeff, ...localDeriv });
      }
    });

    steps.push({
      title: 'Isolando os Coeficientes Constantes',
      explanation: 'Isolamos os coeficientes constantes multiplicativos de cada derivada individual para simplificar o cálculo das funções elementares:',
      formula: '\\[ \\frac{d}{dx}(c \\cdot f(x)) = c \\cdot \\frac{d}{dx}f(x) \\\]',
      latex: constantSteps.join('<br>'),
      rule: 'constant-rule'
    });

    // Passo 3: Derivar termos
    const derivationDetails = [];
    derivedTerms.forEach((dt, idx) => {
      const originalTerm = parsedTerms[idx];
      const origLatex = this.termToLatex(originalTerm);
      
      if (originalTerm.type === 'power') {
        const n = originalTerm.power;
        if (n === 1) {
          derivationDetails.push(`$\\frac{d}{dx}(${origLatex}) = ${originalTerm.coeff}$ (pois a derivada de $x$ é $1$).`);
        } else {
          derivationDetails.push(`$\\frac{d}{dx}(${origLatex}) = ${originalTerm.coeff} \\cdot (${n}x^{${n}-1}) = ${originalTerm.coeff * n}x^{${n-1 === 1 ? '' : n-1}}$ (Regra da Potência).`);
        }
      } else if (originalTerm.type === 'sin') {
        derivationDetails.push(`$\\frac{d}{dx}(${origLatex}) = ${this.formatLatex(originalTerm.coeff, '\\cos(x)')}$ (pois a derivada de $\\sin(x)$ é $\\cos(x)$).`);
      } else if (originalTerm.type === 'cos') {
        derivationDetails.push(`$\\frac{d}{dx}(${origLatex}) = ${this.formatLatex(-originalTerm.coeff, '\\sin(x)')}$ (pois a derivada de $\\cos(x)$ é $-\\sin(x)$).`);
      } else if (originalTerm.type === 'exp') {
        derivationDetails.push(`$\\frac{d}{dx}(${origLatex}) = ${origLatex}$ (pois a derivada de $e^x$ é ela mesma).`);
      } else if (originalTerm.type === 'constant') {
        derivationDetails.push(`$\\frac{d}{dx}(${origLatex}) = 0$ (derivada de constante é zero).`);
      } else {
        derivationDetails.push(`Termo $${origLatex}$ não pôde ser simplificado simbolicamente.`);
      }
    });

    // Calcula o resultado final
    let finalParts = [];
    derivedTerms.forEach((dt, idx) => {
      const orig = parsedTerms[idx];
      if (orig.type === 'power') {
        const n = orig.power;
        const newCoeff = orig.coeff * n;
        const newPower = n - 1;
        
        if (newPower === 0) {
          finalParts.push({ coeff: newCoeff, var: '' });
        } else if (newPower === 1) {
          finalParts.push({ coeff: newCoeff, var: 'x' });
        } else {
          finalParts.push({ coeff: newCoeff, var: `x^{${newPower}}` });
        }
      } else if (orig.type === 'sin') {
        finalParts.push({ coeff: orig.coeff, var: '\\cos(x)' });
      } else if (orig.type === 'cos') {
        finalParts.push({ coeff: -orig.coeff, var: '\\sin(x)' });
      } else if (orig.type === 'exp') {
        finalParts.push({ coeff: orig.coeff, var: 'e^x' });
      }
    });

    // Formata o resultado final em LaTeX
    let finalResultLatex = '';
    finalParts.forEach((part, index) => {
      if (part.coeff === 0) return;
      let termStr = this.formatLatex(part.coeff, part.var);
      if (index > 0 && part.coeff > 0 && finalResultLatex !== '') {
        finalResultLatex += ' + ' + termStr;
      } else if (index > 0 && part.coeff < 0 && finalResultLatex !== '') {
        // O sinal de menos já vem formatado pelo formatLatex
        finalResultLatex += ' ' + termStr;
      } else {
        finalResultLatex += termStr;
      }
    });

    if (finalResultLatex === '') finalResultLatex = '0';

    steps.push({
      title: 'Aplicando as Regras de Derivação',
      explanation: 'Calculamos as derivadas de cada elemento utilizando as fórmulas clássicas:',
      formula: '\\[ \\text{Regra da Potência: } \\frac{d}{dx} x^n = n x^{n-1} \\]',
      latex: derivationDetails.join('<br>'),
      rule: 'power-rule'
    });

    steps.push({
      title: 'Resultado Final da Derivada',
      explanation: 'Somando todos os termos derivados e simplificando os coeficientes, obtemos a derivada da expressão original:',
      formula: '',
      latex: `\\frac{d}{dx}\\left(${this.exprToLatex(expr)}\\right) = ${finalResultLatex}`,
      rule: 'final-result'
    });

    return {
      steps: steps,
      result: finalResultLatex
    };
  }

  /**
   * Resolve a integral passo a passo.
   * @param {string} expr 
   * @returns {Object} Passos de resolução e resultado final
   */
  static solveIntegral(expr) {
    const rawTerms = this.splitTerms(expr);
    const parsedTerms = rawTerms.map(t => this.parseTerm(t));
    const steps = [];

    // Passo 1: Separar termos pela regra da soma
    let step1Latex = '\\int \\left(';
    step1Latex += parsedTerms.map(t => this.termToLatex(t)).join(' + ').replace(/\+ \-/g, '- ');
    step1Latex += '\\right) dx';
    
    let step1Expl = 'Pela <strong>Regra da Soma/Diferença para Integrais</strong>, a integral de uma soma de funções é igual à soma das integrais de cada termo individualmente:';
    let step1Formula = '\\[ \\int (f(x) + g(x)) \\, dx = \\int f(x) \\, dx + \\int g(x) \\, dx \\]';
    let step1Result = '\\int ' + parsedTerms.map(t => this.termToLatex(t)).join('\\, dx + \\int ').replace(/\+ \\int \-/g, '- \\int ') + '\\, dx';

    steps.push({
      title: 'Regra da Soma e Diferença',
      explanation: step1Expl,
      formula: step1Formula,
      latex: step1Result,
      rule: 'sum-rule'
    });

    // Passo 2: Extrair constantes
    const constantSteps = [];
    parsedTerms.forEach((term) => {
      let termLatex = this.termToLatex(term);
      let absCoeff = Math.abs(term.coeff);
      
      if (term.type === 'constant') {
        constantSteps.push(`Para o termo constante $${termLatex}$, integramos diretamente: $\\int ${termLatex} \\, dx$.`);
      } else if (absCoeff !== 1) {
        let innerTerm = { ...term, coeff: term.coeff < 0 ? -1 : 1 };
        let innerLatex = this.termToLatex(innerTerm).replace(/^-/, '');
        constantSteps.push(`Para o termo $${termLatex}$, colocamos o coeficiente multiplicador fora da integral: $${term.coeff < 0 ? '-' : ''}${absCoeff} \\int ${innerLatex} \\, dx$.`);
      } else {
        constantSteps.push(`Para o termo $${termLatex}$, a constante multiplicativa é $1$, então integramos diretamente.`);
      }
    });

    steps.push({
      title: 'Extração dos Coeficientes Constantes',
      explanation: 'Constantes multiplicativas podem ser retiradas do integrando para simplificar as integrais de funções padrão:',
      formula: '\\[ \\int c \\cdot f(x) \\, dx = c \\int f(x) \\, dx \\]',
      latex: constantSteps.join('<br>'),
      rule: 'constant-rule'
    });

    // Passo 3: Resolver cada integral individualmente
    const integralDetails = [];
    const finalParts = [];

    parsedTerms.forEach((term) => {
      const origLatex = this.termToLatex(term);
      
      if (term.type === 'constant') {
        let resultLatex = this.formatLatex(term.coeff, 'x');
        integralDetails.push(`$\\int ${origLatex} \\, dx = ${resultLatex}$ (a integral de uma constante $c$ é $c \\cdot x$).`);
        finalParts.push({ coeff: term.coeff, var: 'x' });
      } else if (term.type === 'power') {
        const n = term.power;
        if (n === -1) {
          integralDetails.push(`$\\int ${origLatex} \\, dx = ${this.formatLatex(term.coeff, '\\ln|x|')}$ (regra especial para $x^{-1}$).`);
          finalParts.push({ coeff: term.coeff, var: '\\ln|x|' });
        } else {
          let newPower = n + 1;
          let newCoeff = term.coeff / newPower;
          
          let stepFraction = `\\frac{x^{${n}+1}}{${n}+1}`;
          let computedFraction = `\\frac{x^{${newPower}}}{${newPower}}`;
          
          // Se o coeficiente cancela ou simplifica a fração
          let formattedStep = `${this.formatLatex(term.coeff, '')} \\cdot ${stepFraction}`;
          let formattedFinal = '';
          
          if (term.coeff % newPower === 0) {
            formattedFinal = this.formatLatex(newCoeff, `x^{${newPower}}`);
          } else {
            // Representa em forma de fração
            let signStr = term.coeff < 0 ? '-' : '';
            formattedFinal = `${signStr}\\frac{${Math.abs(term.coeff)}x^{${newPower}}}{${newPower}}`;
          }
          
          integralDetails.push(`$\\int ${origLatex} \\, dx = ${formattedStep} = ${formattedFinal}$ (Regra da Potência).`);
          
          // Armazena a parte calculada
          finalParts.push({
            isFraction: term.coeff % newPower !== 0,
            coeff: term.coeff,
            power: newPower,
            var: `x^{${newPower}}`
          });
        }
      } else if (term.type === 'sin') {
        let resultLatex = this.formatLatex(-term.coeff, '\\cos(x)');
        integralDetails.push(`$\\int ${origLatex} \\, dx = ${resultLatex}$ (pois a integral de $\\sin(x)$ é $-\\cos(x)$).`);
        finalParts.push({ coeff: -term.coeff, var: '\\cos(x)' });
      } else if (term.type === 'cos') {
        let resultLatex = this.formatLatex(term.coeff, '\\sin(x)');
        integralDetails.push(`$\\int ${origLatex} \\, dx = ${resultLatex}$ (pois a integral de $\\cos(x)$ é $\\sin(x)$).`);
        finalParts.push({ coeff: term.coeff, var: '\\sin(x)' });
      } else if (term.type === 'exp') {
        integralDetails.push(`$\\int ${origLatex} \\, dx = ${origLatex}$ (a integral de $e^x$ é ela mesma).`);
        finalParts.push({ coeff: term.coeff, var: 'e^x' });
      } else {
        integralDetails.push(`Não foi possível integrar o termo $${origLatex}$ simbolicamente.`);
      }
    });

    // Formatar resultado final
    let finalResultLatex = '';
    finalParts.forEach((part, index) => {
      let termStr = '';
      if (part.isFraction) {
        let signStr = part.coeff < 0 ? '-' : (finalResultLatex === '' ? '' : '+');
        termStr = `${signStr} \\frac{${Math.abs(part.coeff)}${part.var}}{${part.power}}`;
      } else {
        termStr = this.formatLatex(part.coeff, part.var);
        if (index > 0 && part.coeff > 0 && finalResultLatex !== '') {
          termStr = '+' + termStr;
        }
      }

      if (index > 0 && termStr.startsWith('-')) {
        finalResultLatex += ' ' + termStr;
      } else if (index > 0 && !termStr.startsWith('+') && !termStr.startsWith('-') && finalResultLatex !== '') {
        finalResultLatex += ' + ' + termStr;
      } else {
        finalResultLatex += termStr;
      }
    });

    finalResultLatex += ' + C';

    steps.push({
      title: 'Aplicando as Regras de Integração',
      explanation: 'Resolvemos a integral indefinida de cada termo usando as fórmulas de integração fundamentais:',
      formula: '\\[ \\text{Regra da Potência: } \\int x^n \\, dx = \\frac{x^{n+1}}{n+1} \\quad (n \\neq -1) \\]',
      latex: integralDetails.join('<br>'),
      rule: 'power-rule'
    });

    steps.push({
      title: 'Resultado Final com a Constante de Integração',
      explanation: 'Reunimos os termos integrados e adicionamos a constante arbitrária de integração $C$ (pois é uma integral indefinida):',
      formula: '',
      latex: `\\int \\left(${this.exprToLatex(expr)}\\right) \\, dx = ${finalResultLatex}`,
      rule: 'final-result'
    });

    return {
      steps: steps,
      result: finalResultLatex
    };
  }

  /**
   * Helper para derivar um termo básico simplificado (coeff = 1 ou -1)
   */
  static deriveSingle(term) {
    if (term.type === 'power') {
      return { coeff: term.power, latex: `x^{${term.power - 1}}` };
    }
    if (term.type === 'sin') {
      return { coeff: 1, latex: '\\cos(x)' };
    }
    if (term.type === 'cos') {
      return { coeff: -1, latex: '\\sin(x)' };
    }
    if (term.type === 'exp') {
      return { coeff: 1, latex: 'e^x' };
    }
    return { coeff: 0, latex: '0' };
  }

  /**
   * Converte um objeto de termo estruturado em sua representação LaTeX
   */
  static termToLatex(term) {
    if (term.type === 'constant') {
      return term.coeff.toString();
    }
    
    let varPart = '';
    if (term.type === 'power') {
      if (term.power === 1) varPart = 'x';
      else varPart = `x^{${term.power}}`;
    } else if (term.type === 'sin') {
      varPart = '\\sin(x)';
    } else if (term.type === 'cos') {
      varPart = '\\cos(x)';
    } else if (term.type === 'exp') {
      varPart = 'e^x';
    } else {
      varPart = term.content || 'x';
    }

    return this.formatLatex(term.coeff, varPart);
  }

  /**
   * Converte uma expressão string arbitrária para LaTeX
   */
  static exprToLatex(expr) {
    const rawTerms = this.splitTerms(expr);
    const parsed = rawTerms.map(t => this.parseTerm(t));
    let latex = '';
    parsed.forEach((t, i) => {
      let termLatex = this.termToLatex(t);
      if (i > 0 && t.coeff > 0) {
        latex += ' + ' + termLatex;
      } else if (i > 0 && t.coeff < 0) {
        latex += ' ' + termLatex;
      } else {
        latex += termLatex;
      }
    });
    return latex;
  }
}

// Exporta o solver para uso no navegador
if (typeof window !== 'undefined') {
  window.CalcStepSolver = CalcStepSolver;
}
