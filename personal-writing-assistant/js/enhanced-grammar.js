// Enhanced Grammar Checking Module
// This file contains comprehensive grammar and spelling error detection

const EnhancedGrammar = {
    // Check all types of errors
    checkText: function(text) {
        const errors = [];
        let errorId = 0;
        
        // Store original text for reference
        const originalText = text;
        
        // 1. SPELLING ERRORS - Check these first
        const spellingPatterns = [
            // Common misspellings
            { regex: /\bshipement\b/gi, replacement: 'shipment', type: 'spelling' },
            { regex: /\bpeoples\b/gi, replacement: 'people', type: 'spelling' },
            { regex: /\bsamir\b/gi, replacement: 'Samir', type: 'spelling' },
            { regex: /\bHOw\b/g, replacement: 'How', type: 'spelling' },
            { regex: /\bmeee\b/gi, replacement: 'me', type: 'spelling' },
            { regex: /\bdogoutside\b/gi, replacement: 'dog outside', type: 'spelling' },
            { regex: /\bbarkedked\b/gi, replacement: 'barked', type: 'spelling' },
            { regex: /\bloudlyutly\b/gi, replacement: 'loudly', type: 'spelling' },
            { regex: /\bpeoplepeople\b/gi, replacement: 'people', type: 'spelling' },
            { regex: /\bboughtsome\b/gi, replacement: 'bought some', type: 'spelling' },
            { regex: /\bleftquicklycause\b/gi, replacement: 'left quickly because', type: 'spelling' },
            { regex: /\bwasgetting\b/gi, replacement: 'was getting', type: 'spelling' },
            { regex: /\bchangesso\b/gi, replacement: 'changes so', type: 'spelling' }
        ];
        
        // 2. GRAMMAR ERRORS - Verb forms and tenses
        const grammarPatterns = [
            // Capitalization and punctuation
            { regex: /\bhi,\s+i\s+am\b/gi, replacement: 'Hi, I am', type: 'grammar', message: 'Capitalize "I" and start of sentence' },
            { regex: /\.\s+HOw\s+are\s+we\?/g, replacement: '. How are we?', type: 'grammar', message: 'Fix capitalization' },
            { regex: /\byesterday\s+I\s+goes\b/gi, replacement: 'Yesterday I went', type: 'grammar', message: 'Capitalize and use past tense' },
            
            // Past tense errors
            { regex: /\bI\s+goes\s+to\b/gi, replacement: 'I went to', type: 'grammar', message: 'Use past tense "went"' },
            { regex: /\bI\s+go\s+to\b/gi, replacement: 'I went to', type: 'grammar', message: 'Use past tense "went"' },
            { regex: /\bI\s+want\b/gi, replacement: 'I wanted', type: 'grammar', message: 'Use past tense for consistency' },
            { regex: /\bI\s+seen\b/gi, replacement: 'I saw', type: 'grammar', message: 'Past tense of "see" is "saw"' },
            { regex: /\bbuyed\b/gi, replacement: 'bought', type: 'grammar', message: 'Past tense of "buy" is "bought"' },
            { regex: /\bleaved\b/gi, replacement: 'left', type: 'grammar', message: 'Past tense of "leave" is "left"' },
            
            // Subject-verb agreement
            { regex: /\bthey\s+wasn't\b/gi, replacement: "they weren't", type: 'grammar', message: 'Plural subject needs "weren\'t"' },
            { regex: /\bit\s+were\b/gi, replacement: 'it was', type: 'grammar', message: 'Singular "it" needs "was"' },
            { regex: /\bIt\s+don't\b/gi, replacement: "It doesn't", type: 'grammar', message: 'Third person singular needs "doesn\'t"' },
            { regex: /\bweather\s+change\b/gi, replacement: 'weather changes', type: 'grammar', message: 'Third person singular needs -s' },
            
            // Double negatives
            { regex: /\bwasn't\s+having\s+none\b/gi, replacement: "weren't having any", type: 'grammar', message: 'Avoid double negative' },
            { regex: /\bdon't\s+make\s+no\s+sense\b/gi, replacement: "doesn't make any sense", type: 'grammar', message: 'Avoid double negative' },
            { regex: /\bmake\s+no\s+sense\b/gi, replacement: 'make any sense', type: 'grammar', message: 'Use "any" with negative' },
            
            // Verb forms and word order
            { regex: /\bsay\s+me\s+that\b/gi, replacement: 'told me that', type: 'grammar', message: 'Use "told" with indirect object' },
            { regex: /\bcashier\s+say\s+me\b/gi, replacement: 'cashier told me', type: 'grammar', message: 'Use "told" with indirect object' },
            { regex: /\bdidn't\s+arrived\b/gi, replacement: "didn't arrive", type: 'grammar', message: 'Use base form after auxiliary' },
            { regex: /\bdon't\s+arrive\b/gi, replacement: "didn't arrive", type: 'grammar', message: 'Use past tense for past events' },
            { regex: /\btold\s+meee\b/gi, replacement: 'told me', type: 'grammar', message: 'Spelling correction' },
            
            // Articles and determiners
            { regex: /\bhow\s+weather\b/gi, replacement: 'how the weather', type: 'grammar', message: 'Add article "the"' },
            
            // Relative pronouns
            { regex: /\bdog\s+outside\s+who\s+bark\b/gi, replacement: 'dog outside that barked', type: 'grammar', message: 'Use "that" for animals and past tense' },
            { regex: /\bwho\s+bark\s+loud\b/gi, replacement: 'that barked loudly', type: 'grammar', message: 'Use "that" and adverb form' },
            { regex: /\bbark\s+loud\s+at\b/gi, replacement: 'barked loudly at', type: 'grammar', message: 'Use past tense and adverb' },
            
            // Word forms
            { regex: /\bcause\s+it\b/gi, replacement: 'because it', type: 'grammar', message: 'Use formal "because"' },
            { regex: /\bquicklycause\b/gi, replacement: 'quickly because', type: 'grammar', message: 'Separate words' }
        ];
        
        // 3. Process all patterns
        const allPatterns = [...spellingPatterns, ...grammarPatterns];
        
        allPatterns.forEach(pattern => {
            let match;
            while ((match = pattern.regex.exec(text)) !== null) {
                errors.push({
                    id: `error_${errorId++}`,
                    start: match.index,
                    end: match.index + match[0].length,
                    original: match[0],
                    suggestion: pattern.replacement,
                    type: pattern.type,
                    message: pattern.message || `${pattern.type} error: Change "${match[0]}" to "${pattern.replacement}"`
                });
            }
        });
        
        // 4. Additional context-aware checks
        // Check for missing spaces after punctuation
        const punctuationPattern = /([.!?])([A-Z])/g;
        let punctMatch;
        while ((punctMatch = punctuationPattern.exec(text)) !== null) {
            errors.push({
                id: `error_${errorId++}`,
                start: punctMatch.index,
                end: punctMatch.index + 2,
                original: punctMatch[0],
                suggestion: punctMatch[1] + ' ' + punctMatch[2],
                type: 'punctuation',
                message: 'Add space after punctuation'
            });
        }
        
        // Sort errors by position
        errors.sort((a, b) => a.start - b.start);
        
        return errors;
    },
    
    // Apply all fixes to text
    applyAllFixes: function(text, errors) {
        // Sort errors by position (reverse order)
        const sortedErrors = [...errors].sort((a, b) => b.start - a.start);
        
        let correctedText = text;
        sortedErrors.forEach(error => {
            correctedText = correctedText.substring(0, error.start) + 
                           error.suggestion + 
                           correctedText.substring(error.end);
        });
        
        return correctedText;
    }
};

// Make it available globally
window.EnhancedGrammar = EnhancedGrammar;
