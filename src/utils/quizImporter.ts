import type { Question, QuizDeck } from '../types/quiz';

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripHtmlTags(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanPreserveNewlines(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]+>/g, ' '))
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

export async function readSmartQuizFileText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Detect ZIP/DOCX binary archive (PK\x03\x04) so users get an actionable message instead of generic parse error
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    throw new Error(
      'Бұл .docx / ZIP файлы. Word ішінен «Файл → Басқаша сақтау» арқылы .html немесе .txt етіп сақтап жүктеңіз.'
    );
  }

  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  }

  const utf8Text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);

  // Detect explicit windows-1251 charset in HTML meta or heavy U+FFFD replacement chars
  const charsetMatch = utf8Text.slice(0, 2048).match(/charset=["']?\s*([a-zA-Z0-9_-]+)/i);
  const declared = charsetMatch?.[1]?.toLowerCase() ?? '';
  if (declared === 'windows-1251' || declared === 'cp1251' || utf8Text.includes('\uFFFD')) {
    try {
      const cp1251 = new TextDecoder('windows-1251').decode(bytes);
      if (!cp1251.includes('\uFFFD')) {
        return cp1251;
      }
    } catch {
      // Fallback to UTF-8 text
    }
  }

  return utf8Text;
}

function moveCorrectFirst(answers: string[], correctIdx: number): string[] {
  if (correctIdx <= 0 || correctIdx >= answers.length) return answers.slice();
  const copy = answers.slice();
  const [correct] = copy.splice(correctIdx, 1);
  copy.unshift(correct);
  return copy;
}

function normalizeQuestionItem(raw: unknown, fallbackBlock: number): Question | null {
  // Support compact array-of-arrays format: ["Question?", "CorrectAnswer", "Wrong1", ...]
  if (Array.isArray(raw)) {
    const cells = raw
      .filter((c): c is string => typeof c === 'string')
      .map((c) => stripHtmlTags(c))
      .filter(Boolean);
    if (cells.length >= 2) {
      return {
        block: fallbackBlock,
        prompt: cells[0],
        answers: cells.slice(1),
      };
    }
    return null;
  }

  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const promptRaw =
    obj.prompt ??
    obj.question ??
    obj.q ??
    obj.text ??
    obj.title ??
    obj.name ??
    obj['сұрақ'] ??
    obj['сурак'];
  const prompt = typeof promptRaw === 'string' ? stripHtmlTags(promptRaw) : '';

  let rawOptions: unknown =
    obj.answers ??
    obj.options ??
    obj.variants ??
    obj.choices ??
    obj['варианттар'] ??
    obj['жауаптар'];

  // Support single-answer open-ended / flashcard Q&A objects like { id, block, q, a, is_sql }
  if (!rawOptions && typeof obj.a === 'string' && obj.a.trim()) {
    const cleanedAns = cleanPreserveNewlines(obj.a);
    if (prompt && cleanedAns) {
      const rawBlock = Number(obj.block ?? obj.test ?? obj.part ?? obj.section ?? obj.module ?? obj['блок'] ?? obj['тест']);
      const block = Number.isInteger(rawBlock) && rawBlock > 0 ? rawBlock : fallbackBlock;
      const sourceId = typeof obj.id === 'number' && Number.isInteger(obj.id) && obj.id > 0 ? obj.id : undefined;
      const isCode = Boolean(obj.is_sql || obj.isCode || cleanedAns.includes('\n'));
      return {
        block,
        prompt,
        answers: [cleanedAns],
        ...(isCode ? { isCode: true } : {}),
        ...(sourceId ? { sourceId } : {}),
      };
    }
  } else if (!rawOptions && Array.isArray(obj.a)) {
    rawOptions = obj.a;
  }

  // Support flat option keys like { a: "...", b: "...", c: "...", d: "...", correct: "a" }
  let flatKeyOrder: string[] | null = null;
  if (!Array.isArray(rawOptions)) {
    const flatGroups: string[][] = [
      ['a', 'b', 'c', 'd', 'e'],
      ['option1', 'option2', 'option3', 'option4', 'option5'],
      ['opt1', 'opt2', 'opt3', 'opt4', 'opt5'],
      ['v1', 'v2', 'v3', 'v4', 'v5'],
    ];
    for (const group of flatGroups) {
      const vals = group
        .map((k) => (typeof obj[k] === 'string' ? (obj[k] as string) : null))
        .filter((v): v is string => Boolean(v && v.trim()));
      if (vals.length >= 2) {
        rawOptions = vals;
        flatKeyOrder = group;
        break;
      }
    }
  }

  if (!prompt || !Array.isArray(rawOptions)) return null;

  const answers: string[] = [];
  let explicitCorrectIdx = -1;

  for (const item of rawOptions) {
    if (typeof item === 'string') {
      const cleaned = stripHtmlTags(item);
      if (cleaned) answers.push(cleaned);
    } else if (item && typeof item === 'object') {
      const optObj = item as Record<string, unknown>;
      const optTextRaw = optObj.text ?? optObj.label ?? optObj.value ?? optObj.answer ?? optObj.name;
      const cleaned = typeof optTextRaw === 'string' ? stripHtmlTags(optTextRaw) : '';
      if (cleaned) {
        if ((optObj.correct === true || optObj.isCorrect === true) && explicitCorrectIdx === -1) {
          explicitCorrectIdx = answers.length;
        }
        answers.push(cleaned);
      }
    }
  }

  if (answers.length < 1) return null;

  if (explicitCorrectIdx === -1) {
    const marker =
      obj.correctIndex ?? obj.correct ?? obj.answer ?? obj.right ?? obj.correctAnswer ?? obj.ans;
    if (typeof marker === 'number' && Number.isInteger(marker)) {
      if (marker >= 0 && marker < answers.length) {
        explicitCorrectIdx = marker;
      }
    } else if (typeof marker === 'string') {
      const m = marker.trim();
      if (flatKeyOrder && flatKeyOrder.includes(m.toLowerCase())) {
        const idx = flatKeyOrder.indexOf(m.toLowerCase());
        if (idx >= 0 && idx < answers.length) explicitCorrectIdx = idx;
      } else if (/^[A-Ea-eА-Еа-е]$/.test(m)) {
        const upper = m.toUpperCase();
        const cyrMap: Record<string, number> = { А: 0, Б: 1, В: 2, Г: 3, Д: 4, Е: 4 };
        const idx = upper in cyrMap ? cyrMap[upper] : upper.charCodeAt(0) - 65;
        if (idx >= 0 && idx < answers.length) explicitCorrectIdx = idx;
      } else if (/^\d+$/.test(m)) {
        const n = Number(m);
        if (n >= 0 && n < answers.length) explicitCorrectIdx = n;
      } else {
        const foundIdx = answers.findIndex((a) => a.toLowerCase() === stripHtmlTags(m).toLowerCase());
        if (foundIdx >= 0) explicitCorrectIdx = foundIdx;
      }
    }
  }

  const orderedAnswers =
    explicitCorrectIdx > 0 ? moveCorrectFirst(answers, explicitCorrectIdx) : answers;

  const rawBlock = Number(obj.block ?? obj.test ?? obj.part ?? obj.section ?? obj.module ?? obj['блок'] ?? obj['тест']);
  const block = Number.isInteger(rawBlock) && rawBlock > 0 ? rawBlock : fallbackBlock;
  return { block, prompt, answers: orderedAnswers };
}

function normalizeQuestionCollection(parsed: unknown): Question[] {
  if (!Array.isArray(parsed)) return [];
  const result: Question[] = [];

  parsed.forEach((item, idx) => {
    if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>;
      if (Array.isArray(obj.questions)) {
        const groupBlockRaw = Number(obj.block ?? obj.test ?? obj.id ?? idx + 1);
        const groupBlock =
          Number.isInteger(groupBlockRaw) && groupBlockRaw > 0 ? groupBlockRaw : idx + 1;
        for (const sub of obj.questions) {
          const norm = normalizeQuestionItem(sub, groupBlock);
          if (norm) result.push(norm);
        }
        return;
      }
    }
    const norm = normalizeQuestionItem(item, 1);
    if (norm) result.push(norm);
  });

  return result;
}

