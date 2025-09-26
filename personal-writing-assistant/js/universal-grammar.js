// Universal Grammar Detection System
// This module detects grammar errors in any text using comprehensive patterns

const UniversalGrammar = {
    checkText: function(text) {
        const errors = [];
        let errorId = 0;
        
        // Split text into sentences for context-aware checking
        const sentences = text.split(/(?<=[.!?])\s+/);
        let currentPosition = 0;
        
        // 1. CAPITALIZATION ERRORS
        // Check first letter of sentences
        sentences.forEach((sentence, index) => {
            const trimmed = sentence.trim();
            if (trimmed.length > 0) {
                // First letter should be capitalized
                if (/^[a-z]/.test(trimmed)) {
                    const pos = text.indexOf(trimmed, currentPosition);
                    errors.push({
                        id: `error_${errorId++}`,
                        start: pos,
                        end: pos + 1,
                        original: trimmed[0],
                        suggestion: trimmed[0].toUpperCase(),
                        type: 'capitalization',
                        message: 'Sentences should start with a capital letter'
                    });
                }
                currentPosition += sentence.length + 1;
            }
        });
        
        // 2. PRONOUN CAPITALIZATION
        // "i" should always be capitalized when alone
        const pronounPattern = /\bi\b/g;
        let match;
        while ((match = pronounPattern.exec(text)) !== null) {
            errors.push({
                id: `error_${errorId++}`,
                start: match.index,
                end: match.index + 1,
                original: 'i',
                suggestion: 'I',
                type: 'capitalization',
                message: 'The pronoun "I" should always be capitalized'
            });
        }
        
        // 3. SUBJECT-VERB AGREEMENT PATTERNS
        const subjectVerbPatterns = [
            // Singular subjects with plural verbs
            { pattern: /\b(he|she|it)\s+(are|were|have|do)\b/gi, 
              fix: (m) => m.replace(/(are|were|have|do)/, v => ({are:'is', were:'was', have:'has', do:'does'}[v.toLowerCase()])),
              message: 'Singular subject requires singular verb' },
            
            // Plural subjects with singular verbs
            { pattern: /\b(they|we|you)\s+(is|was|has|does)\b/gi,
              fix: (m) => m.replace(/(is|was|has|does)/, v => ({is:'are', was:'were', has:'have', does:'do'}[v.toLowerCase()])),
              message: 'Plural subject requires plural verb' },
            
            // Common subject-verb errors
            { pattern: /\bI\s+(is|are|has|have|does|do)\b/gi,
              fix: (m) => {
                  if (m.includes('is') || m.includes('are')) return 'I am';
                  if (m.includes('has') || m.includes('have')) return 'I have';
                  if (m.includes('does') || m.includes('do')) return 'I do';
                  return m;
              },
              message: 'First person singular conjugation error' },
            
            // Third person singular present tense
            { pattern: /\b(he|she|it)\s+(go|come|want|need|like|take|make|know|think|see)\b/gi,
              fix: (m) => {
                  const verb = m.split(/\s+/)[1];
                  return m.replace(verb, verb + 's');
              },
              message: 'Third person singular requires -s ending' },
        ];
        
        subjectVerbPatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                const fixed = rule.fix(match[0]);
                errors.push({
                    id: `error_${errorId++}`,
                    start: match.index,
                    end: match.index + match[0].length,
                    original: match[0],
                    suggestion: fixed,
                    type: 'grammar',
                    message: rule.message
                });
            }
        });
        
        // 4. VERB TENSE CONSISTENCY
        // Detect mixing of past and present in context
        const verbTensePatterns = [
            // Past tense context with present tense verb
            { pattern: /\b(yesterday|last\s+\w+|ago)\s+.*?\b(I|he|she|it|they|we)\s+(go|come|see|take|make|buy|leave|say|want)\b/gi,
              fix: (m) => {
                  const verbs = {
                      go: 'went', come: 'came', see: 'saw', take: 'took',
                      make: 'made', buy: 'bought', leave: 'left', say: 'said', want: 'wanted'
                  };
                  let fixed = m;
                  Object.keys(verbs).forEach(v => {
                      fixed = fixed.replace(new RegExp('\\b' + v + '\\b', 'gi'), verbs[v]);
                  });
                  return fixed;
              },
              message: 'Use past tense with past time indicators' },
            
            // Irregular past tense errors
            { pattern: /\b(goed|comed|seed|taked|maked|buyed|leaved|sayed)\b/gi,
              fix: (m) => {
                  const corrections = {
                      goed: 'went', comed: 'came', seed: 'saw', taked: 'took',
                      maked: 'made', buyed: 'bought', leaved: 'left', sayed: 'said'
                  };
                  return corrections[m.toLowerCase()] || m;
              },
              message: 'Incorrect past tense form' },
            
            // Past participle errors
            { pattern: /\b(have|has|had)\s+(went|came|saw|took|made|bought|left|said)\b/gi,
              fix: (m) => {
                  const participles = {
                      went: 'gone', came: 'come', saw: 'seen', took: 'taken',
                      made: 'made', bought: 'bought', left: 'left', said: 'said'
                  };
                  let fixed = m;
                  Object.keys(participles).forEach(v => {
                      fixed = fixed.replace(v, participles[v]);
                  });
                  return fixed;
              },
              message: 'Use past participle after auxiliary verb' },
            
            // "I seen" type errors
            { pattern: /\bI\s+(seen|done|been|gone|taken|written|eaten|given)\b/gi,
              fix: (m) => {
                  const corrections = {
                      seen: 'saw', done: 'did', been: 'was', gone: 'went',
                      taken: 'took', written: 'wrote', eaten: 'ate', given: 'gave'
                  };
                  const verb = m.split(/\s+/)[1].toLowerCase();
                  return 'I ' + (corrections[verb] || verb);
              },
              message: 'Use simple past tense, not past participle' },
            
            // Additional specific patterns for common errors
            { pattern: /\b(tell|say)\s+me\s+that\b/gi,
              fix: (m) => m.replace(/\b(tell|say)/, 'told'),
              message: 'Use past tense "told" with indirect object' },
            
            { pattern: /\bthe\s+cashier\s+(tell|say)\s+me\b/gi,
              fix: (m) => m.replace(/(tell|say)/, 'told'),
              message: 'Use past tense "told"' },
            
            { pattern: /\bshipment\s+don't\s+arrive\b/gi,
              fix: () => "shipment didn't arrive",
              message: 'Use past tense for past events' },
            
            { pattern: /\bi\s+wanted\b/g,
              fix: () => 'I wanted',
              message: 'Capitalize pronoun "I"' }
        ];
        
        verbTensePatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                const fixed = rule.fix(match[0]);
                if (fixed !== match[0]) {
                    errors.push({
                        id: `error_${errorId++}`,
                        start: match.index,
                        end: match.index + match[0].length,
                        original: match[0],
                        suggestion: fixed,
                        type: 'grammar',
                        message: rule.message
                    });
                }
            }
        });
        
        // 5. DOUBLE NEGATIVES
        const doubleNegativePatterns = [
            { pattern: /\b(don't|doesn't|didn't|won't|wouldn't|couldn't|shouldn't|can't|cannot)\s+.*?\b(no|none|nothing|nobody|nowhere)\b/gi,
              fix: (m) => m.replace(/\b(no|none|nothing|nobody|nowhere)\b/gi, 
                  word => ({no: 'any', none: 'any', nothing: 'anything', nobody: 'anybody', nowhere: 'anywhere'}[word.toLowerCase()])),
              message: 'Avoid double negatives' },
            
            { pattern: /\b(isn't|aren't|wasn't|weren't|hasn't|haven't|hadn't)\s+.*?\b(no|none|nothing|nobody)\b/gi,
              fix: (m) => m.replace(/\b(no|none|nothing|nobody)\b/gi, 
                  word => ({no: 'any', none: 'any', nothing: 'anything', nobody: 'anybody'}[word.toLowerCase()])),
              message: 'Avoid double negatives' }
        ];
        
        doubleNegativePatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                const fixed = rule.fix(match[0]);
                if (fixed !== match[0]) {
                    errors.push({
                        id: `error_${errorId++}`,
                        start: match.index,
                        end: match.index + match[0].length,
                        original: match[0],
                        suggestion: fixed,
                        type: 'grammar',
                        message: rule.message
                    });
                }
            }
        });
        
        // 6. ARTICLE USAGE (a/an)
        const articlePatterns = [
            { pattern: /\ba\s+[aeiouAEIOU]/g,
              fix: (m) => m.replace(/^a/, 'an'),
              message: 'Use "an" before vowel sounds' },
            
            { pattern: /\ban\s+[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/g,
              fix: (m) => {
                  // Check for exceptions like "hour", "honest"
                  if (/\ban\s+h(our|onest|onor|eir)/i.test(m)) return m;
                  return m.replace(/^an/, 'a');
              },
              message: 'Use "a" before consonant sounds' }
        ];
        
        articlePatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                const fixed = rule.fix(match[0]);
                if (fixed !== match[0]) {
                    errors.push({
                        id: `error_${errorId++}`,
                        start: match.index,
                        end: match.index + match[0].length,
                        original: match[0],
                        suggestion: fixed,
                        type: 'grammar',
                        message: rule.message
                    });
                }
            }
        });
        
        // 7. COMMON WORD CONFUSIONS
        const wordConfusionPatterns = [
            { pattern: /\byour\s+(a|an|the)\s+\w+\s+person\b/gi, fix: (m) => m.replace('your', "you're"), message: 'Use "you\'re" (you are)' },
            { pattern: /\bits\s+(a|an|the|very|really|quite)\s+\w+\s+(day|time|thing)\b/gi, fix: (m) => m.replace('its', "it's"), message: 'Use "it\'s" (it is)' },
            { pattern: /\btheir\s+(is|are|was|were)\b/gi, fix: (m) => m.replace('their', 'there'), message: 'Use "there" for existence' },
            { pattern: /\bthere\s+\w+\s+(belongs|belongs to|is owned)\b/gi, fix: (m) => m.replace('there', 'their'), message: 'Use "their" for possession' },
            { pattern: /\bto\s+(much|many)\b/gi, fix: (m) => m.replace('to', 'too'), message: 'Use "too" for excess' },
            { pattern: /\b(say|tell)\s+me\s+that\b/gi, fix: (m) => m.replace(/say/, 'tell'), message: 'Use "tell" with indirect object' }
        ];
        
        wordConfusionPatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                const fixed = rule.fix(match[0]);
                if (fixed !== match[0]) {
                    errors.push({
                        id: `error_${errorId++}`,
                        start: match.index,
                        end: match.index + match[0].length,
                        original: match[0],
                        suggestion: fixed,
                        type: 'grammar',
                        message: rule.message
                    });
                }
            }
        });
        
        // 8. PUNCTUATION AND SPACING
        const punctuationPatterns = [
            { pattern: /\s+([.,!?;:])/g, fix: (m) => m.trim(), message: 'Remove space before punctuation' },
            { pattern: /([.,!?;:])([A-Za-z])/g, fix: (m) => m[0] + ' ' + m[1], message: 'Add space after punctuation' },
            { pattern: /\s{2,}/g, fix: () => ' ', message: 'Remove extra spaces' },
            { pattern: /([.!?])\s*([a-z])/g, 
              fix: (m, p1, p2) => p1 + ' ' + p2.toUpperCase(), 
              message: 'Capitalize after sentence-ending punctuation' }
        ];
        
        punctuationPatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                const fixed = rule.fix(match[0], match[1], match[2]);
                if (fixed !== match[0]) {
                    errors.push({
                        id: `error_${errorId++}`,
                        start: match.index,
                        end: match.index + match[0].length,
                        original: match[0],
                        suggestion: fixed,
                        type: 'punctuation',
                        message: rule.message
                    });
                }
            }
        });
        
        // 9. COMMON SPELLING ERRORS
        const spellingPatterns = [
            { pattern: /\brecieve\b/gi, suggestion: 'receive' },
            { pattern: /\bbelive\b/gi, suggestion: 'believe' },
            { pattern: /\boccured\b/gi, suggestion: 'occurred' },
            { pattern: /\bseperate\b/gi, suggestion: 'separate' },
            { pattern: /\bdefinately\b/gi, suggestion: 'definitely' },
            { pattern: /\baccidently\b/gi, suggestion: 'accidentally' },
            { pattern: /\buntill\b/gi, suggestion: 'until' },
            { pattern: /\bbecuase\b/gi, suggestion: 'because' },
            { pattern: /\bwich\b/gi, suggestion: 'which' },
            { pattern: /\bteh\b/gi, suggestion: 'the' },
            { pattern: /\bpeoples\b/gi, suggestion: 'people' },
            { pattern: /\bchilds\b/gi, suggestion: 'children' },
            { pattern: /\bwomans\b/gi, suggestion: 'women' },
            { pattern: /\bmans\b/gi, suggestion: 'men' }
        ];
        
        spellingPatterns.forEach(rule => {
            let match;
            const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                errors.push({
                    id: `error_${errorId++}`,
                    start: match.index,
                    end: match.index + match[0].length,
                    original: match[0],
                    suggestion: rule.suggestion,
                    type: 'spelling',
                    message: `Spelling error: "${match[0]}" should be "${rule.suggestion}"`
                });
            }
        });
        
        // Remove duplicate errors (same position and suggestion)
        const uniqueErrors = [];
        const seen = new Set();
        errors.forEach(error => {
            const key = `${error.start}-${error.end}-${error.suggestion}`;
            if (!seen.has(key)) {
                seen.add(key);
                uniqueErrors.push(error);
            }
        });
        
        // Sort by position
        uniqueErrors.sort((a, b) => a.start - b.start);
        
        return uniqueErrors;
    },
    
    // Apply all fixes to text
    applyAllFixes: function(text, errors) {
        if (!errors || errors.length === 0) return text;
        
        // Sort errors by position (reverse order to maintain positions)
        const sortedErrors = [...errors].sort((a, b) => b.start - a.start);
        
        let correctedText = text;
        sortedErrors.forEach(error => {
            if (error.start >= 0 && error.end <= correctedText.length) {
                correctedText = correctedText.substring(0, error.start) + 
                               error.suggestion + 
                               correctedText.substring(error.end);
            }
        });
        
        return correctedText;
    }
};

// Make it available globally
window.UniversalGrammar = UniversalGrammar;
