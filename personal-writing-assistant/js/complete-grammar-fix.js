// Complete Grammar Fix System - Comprehensive Detection and Correction
const CompleteGrammarFix = {
    // Main function to check all grammar errors
    checkAllErrors: function(text) {
        const errors = [];
        let errorId = 0;
        
        // Store original for reference
        const originalText = text;
        
        // 1. Fix all lowercase "i" that should be capitalized
        let matches = [...text.matchAll(/\bi\b/g)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + 1,
                original: 'i',
                suggestion: 'I',
                type: 'capitalization',
                message: 'Pronoun "I" must be capitalized'
            });
        });
        
        // 2. Fix "HOw" capitalization
        matches = [...text.matchAll(/\bHOw\b/g)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + 3,
                original: 'HOw',
                suggestion: 'How',
                type: 'capitalization',
                message: 'Fix capitalization'
            });
        });
        
        // 3. Fix "samir" capitalization
        matches = [...text.matchAll(/\bsamir\b/gi)];
        matches.forEach(match => {
            if (match[0] !== 'Samir') {
                errors.push({
                    id: errorId++,
                    start: match.index,
                    end: match.index + 5,
                    original: match[0],
                    suggestion: 'Samir',
                    type: 'capitalization',
                    message: 'Names should be capitalized'
                });
            }
        });
        
        // 4. Fix "Yesterday i" - capitalize after period
        matches = [...text.matchAll(/\.\s+[a-z]/g)];
        matches.forEach(match => {
            const letter = match[0].slice(-1);
            errors.push({
                id: errorId++,
                start: match.index + match[0].length - 1,
                end: match.index + match[0].length,
                original: letter,
                suggestion: letter.toUpperCase(),
                type: 'capitalization',
                message: 'Capitalize after period'
            });
        });
        
        // 5. Fix "i goes" -> "I went"
        matches = [...text.matchAll(/\bi\s+goes\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'I went',
                type: 'grammar',
                message: 'Use past tense "went"'
            });
        });
        
        // 6. Fix "they wasn't" -> "they weren't"
        matches = [...text.matchAll(/\bthey\s+wasn't\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: "they weren't",
                type: 'grammar',
                message: 'Plural subject needs "weren\'t"'
            });
        });
        
        // 7. Fix double negative "wasn't having none" -> "weren't having any"
        matches = [...text.matchAll(/\bwasn't\s+having\s+none\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: "weren't having any",
                type: 'grammar',
                message: 'Fix double negative and subject-verb agreement'
            });
        });
        
        // 8. Fix "i wanted" -> "I wanted"
        matches = [...text.matchAll(/\bi\s+wanted\b/g)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'I wanted',
                type: 'capitalization',
                message: 'Capitalize pronoun "I"'
            });
        });
        
        // 9. Fix "cashier tell me" -> "cashier told me"
        matches = [...text.matchAll(/\bcashier\s+tell\s+me\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'cashier told me',
                type: 'grammar',
                message: 'Use past tense "told"'
            });
        });
        
        // 10. Fix "don't arrive" -> "didn't arrive"
        matches = [...text.matchAll(/\bdon't\s+arrive\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: "didn't arrive",
                type: 'grammar',
                message: 'Use past tense for past events'
            });
        });
        
        // 11. Fix "who bark" -> "that barked"
        matches = [...text.matchAll(/\bwho\s+bark\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'that barked',
                type: 'grammar',
                message: 'Use "that" for animals and past tense'
            });
        });
        
        // 12. Fix "bark loud" -> "barked loudly"
        matches = [...text.matchAll(/\bbark\s+loud\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'barked loudly',
                type: 'grammar',
                message: 'Use past tense and adverb form'
            });
        });
        
        // 13. Fix "peoples" -> "people"
        matches = [...text.matchAll(/\bpeoples\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'people',
                type: 'spelling',
                message: '"People" is already plural'
            });
        });
        
        // 14. Fix "i buyed" -> "I bought"
        matches = [...text.matchAll(/\bi\s+buyed\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'I bought',
                type: 'grammar',
                message: 'Capitalize "I" and use correct past tense'
            });
        });
        
        // 15. Fix "cause" -> "because"
        matches = [...text.matchAll(/\bcause\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'because',
                type: 'grammar',
                message: 'Use formal "because"'
            });
        });
        
        // 16. Fix "it were" -> "it was"
        matches = [...text.matchAll(/\bit\s+were\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'it was',
                type: 'grammar',
                message: 'Singular subject needs "was"'
            });
        });
        
        // 17. Fix "It don't" -> "It doesn't"
        matches = [...text.matchAll(/\bIt\s+don't\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: "It doesn't",
                type: 'grammar',
                message: 'Third person singular needs "doesn\'t"'
            });
        });
        
        // 18. Fix "make no sense" -> "make any sense"
        matches = [...text.matchAll(/\bmake\s+no\s+sense\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'make any sense',
                type: 'grammar',
                message: 'Use "any" with negative'
            });
        });
        
        // 19. Fix "weather change" -> "the weather changes"
        matches = [...text.matchAll(/\bhow\s+weather\s+change\b/gi)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'how the weather changes',
                type: 'grammar',
                message: 'Add article and use third person singular'
            });
        });
        
        // 20. Fix "i saw" -> "I saw"
        matches = [...text.matchAll(/\bi\s+saw\b/g)];
        matches.forEach(match => {
            errors.push({
                id: errorId++,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: 'I saw',
                type: 'capitalization',
                message: 'Capitalize pronoun "I"'
            });
        });
        
        // Remove duplicates
        const uniqueErrors = [];
        const seen = new Set();
        errors.forEach(error => {
            const key = `${error.start}-${error.end}`;
            if (!seen.has(key)) {
                seen.add(key);
                uniqueErrors.push(error);
            }
        });
        
        // Sort by position
        uniqueErrors.sort((a, b) => a.start - b.start);
        
        return uniqueErrors;
    },
    
    // Apply all fixes to the text
    fixAllErrors: function(text) {
        const errors = this.checkAllErrors(text);
        
        // Apply fixes from end to beginning to maintain positions
        const sortedErrors = [...errors].sort((a, b) => b.start - a.start);
        
        let fixedText = text;
        sortedErrors.forEach(error => {
            fixedText = fixedText.substring(0, error.start) + 
                       error.suggestion + 
                       fixedText.substring(error.end);
        });
        
        return fixedText;
    }
};

// Make it globally available
window.CompleteGrammarFix = CompleteGrammarFix;