function extractBalancedBrackets(source: string, openIdx: number, openChar: '[' | '{', closeChar: ']' | '}'): string | null {
  let depth = 0;
  let quote: '"' | "'" | '`' | null = null;
  let escaped = false;

  for (let i = openIdx; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
    } else if (ch === '/' && source[i + 1] === '/') {
      const nl = source.indexOf('\n', i + 2);
      if (nl < 0) break;
      i = nl;
    } else if (ch === '/' && source[i + 1] === '*') {
      const endComment = source.indexOf('*/', i + 2);
      if (endComment < 0) break;
      i = endComment + 1;
    } else if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return source.slice(openIdx, i + 1);
      }
    }
  }
  return null;
}

function looseJsToJson(source: string): string {
  let out = '';
  let i = 0;
  let lastSignificant = '';

  const skipWhitespaceAndComments = (start: number): number => {
    let idx = start;
    while (idx < source.length) {
      const ch = source[idx];
      if (/\s/.test(ch)) {
        idx++;
      } else if (ch === '/' && source[idx + 1] === '/') {
        const nl = source.indexOf('\n', idx + 2);
        idx = nl < 0 ? source.length : nl + 1;
      } else if (ch === '/' && source[idx + 1] === '*') {
        const endC = source.indexOf('*/', idx + 2);
        idx = endC < 0 ? source.length : endC + 2;
      } else {
        break;
      }
    }
    return idx;
  };

  while (i < source.length) {
    const ch = source[i];

    // Skip comments
    if (ch === '/' && source[i + 1] === '/') {
      const nl = source.indexOf('\n', i + 2);
      i = nl < 0 ? source.length : nl + 1;
      continue;
    }
    if (ch === '/' && source[i + 1] === '*') {
      const endC = source.indexOf('*/', i + 2);
      i = endC < 0 ? source.length : endC + 2;
      continue;
    }

    // String literals ("...", '...', `...`) -> JSON "..."
    if (ch === '"' || ch === "'" || ch === '`') {
      const qChar = ch;
      let strContent = '';
      i++;
      while (i < source.length) {
        const sc = source[i];
        if (sc === '\\' && i + 1 < source.length) {
          const next = source[i + 1];
          if (next === '\n' || next === '\r') {
            strContent += '\\n';
          } else if (next === '"' || next === '\\' || next === '/' || next === 'b' || next === 'f' || next === 'n' || next === 'r' || next === 't') {
            strContent += '\\' + next;
          } else if (next === 'u' && /^[0-9a-fA-F]{4}/.test(source.slice(i + 2, i + 6))) {
            strContent += '\\u' + source.slice(i + 2, i + 6);
            i += 4;
          } else if (next === "'") {
            strContent += "'";
          } else {
            strContent += next;
          }
          i += 2;
          continue;
        }
        if (sc === qChar) {
          i++;
          break;
        }
        if (sc === '"') {
          strContent += '\\"';
        } else if (sc === '\n') {
          strContent += '\\n';
        } else if (sc === '\r') {
          // skip CR
        } else if (sc === '\t') {
          strContent += '\\t';
        } else {
          strContent += sc;
        }
        i++;
      }
      out += '"' + strContent + '"';
      lastSignificant = '"';
      continue;
    }

    // Remove trailing commas before } or ]
    if (ch === ',') {
      const nextIdx = skipWhitespaceAndComments(i + 1);
      if (source[nextIdx] === '}' || source[nextIdx] === ']') {
        i++;
        continue;
      }
    }

    // Quote unquoted identifier or numeric object keys after { or ,
    if ((lastSignificant === '{' || lastSignificant === ',') && /[a-zA-Z0-9_$]/.test(ch)) {
      let keyEnd = i + 1;
      while (keyEnd < source.length && /[a-zA-Z0-9_$]/.test(source[keyEnd])) {
        keyEnd++;
      }
      const afterKey = skipWhitespaceAndComments(keyEnd);
      if (source[afterKey] === ':') {
        const keyName = source.slice(i, keyEnd);
        out += '"' + keyName + '"';
        i = keyEnd;
        lastSignificant = '"';
        continue;
      }
    }

    out += ch;
    if (!/\s/.test(ch)) {
      lastSignificant = ch;
    }
    i++;
  }

  return out;
}

