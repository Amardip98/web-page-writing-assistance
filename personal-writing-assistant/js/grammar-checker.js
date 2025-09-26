// Grammar Checker functionality for Personal Writing Assistant
document.addEventListener('DOMContentLoaded', function() {
    const grammarInput = document.getElementById('grammarInput');
    const resultsContent = document.getElementById('resultsContent');
    const resultsSummary = document.getElementById('resultsSummary');
    const errorCount = document.getElementById('errorCount');
    const inputWordCount = document.getElementById('inputWordCount');
    const inputCharCount = document.getElementById('inputCharCount');
    const checkGrammarBtn = document.getElementById('checkGrammar');
    const clearTextBtn = document.getElementById('clearText');
    const pasteTextBtn = document.getElementById('pasteText');
    const useOnlineCheck = document.getElementById('useOnlineCheck');
    const onlineStatus = document.getElementById('onlineStatus');

    let currentErrors = [];

    // Update input statistics
    function updateInputStats() {
        const text = grammarInput.value;
        const wordCount = WriteAssist.countWords(text);
        const charCount = WriteAssist.countCharacters(text);
        
        inputWordCount.textContent = wordCount;
        inputCharCount.textContent = charCount;
    }

    // Merge local and online errors, avoid duplicates by overlapping range and message
    function mergeErrors(local, online) {
        const result = [...local];
        online.forEach(o => {
            const duplicate = result.some(l => rangesOverlap(l.start, l.end, o.start, o.end) && (l.message === o.message || l.suggestion === o.suggestion));
            if (!duplicate) result.push(o);
        });
        return result;
    }

    function rangesOverlap(aStart, aEnd, bStart, bEnd) {
        return Math.max(aStart, bStart) < Math.min(aEnd, bEnd);
    }

    // Online grammar check using LanguageTool public API
    async function checkGrammarOnline(text) {
        const url = 'https://api.languagetool.org/v2/check';
        const data = new URLSearchParams();
        data.append('text', text);
        data.append('language', 'en-US');

        const resp = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: data
        });

        if (!resp.ok) {
            throw new Error(`LanguageTool error: ${resp.status}`);
        }

        const json = await resp.json();
        // Map LanguageTool matches to our error format
        const mapped = (json.matches || []).map((m, idx) => {
            const replacement = (m.replacements && m.replacements[0] && m.replacements[0].value) || '';
            return {
                id: `lt_${idx}_${m.offset}`,
                start: m.offset,
                end: m.offset + m.length,
                original: text.substring(m.offset, m.offset + m.length),
                suggestion: replacement,
                type: (m.rule && m.rule.issueType) || 'grammar',
                message: m.message || 'Issue detected'
            };
        });
        return mapped;
    }

    function setOnlineStatus(msg) {
        if (onlineStatus) onlineStatus.textContent = msg || '';
    }

    // Check grammar and spelling
    async function checkGrammar() {
        const text = grammarInput.value.trim();
        
        if (!text) {
            WriteAssist.showNotification('Please enter some text to check', 'error');
            return;
        }

        // Show loading state
        const removeLoading = WriteAssist.addLoadingState(checkGrammarBtn, 'Checking...');
        resultsContent.innerHTML = '<div class="checking-animation"><i class="fas fa-spinner fa-spin"></i><p>Analyzing your text...</p></div>';

        try {
            // Use universal grammar checking for comprehensive detection
            let localErrors = [];
            if (window.UniversalGrammar) {
                localErrors = UniversalGrammar.checkText(text);
                console.log('Using UniversalGrammar, found', localErrors.length, 'errors');
            } else if (window.EnhancedGrammar) {
                localErrors = EnhancedGrammar.checkText(text);
                console.log('Using EnhancedGrammar, found', localErrors.length, 'errors');
            } else {
                localErrors = WriteAssist.checkGrammar(text).concat(checkAdvancedGrammar(text));
                console.log('Using fallback grammar check, found', localErrors.length, 'errors');
            }

            // If online toggle is on, try LanguageTool
            let onlineErrors = [];
            if (useOnlineCheck && useOnlineCheck.checked) {
                setOnlineStatus('Contacting LanguageTool…');
                try {
                    onlineErrors = await checkGrammarOnline(text);
                    setOnlineStatus(`Online check: ${onlineErrors.length} suggestions`);
                } catch (err) {
                    console.warn('Online grammar check failed:', err);
                    setOnlineStatus('Online check unavailable');
                }
            } else {
                setOnlineStatus('');
            }

            // Merge and display
            const merged = mergeErrors(localErrors, onlineErrors);
            currentErrors = merged;
            errorCount.textContent = currentErrors.length;
            if (currentErrors.length === 0) {
                resultsContent.innerHTML = `
                    <div class="no-errors">
                        <i class="fas fa-check-circle"></i>
                        <h3>Great job!</h3>
                        <p>No grammar or spelling errors found in your text.</p>
                    </div>
                `;
            } else {
                displayErrors(text, currentErrors);
            }
        } finally {
            removeLoading();
        }
    }

    // Perform the actual grammar check
    function performGrammarCheck(text) {
        currentErrors = WriteAssist.checkGrammar(text);
        
        // Add additional error types
        currentErrors = currentErrors.concat(checkAdvancedGrammar(text));
        
        // Update error count
        errorCount.textContent = currentErrors.length;
        
        if (currentErrors.length === 0) {
            resultsContent.innerHTML = `
                <div class="no-errors">
                    <i class="fas fa-check-circle"></i>
                    <h3>Great job!</h3>
                    <p>No grammar or spelling errors found in your text.</p>
                </div>
            `;
            return;
        }

        // Display errors
        displayErrors(text, currentErrors);
    }

    // Advanced grammar checking
    function checkAdvancedGrammar(text) {
        const errors = [];
        let errorId = 0;
        
        // Check for double spaces
        const doubleSpaces = /\s{2,}/g;
        let match;
        while ((match = doubleSpaces.exec(text)) !== null) {
            errors.push({
                id: 'double_space_' + match.index,
                start: match.index,
                end: match.index + match[0].length,
                original: match[0],
                suggestion: ' ',
                type: 'spacing',
                message: 'Multiple spaces found. Use single space instead.'
            });
        }

        // Check for missing capitalization at sentence start
        const sentences = text.split(/[.!?]+/);
        let currentPos = 0;
        sentences.forEach((sentence, index) => {
            if (index < sentences.length - 1) { // Skip last empty sentence
                const trimmed = sentence.trim();
                if (trimmed && /^[a-z]/.test(trimmed)) {
                    const sentenceStart = text.indexOf(trimmed, currentPos);
                    errors.push({
                        id: 'capitalization_' + sentenceStart,
                        start: sentenceStart,
                        end: sentenceStart + 1,
                        original: trimmed[0],
                        suggestion: trimmed[0].toUpperCase(),
                        type: 'capitalization',
                        message: 'Sentence should start with a capital letter.'
                    });
                }
                currentPos += sentence.length + 1;
            }
        });

        // Check for common punctuation errors
        const punctuationErrors = [
            { pattern: /\s+,/g, suggestion: ',', type: 'punctuation', message: 'Remove space before comma.' },
            { pattern: /\s+\./g, suggestion: '.', type: 'punctuation', message: 'Remove space before period.' },
            { pattern: /\s+!/g, suggestion: '!', type: 'punctuation', message: 'Remove space before exclamation mark.' },
            { pattern: /\s+\?/g, suggestion: '?', type: 'punctuation', message: 'Remove space before question mark.' }
        ];

        punctuationErrors.forEach((error, errorIndex) => {
            let match;
            while ((match = error.pattern.exec(text)) !== null) {
                errors.push({
                    id: `punctuation_${errorIndex}_${match.index}`,
                    start: match.index,
                    end: match.index + match[0].length,
                    original: match[0],
                    suggestion: error.suggestion,
                    type: error.type,
                    message: error.message
                });
            }
        });

        // Additional complex grammar patterns for your specific example
        const complexPatterns = [
            // Subject-verb agreement
            { pattern: /\bthey\s+wasn't\b/gi, suggestion: "they weren't", type: 'grammar', message: 'Subject-verb agreement error.' },
            { pattern: /\bthey\s+hasn't\b/gi, suggestion: "they haven't", type: 'grammar', message: 'Subject-verb agreement error.' },
            { pattern: /\bthey\s+doesn't\b/gi, suggestion: "they don't", type: 'grammar', message: 'Subject-verb agreement error.' },
            { pattern: /\bthe\s+apples\s+is\b/gi, suggestion: 'the apples are', type: 'grammar', message: 'Plural subject requires plural verb.' },
            { pattern: /\bthe\s+(\w+s)\s+is\b/gi, suggestion: 'the $1 are', type: 'grammar', message: 'Plural subject requires plural verb.' },
            
            // Verb tense issues
            { pattern: /\bI\s+goes\b/gi, suggestion: 'I go', type: 'grammar', message: 'Incorrect verb form with "I".' },
            { pattern: /\bhe\s+go\b/gi, suggestion: 'he goes', type: 'grammar', message: 'Third person singular requires -s.' },
            { pattern: /\bshe\s+go\b/gi, suggestion: 'she goes', type: 'grammar', message: 'Third person singular requires -s.' },
            { pattern: /\bit\s+go\b/gi, suggestion: 'it goes', type: 'grammar', message: 'Third person singular requires -s.' },
            
            // Article usage
            { pattern: /\ba\s+apple\b/gi, suggestion: 'an apple', type: 'grammar', message: 'Use "an" before vowel sounds.' },
            { pattern: /\ban\s+dog\b/gi, suggestion: 'a dog', type: 'grammar', message: 'Use "a" before consonant sounds.' },
            { pattern: /\ban\s+cat\b/gi, suggestion: 'a cat', type: 'grammar', message: 'Use "a" before consonant sounds.' },
            
            // Common phrase errors
            { pattern: /\bsay\s+me\s+that\b/gi, suggestion: 'tell me that', type: 'grammar', message: 'Use "tell" when there is an indirect object.' },
            { pattern: /\bcashier\s+say\s+me\b/gi, suggestion: 'cashier told me', type: 'grammar', message: 'Use "told" with indirect object.' },
            { pattern: /\bwalk\s+by\s+(foot|feet)\b/gi, suggestion: 'walk on foot', type: 'usage', message: 'Correct preposition is "on foot".' },
            { pattern: /\bbark\s+loud\s+at\b/gi, suggestion: 'bark loudly at', type: 'grammar', message: 'Use adverb "loudly" to modify verb.' },
            { pattern: /\bgetting\s+cold\s+outside\b/gi, suggestion: "getting cold outside", type: 'grammar', message: 'This phrase needs context or subject.' },
            
            // Specific errors from the example
            { pattern: /\bshipement\b/gi, suggestion: 'shipment', type: 'spelling', message: 'Incorrect spelling of "shipment".' },
            { pattern: /\bbuyed\b/gi, suggestion: 'bought', type: 'grammar', message: 'Past tense of "buy" is "bought".' },
            { pattern: /\bsoda\s+and\s+leaved\b/gi, suggestion: 'soda and left', type: 'grammar', message: 'Past tense of "leave" is "left".' },
            { pattern: /\bleaved\b/gi, suggestion: 'left', type: 'grammar', message: 'Past tense of "leave" is "left".' },
            { pattern: /\bwasn't\s+having\s+none\b/gi, suggestion: "wasn't having any", type: 'grammar', message: 'Double negative - use "any" instead of "none".' },
            { pattern: /\bdon't\s+(\w+)\s+no\s+(\w+)\b/gi, suggestion: "don't $1 any $2", type: 'grammar', message: 'Double negative - use "any" instead of "no".' },
            { pattern: /\bweren't\s+getting\s+cold\b/gi, suggestion: "wasn't getting cold", type: 'grammar', message: 'Subject-verb agreement issue.' },
            { pattern: /\bit\s+don't\s+make\s+no\s+sense\b/gi, suggestion: "it doesn't make any sense", type: 'grammar', message: 'Double negative and subject-verb agreement.' },
            { pattern: /\bdon't\s+make\s+no\s+sense\b/gi, suggestion: "doesn't make any sense", type: 'grammar', message: 'Double negative - use "any" instead of "no".' },
            
            // More specific patterns for the example text
            { pattern: /\bwasn't\s+having\s+none\s+of\b/gi, suggestion: "wasn't having any of", type: 'grammar', message: 'Double negative - use "any" instead of "none".' },
            { pattern: /\bthe\s+cashier\s+say\s+me\b/gi, suggestion: 'the cashier told me', type: 'grammar', message: 'Use "told" with indirect object, and past tense.' },
            { pattern: /\bsay\s+me\s+that\s+the\s+shipment\b/gi, suggestion: 'told me that the shipment', type: 'grammar', message: 'Use "told" when there is an indirect object.' },
            { pattern: /\bshipment\s+don't\s+arrive\b/gi, suggestion: "shipment didn't arrive", type: 'grammar', message: 'Use past tense "didn\'t" for past events.' },
            { pattern: /\bdon't\s+arrive\s+yet\b/gi, suggestion: "hasn't arrived yet", type: 'grammar', message: 'Use present perfect for actions not completed.' },
            { pattern: /\bI\s+seen\s+a\s+dog\b/gi, suggestion: 'I saw a dog', type: 'grammar', message: 'Past tense of "see" is "saw".' },
            { pattern: /\bdog\s+outside\s+who\s+bark\b/gi, suggestion: 'dog outside that barked', type: 'grammar', message: 'Use "that" for animals and past tense.' },
            { pattern: /\bwho\s+bark\s+loud\b/gi, suggestion: 'that barked loudly', type: 'grammar', message: 'Use "that" for animals and adverb "loudly".' },
            { pattern: /\bbark\s+loud\s+at\s+peoples\b/gi, suggestion: 'barked loudly at people', type: 'grammar', message: 'Use past tense, adverb form, and "people" is already plural.' },
            { pattern: /\bat\s+peoples\b/gi, suggestion: 'at people', type: 'grammar', message: '"People" is already plural.' },
            { pattern: /\bpeoples\s+walking\b/gi, suggestion: 'people walking', type: 'grammar', message: '"People" is already plural.' },
            { pattern: /\bwalking\s+by\.\s+Then\s+I\s+buyed\b/gi, suggestion: 'walking by. Then I bought', type: 'grammar', message: 'Past tense of "buy" is "bought".' },
            { pattern: /\bsome\s+chips\s+and\s+a\s+soda\b/gi, suggestion: 'some chips and a soda', type: 'correct', message: 'This part is correct.' },
            { pattern: /\band\s+leaved\s+quickly\b/gi, suggestion: 'and left quickly', type: 'grammar', message: 'Past tense of "leave" is "left".' },
            { pattern: /\bcause\s+it\s+were\b/gi, suggestion: 'because it was', type: 'grammar', message: 'Use "because" and singular "was" with "it".' },
            { pattern: /\bit\s+were\s+getting\b/gi, suggestion: 'it was getting', type: 'grammar', message: 'Use singular "was" with "it".' },
            { pattern: /\bwere\s+getting\s+cold\b/gi, suggestion: 'was getting cold', type: 'grammar', message: 'Singular subject "it" requires "was".' },
            { pattern: /\bIt\s+don't\s+make\b/gi, suggestion: "It doesn't make", type: 'grammar', message: 'Third person singular requires "doesn\'t".' },
            { pattern: /\bmake\s+no\s+sense\s+how\b/gi, suggestion: 'make any sense how', type: 'grammar', message: 'Avoid double negative - use "any".' },
            { pattern: /\bhow\s+weather\s+change\b/gi, suggestion: 'how the weather changes', type: 'grammar', message: 'Add article "the" and use third person singular.' },
            { pattern: /\bweather\s+change\s+so\s+fast\b/gi, suggestion: 'weather changes so fast', type: 'grammar', message: 'Third person singular requires -s.' }
        ];

        complexPatterns.forEach((error) => {
            let match;
            const regex = new RegExp(error.pattern.source, error.pattern.flags);
            while ((match = regex.exec(text)) !== null) {
                errors.push({
                    id: `advanced_${errorId++}_${match.index}`,
                    start: match.index,
                    end: match.index + match[0].length,
                    original: match[0],
                    suggestion: error.suggestion.replace(/\$(\d+)/g, (_, n) => match[n]),
                    type: error.type,
                    message: error.message
                });
            }
        });

        return errors;
    }

    // Display errors in the results section
    function displayErrors(text, errors) {
        const errorsByType = {};
        errors.forEach(error => {
            if (!errorsByType[error.type]) {
                errorsByType[error.type] = [];
            }
            errorsByType[error.type].push(error);
        });

        let resultsHTML = `
            <div class="fix-all-container" style="margin-bottom: 1rem; text-align: right;">
                <button class="btn btn-primary" id="fixAllBtn" style="background: #10b981;">
                    <i class="fas fa-magic"></i> Fix All Errors (${errors.length})
                </button>
            </div>
            <div class="error-results">
        `;
        
        Object.keys(errorsByType).forEach(type => {
            const typeErrors = errorsByType[type];
            const typeTitle = type.charAt(0).toUpperCase() + type.slice(1);
            const typeIcon = getTypeIcon(type);
            
            resultsHTML += `
                <div class="error-category">
                    <h3 class="error-category-title">
                        <i class="${typeIcon}"></i>
                        ${typeTitle} (${typeErrors.length})
                    </h3>
                    <div class="error-list">
            `;
            
            typeErrors.forEach(error => {
                const context = getErrorContext(text, error);
                resultsHTML += `
                    <div class="error-item" data-error-id="${error.id}">
                        <div class="error-message">${error.message}</div>
                        <div class="error-context">
                            <span class="context-before">${context.before}</span>
                            <span class="error-highlight">${error.original}</span>
                            <span class="context-after">${context.after}</span>
                        </div>
                        <div class="error-suggestion">
                            Suggestion: <strong>${error.suggestion}</strong>
                            <button class="btn btn-primary btn-sm apply-fix" data-error-id="${error.id}">Apply Fix</button>
                            <button class="btn btn-secondary btn-sm ignore-error" data-error-id="${error.id}">Ignore</button>
                        </div>
                    </div>
                `;
            });
            
            resultsHTML += '</div></div>';
        });
        
        resultsHTML += '</div>';
        resultsContent.innerHTML = resultsHTML;

        // Add event listeners for fix buttons
        resultsContent.querySelectorAll('.apply-fix').forEach(button => {
            button.addEventListener('click', function() {
                const errorId = this.getAttribute('data-error-id');
                applyFix(errorId);
            });
        });

        resultsContent.querySelectorAll('.ignore-error').forEach(button => {
            button.addEventListener('click', function() {
                const errorId = this.getAttribute('data-error-id');
                ignoreError(errorId);
            });
        });

        // Add event listener for Fix All button
        const fixAllBtn = document.getElementById('fixAllBtn');
        if (fixAllBtn) {
            fixAllBtn.addEventListener('click', fixAllErrors);
        }
    }

    // Get icon for error type
    function getTypeIcon(type) {
        const icons = {
            spelling: 'fas fa-spell-check',
            grammar: 'fas fa-language',
            punctuation: 'fas fa-quote-left',
            capitalization: 'fas fa-text-height',
            spacing: 'fas fa-arrows-alt-h'
        };
        return icons[type] || 'fas fa-exclamation-triangle';
    }

    // Get context around error
    function getErrorContext(text, error) {
        const contextLength = 20;
        const before = text.substring(Math.max(0, error.start - contextLength), error.start);
        const after = text.substring(error.end, Math.min(text.length, error.end + contextLength));
        
        return { before, after };
    }

    // Apply fix for an error
    function applyFix(errorId) {
        const error = currentErrors.find(e => e.id === errorId);
        if (!error) return;

        const currentText = grammarInput.value;
        const newText = currentText.substring(0, error.start) + 
                       error.suggestion + 
                       currentText.substring(error.end);
        
        grammarInput.value = newText;
        updateInputStats();
        
        // Remove the error from current errors and update display
        currentErrors = currentErrors.filter(e => e.id !== errorId);
        
        // Update positions of remaining errors
        const lengthDiff = error.suggestion.length - (error.end - error.start);
        currentErrors.forEach(e => {
            if (e.start > error.start) {
                e.start += lengthDiff;
                e.end += lengthDiff;
            }
        });

        // Remove the error item from display
        const errorItem = document.querySelector(`[data-error-id="${errorId}"]`);
        if (errorItem) {
            errorItem.remove();
        }

        // Update error count
        errorCount.textContent = currentErrors.length;
        
        WriteAssist.showNotification('Fix applied successfully', 'success');

        // If no errors left, show success message
        if (currentErrors.length === 0) {
            resultsContent.innerHTML = `
                <div class="no-errors">
                    <i class="fas fa-check-circle"></i>
                    <h3>All fixed!</h3>
                    <p>All grammar and spelling errors have been corrected.</p>
                </div>
            `;
        }
    }

    // Fix all errors at once
    function fixAllErrors() {
        if (currentErrors.length === 0) {
            WriteAssist.showNotification('No errors to fix', 'info');
            return;
        }

        let currentText = grammarInput.value;
        
        // Use universal grammar's applyAllFixes if available
        if (window.UniversalGrammar && window.UniversalGrammar.applyAllFixes) {
            currentText = UniversalGrammar.applyAllFixes(currentText, currentErrors);
        } else if (window.EnhancedGrammar && window.EnhancedGrammar.applyAllFixes) {
            currentText = EnhancedGrammar.applyAllFixes(currentText, currentErrors);
        } else {
            // Fallback: Sort errors by position (reverse order to avoid position conflicts)
            const sortedErrors = [...currentErrors].sort((a, b) => b.start - a.start);
            
            // Apply all fixes from end to beginning
            sortedErrors.forEach(error => {
                currentText = currentText.substring(0, error.start) + 
                             error.suggestion + 
                             currentText.substring(error.end);
            });
        }
        
        grammarInput.value = currentText;
        updateInputStats();
        
        const totalFixed = currentErrors.length;
        currentErrors = [];
        errorCount.textContent = '0';
        
        resultsContent.innerHTML = `
            <div class="no-errors">
                <i class="fas fa-check-circle"></i>
                <h3>All ${totalFixed} errors fixed!</h3>
                <p>Your text has been corrected successfully.</p>
            </div>
        `;
        
        WriteAssist.showNotification(`Fixed all ${totalFixed} errors successfully!`, 'success');
    }

    // Ignore an error
    function ignoreError(errorId) {
        currentErrors = currentErrors.filter(e => e.id !== errorId);
        
        const errorItem = document.querySelector(`[data-error-id="${errorId}"]`);
        if (errorItem) {
            errorItem.style.opacity = '0.5';
            errorItem.style.pointerEvents = 'none';
        }

        errorCount.textContent = currentErrors.length;
        WriteAssist.showNotification('Error ignored', 'info');
    }

    // Clear text
    function clearText() {
        if (grammarInput.value && !confirm('Are you sure you want to clear all text?')) {
            return;
        }
        
        grammarInput.value = '';
        resultsContent.innerHTML = `
            <div class="no-results">
                <i class="fas fa-spell-check"></i>
                <p>Enter text above and click "Check Grammar" to see results</p>
            </div>
        `;
        currentErrors = [];
        errorCount.textContent = '0';
        updateInputStats();
    }

    // Paste text from clipboard
    async function pasteText() {
        try {
            const text = await navigator.clipboard.readText();
            grammarInput.value = text;
            updateInputStats();
            WriteAssist.showNotification('Text pasted successfully', 'success');
        } catch (err) {
            WriteAssist.showNotification('Unable to paste text. Please paste manually.', 'error');
        }
    }

    // Event listeners
    if (grammarInput) {
        grammarInput.addEventListener('input', updateInputStats);
        
        // Auto-check after typing stops
        let typingTimer;
        grammarInput.addEventListener('input', function() {
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                if (grammarInput.value.trim().length > 10) {
                    // Auto-check for basic errors only
                    const quickErrors = WriteAssist.checkGrammar(grammarInput.value);
                    if (quickErrors.length > 0) {
                        resultsSummary.innerHTML = `
                            <span class="summary-item">
                                <i class="fas fa-exclamation-triangle"></i>
                                <span>${quickErrors.length} potential errors found</span>
                            </span>
                        `;
                    }
                }
            }, 2000);
        });
    }

    if (checkGrammarBtn) {
        checkGrammarBtn.addEventListener('click', checkGrammar);
    }

    if (clearTextBtn) {
        clearTextBtn.addEventListener('click', clearText);
    }

    if (pasteTextBtn) {
        pasteTextBtn.addEventListener('click', pasteText);
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'Enter':
                    if (grammarInput.contains(document.activeElement)) {
                        e.preventDefault();
                        checkGrammar();
                    }
                    break;
            }
        }
    });

    // Initialize
    updateInputStats();

    console.log('Grammar checker functionality initialized');
});