function tryParseArrayCandidate(rawArray: string): Question[] | null {
  try {
    const parsed = JSON.parse(rawArray);
    const items = normalizeQuestionCollection(parsed);
    if (items.length > 0) return items;
  } catch {
    // Try loose JS literal -> JSON normalization
    try {
      const normalizedJson = looseJsToJson(rawArray);
      const parsed = JSON.parse(normalizedJson);
      const items = normalizeQuestionCollection(parsed);
      if (items.length > 0) return items;
    } catch {
      return null;
    }
  }
  return null;
}

function tryExtractEmbeddedQuestionsFromHtml(html: string): Question[] | null {
  const scriptMatches = Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi));
  const sources = scriptMatches.length > 0 ? scriptMatches.map((m) => m[1]) : [html];

  let best: Question[] | null = null;

  for (const src of sources) {
    // 1) Scan every `[ { ...` or `[ [ ...` array literal inside the script/HTML regardless of variable or key syntax
    const arrayStartRegex = /\[\s*[\[{]/g;
    let match: RegExpExecArray | null;
    while ((match = arrayStartRegex.exec(src)) !== null) {
      const rawArray = extractBalancedBrackets(src, match.index, '[', ']');
      if (!rawArray || rawArray.length < 20) continue;
      const parsed = tryParseArrayCandidate(rawArray);
      if (parsed && (!best || parsed.length > best.length)) {
        best = parsed;
      }
      if (rawArray.length > 500) {
        // Skip scanning inside an already parsed giant array
        arrayStartRegex.lastIndex = match.index + rawArray.length;
      }
    }

    // 2) Check for JS string/template literals containing <question> / <variant> inside <script>
    if (!best && (/<question/i.test(src) || /&lt;question/i.test(src))) {
      const unescapedScript = src.replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\'/g, "'");
      const tagQs = tryExtractTagFormatQuestions(unescapedScript);
      if (tagQs && tagQs.length > 0) {
        best = tagQs;
      }
    }

    // 3) Look for object map like { questions: [...] } or { 1: [...], 2: [...] } or bare <script type="application/json">{...}</script>
    {
      const objCandidates: string[] = [];
      const trimmedSrc = src.trim();
      if (trimmedSrc.startsWith('{')) {
        objCandidates.push(trimmedSrc);
      }
      const objAssign = /(?:(?:const|let|var|window\.)\s*[a-zA-Z0-9_$]+|[a-zA-Z0-9_$.]+)\s*=\s*\{/g;
      while ((match = objAssign.exec(src)) !== null) {
        const braceIdx = src.indexOf('{', match.index);
        if (braceIdx < 0) continue;
        const rawObj = extractBalancedBrackets(src, braceIdx, '{', '}');
        if (rawObj && rawObj.length >= 30) {
          objCandidates.push(rawObj);
        }
      }

      for (const rawObj of objCandidates) {
        try {
          const parsedObj = JSON.parse(looseJsToJson(rawObj)) as Record<string, unknown>;
          if (parsedObj && typeof parsedObj === 'object') {
            if (Array.isArray(parsedObj.questions)) {
              const items = normalizeQuestionCollection(parsedObj.questions);
              if (items.length > 0 && (!best || items.length > best.length)) best = items;
            } else {
              const collected: Question[] = [];
              for (const [key, val] of Object.entries(parsedObj)) {
                if (Array.isArray(val)) {
                  const bNum = Number(key);
                  const fallback = Number.isInteger(bNum) && bNum > 0 ? bNum : 1;
                  for (const item of val) {
                    const norm = normalizeQuestionItem(item, fallback);
                    if (norm) collected.push(norm);
                  }
                }
              }
              if (collected.length > 0 && (!best || collected.length > best.length)) {
                best = collected;
              }
            }
          }
        } catch {
          // Ignore non-data JS objects
        }
      }
    }
  }

  return best;
}

function unescapeQuestionTags(rawText: string): string {
  return rawText
    .replace(/&lt;\s*(\/?\s*(?:question\d*|variant\d*)[^&]*?)&gt;/gi, '<$1>')
    .replace(/&lt;\s*(question\d*|variant\d*)\s*&gt;/gi, '<$1>');
}

function tryExtractTagFormatQuestions(rawInput: string): Question[] | null {
  const rawText = unescapeQuestionTags(rawInput);
  if (!/<question\d*[^>]*>/i.test(rawText) && !/<variant\d*[^>]*>/i.test(rawText)) {
    return null;
  }

  const text = rawText
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/?(?:p|div|li|br|tr|h[1-6])[^>]*>/gi, '\n');

  const chunks = text.split(/<question\d*[^>]*>/i);
  if (chunks.length <= 1) return null;

  const questions: Question[] = [];
  let currentBlock = 1;

  const preambleMatch = chunks[0].match(/(\d+)\s*[-–]?\s*(?:блок|тест|бөлім)|(?:блок|тест|бөлім)\s*[-–№#]?\s*(\d+)/i);
  if (preambleMatch) {
    const num = Number(preambleMatch[1] || preambleMatch[2]);
    if (num > 0) currentBlock = num;
  }

  for (let i = 1; i < chunks.length; i++) {
    const chunk = chunks[i];
    const parts = chunk.split(/<variant\d*[^>]*>/i);
    const prompt = stripHtmlTags(parts[0] || '');
    const answers: string[] = [];
    let markedCorrectIdx = -1;

    for (let j = 1; j < parts.length; j++) {
      let varRaw = parts[j];
      const nextBlockMatch = varRaw.match(
        /\n\s*(?:(\d+)\s*[-–]?\s*(?:блок|тест|бөлім)|(?:блок|тест|бөлім)\s*[-–№#]?\s*(\d+))\b/i
      );
      let nextBlockAfter: number | null = null;
      if (j === parts.length - 1 && nextBlockMatch && nextBlockMatch.index !== undefined) {
        const trailingNum = Number(nextBlockMatch[1] || nextBlockMatch[2]);
        varRaw = varRaw.slice(0, nextBlockMatch.index);
        if (trailingNum > 0) nextBlockAfter = trailingNum;
      }

      let cleaned = stripHtmlTags(varRaw);
      if (/^[~*+]\s*/.test(cleaned)) {
        if (markedCorrectIdx === -1) markedCorrectIdx = answers.length;
        cleaned = cleaned.replace(/^[~*+]\s*/, '').trim();
      }
      if (cleaned) answers.push(cleaned);
      if (nextBlockAfter !== null) currentBlock = nextBlockAfter;
    }

    if (prompt && answers.length >= 2) {
      const ordered = markedCorrectIdx > 0 ? moveCorrectFirst(answers, markedCorrectIdx) : answers;
      questions.push({ block: currentBlock, prompt, answers: ordered });
    }
  }

  return questions.length > 0 ? questions : null;
}

function resolveAnswerKeyToken(token: string, answers: readonly string[]): number {
  const clean = token.trim();
  if (/^[A-Ea-eА-Еа-е]$/.test(clean)) {
    const upper = clean.toUpperCase();
    const cyrMap: Record<string, number> = { А: 0, Б: 1, В: 2, Г: 3, Д: 4, Е: 4 };
    const idx = upper in cyrMap ? cyrMap[upper] : upper.charCodeAt(0) - 65;
    if (idx >= 0 && idx < answers.length) return idx;
  }
  if (/^[1-9]$/.test(clean)) {
    const idx = Number(clean) - 1;
    if (idx >= 0 && idx < answers.length) return idx;
  }
  const byText = answers.findIndex((a) => a.toLowerCase() === clean.toLowerCase());
  return byText;
}

function tryExtractPlainTextTildeQuestions(rawText: string): Question[] | null {
  const cleaned = rawText
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/?(?:p|div|li|br|tr|h[1-6]|td)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  const lines = cleaned.split(/\r?\n/).map((l) => decodeHtmlEntities(l).replace(/\s+/g, ' ').trim());

  const questions: Question[] = [];
  let currentBlock = 1;
  let currentPrompt = '';
  let currentAnswers: string[] = [];
  let correctIdx = -1;

  const flush = () => {
    if (currentPrompt && currentAnswers.length >= 2) {
      const ordered = correctIdx > 0 ? moveCorrectFirst(currentAnswers, correctIdx) : currentAnswers.slice();
      questions.push({ block: currentBlock, prompt: currentPrompt, answers: ordered });
    }
    currentPrompt = '';
    currentAnswers = [];
    correctIdx = -1;
  };

  for (const line of lines) {
    if (!line) {
      if (currentPrompt && currentAnswers.length >= 2) {
        flush();
      }
      continue;
    }

    const blockHeader = line.match(
      /^(?:(\d+)\s*[-–]?\s*(?:блок|тест|бөлім)|(?:блок|тест|бөлім)\s*[-–№#]?\s*(\d+))\b/i
    );
    if (blockHeader && !currentPrompt) {
      const bNum = Number(blockHeader[1] || blockHeader[2]);
      if (bNum > 0) currentBlock = bNum;
      continue;
    }

    // Answer key line like "Жауабы: B" / "Дұрыс жауап: А" / "Ответ: 1"
    const answerKeyLine = line.match(/^(?:жауабы|дұрыс\s+жауап|ответ|answer|правильный\s+ответ)\s*[:\-–]\s*(.+)$/i);
    if (answerKeyLine && currentPrompt && currentAnswers.length >= 2) {
      const resolved = resolveAnswerKeyToken(answerKeyLine[1], currentAnswers);
      if (resolved >= 0) correctIdx = resolved;
      flush();
      continue;
    }

    const isTilde = /^[~*+=]/.test(line);
    const isLetteredOpt = /^[A-Ea-eА-Еа-е][)]\s*\S/.test(line) || /^[A-Ea-eА-Еа-е]\.\s+\S/.test(line);
    const isNumberedOpt = Boolean(currentPrompt) && (/^[1-5]\)\s*\S/.test(line) || /^[-•]\s+\S/.test(line));
    const isOption = isTilde || isLetteredOpt || isNumberedOpt;

    if (!currentPrompt) {
      if (!isOption) {
        currentPrompt = line
          .replace(/^(?:сұрақ|вопрос|question)\s*№?\s*\d*\s*[:.)\-–]\s*/i, '')
          .replace(/^(?:№\s*)?\d+[.)]\s*/, '')
          .trim();
      }
      continue;
    }

    if (isOption) {
      let optRaw = line;
      let isMarkedCorrect = false;
      if (/^[~*+=]/.test(optRaw)) {
        isMarkedCorrect = true;
        optRaw = optRaw.replace(/^[~*+=]\s*/, '');
      }
      optRaw = optRaw
        .replace(/^[A-Ea-eА-Еа-е1-5][.)]\s*/, '')
        .replace(/^[-•]\s+/, '')
        .trim();
      if (/^[~*+=]/.test(optRaw)) {
        isMarkedCorrect = true;
        optRaw = optRaw.replace(/^[~*+=]\s*/, '').trim();
      }
      if (optRaw) {
        if (isMarkedCorrect && correctIdx === -1) {
          correctIdx = currentAnswers.length;
        }
        currentAnswers.push(optRaw);
      }
    } else if (currentAnswers.length >= 2) {
      flush();
      currentPrompt = line
        .replace(/^(?:сұрақ|вопрос|question)\s*№?\s*\d*\s*[:.)\-–]\s*/i, '')
        .replace(/^(?:№\s*)?\d+[.)]\s*/, '')
        .trim();
    } else {
      currentPrompt = `${currentPrompt} ${line}`.trim();
    }
  }
  flush();

  if (questions.length > 0) return questions;

  // Fallback: blank-line-separated blocks of 3..7 lines (1st line prompt, remaining lines answers with 1st correct)
  const blocks = cleaned
    .split(/\r?\n\s*\r?\n+/)
    .map((chunk) =>
      chunk
        .split(/\r?\n/)
        .map((l) => decodeHtmlEntities(l).replace(/\s+/g, ' ').trim())
        .filter(Boolean)
    )
    .filter((linesInBlock) => linesInBlock.length >= 3 && linesInBlock.length <= 7);

  if (blocks.length >= 2) {
    const fallbackQs: Question[] = [];
    for (const blk of blocks) {
      const prompt = blk[0]
        .replace(/^(?:сұрақ|вопрос|question)\s*№?\s*\d*\s*[:.)\-–]\s*/i, '')
        .replace(/^(?:№\s*)?\d+[.)]\s*/, '')
        .trim();
      const answers = blk.slice(1).map((a) => a.replace(/^[~*+=A-Ea-eА-Еа-е0-9][.)]?\s*/, '').trim()).filter(Boolean);
      if (prompt && answers.length >= 2) {
        fallbackQs.push({ block: 1, prompt, answers });
      }
    }
    if (fallbackQs.length >= 2) return fallbackQs;
  }

  return null;
}

function extractHtmlMetadata(
  html: string,
  filename: string
): { title: string; shortTitle: string; mark: string; blockNoun: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const brandMatch = html.match(/class="(?:brand|identity)"[^>]*>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/i);
  const markMatch = html.match(/class="(?:brand-mark|mark)"[^>]*>([^<]{1,3})<\/div>/i);

  const fallbackName = filename
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  const rawTitle = stripHtmlTags(brandMatch?.[1] || titleMatch?.[1] || fallbackName || 'Жаңа тест');
  const title =
    rawTitle
      .replace(/\s*[—–-]\s*(?:Оқу тренажері|емтихан тесті|90 емтихан сұрағы)\s*$/i, '')
      .trim() || 'Жаңа тест';
  const shortTitle = title.replace(/\s+Quiz(?:\s+\d{4})?\s*$/i, '').trim() || title;
  const mark = stripHtmlTags(markMatch?.[1] || '').slice(0, 2) || shortTitle.charAt(0).toUpperCase() || 'Q';
  const blockNoun = /\d+\s*-тест/i.test(html) ? 'тест' : 'блок';

  return { title, shortTitle, mark, blockNoun };
}

function makeDeckId(title: string, questions: readonly Question[]): string {
  const asciiSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  let hash = 0;
  const sig = `${title}:${questions.length}:${questions[0]?.prompt ?? ''}`;
  for (let i = 0; i < sig.length; i++) {
    hash = (hash * 31 + sig.charCodeAt(i)) >>> 0;
  }
  return `custom-${asciiSlug || 'deck'}-${hash.toString(36)}`;
}

export function parseQuizFileContent(content: string, filename: string): QuizDeck {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new Error('Файл бос. Тест сұрақтары бар .html, .json немесе .txt файл таңдаңыз.');
  }

  let questions: Question[] | null = null;
  let meta = {
    title: filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Жаңа тест',
    shortTitle: filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Жаңа тест',
    mark: '',
    blockNoun: 'блок',
  };

  const looksJson = trimmed.startsWith('[') || trimmed.startsWith('{') || /\.json$/i.test(filename);
  if (looksJson) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        const normalized = normalizeQuestionCollection(parsed);
        if (normalized.length > 0) questions = normalized;
      } else if (parsed && typeof parsed === 'object') {
        const obj = parsed as Record<string, unknown>;
        if (typeof obj.title === 'string' && obj.title.trim()) {
          meta.title = obj.title.trim();
          meta.shortTitle = meta.title.replace(/\s+Quiz(?:\s+\d{4})?\s*$/i, '').trim() || meta.title;
        }
        if (typeof obj.mark === 'string' && obj.mark.trim()) {
          meta.mark = obj.mark.trim().slice(0, 2);
        }
        if (typeof obj.blockNoun === 'string' && obj.blockNoun.trim()) {
          meta.blockNoun = obj.blockNoun.trim();
        }
        if (Array.isArray(obj.questions)) {
          const normalized = normalizeQuestionCollection(obj.questions);
          if (normalized.length > 0) questions = normalized;
        }
      }
    } catch {
      // Fall through to HTML/text parsers
    }
  }

  if (!questions) {
    const looksHtml = /<html|<script|<title|<body/i.test(trimmed) || /\.html?$/i.test(filename);
    if (looksHtml) {
      meta = extractHtmlMetadata(trimmed, filename);
      questions = tryExtractEmbeddedQuestionsFromHtml(trimmed);
    }
  }

  if (!questions) {
    questions = tryExtractTagFormatQuestions(trimmed);
  }

  if (!questions) {
    questions = tryExtractPlainTextTildeQuestions(trimmed);
  }

  if (!questions || questions.length === 0) {
    throw new Error(
      'Файлдан тест сұрақтары табылмады. HTML (QUESTIONS / <question>) немесе JSON / TXT форматын тексеріңіз.'
    );
  }

  if (!meta.mark) {
    meta.mark = meta.shortTitle.charAt(0).toUpperCase() || 'Q';
  }

  return {
    id: makeDeckId(meta.title, questions),
    title: meta.title,
    shortTitle: meta.shortTitle,
    mark: meta.mark,
    blockNoun: meta.blockNoun,
    questions,
    isCustom: true,
  };
}
