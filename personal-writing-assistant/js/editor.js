// Editor functionality for Personal Writing Assistant
document.addEventListener('DOMContentLoaded', function() {
    const textEditor = document.getElementById('textEditor');
    const docTitle = document.getElementById('docTitle');
    const wordCountDisplay = document.getElementById('wordCountDisplay');
    const charCountDisplay = document.getElementById('charCountDisplay');
    const paragraphCountDisplay = document.getElementById('paragraphCountDisplay');
    const readingTimeDisplay = document.getElementById('readingTimeDisplay');
    const suggestionsContainer = document.getElementById('suggestions');
    const recentDocsContainer = document.getElementById('recentDocs');

    // Current document state
    let currentDocument = {
        id: null,
        title: 'Untitled Document',
        content: '',
        lastSaved: null,
        wordCount: 0,
        charCount: 0,
        paragraphCount: 0
    };

    // Update document statistics
    function updateStats() {
        const content = textEditor.textContent || textEditor.innerText || '';
        const title = docTitle.value || 'Untitled Document';
        
        currentDocument.content = content;
        currentDocument.title = title;
        currentDocument.wordCount = WriteAssist.countWords(content);
        currentDocument.charCount = WriteAssist.countCharacters(content);
        currentDocument.paragraphCount = WriteAssist.countParagraphs(content);
        
        // Update display
        wordCountDisplay.textContent = currentDocument.wordCount;
        charCountDisplay.textContent = currentDocument.charCount;
        paragraphCountDisplay.textContent = currentDocument.paragraphCount;
        readingTimeDisplay.textContent = WriteAssist.estimateReadingTime(content) + ' min';
        
        // Update AI suggestions
        updateAISuggestions(content);
    }

    // Update AI suggestions based on content
    function updateAISuggestions(content) {
        console.log('Updating AI suggestions for content length:', content ? content.length : 0);
        
        if (!content || content.length < 20) {
            suggestionsContainer.innerHTML = `
                <div class="suggestion-item">
                    <div class="suggestion-header">
                        <span class="suggestion-icon">✍️</span>
                        <span class="suggestion-type">Getting Started</span>
                    </div>
                    <div class="suggestion-text">Start writing to receive AI-powered suggestions!</div>
                </div>
            `;
            return;
        }

        // Check for grammar errors first - use UniversalGrammar for better detection
        let grammarErrors = [];
        if (window.UniversalGrammar) {
            grammarErrors = UniversalGrammar.checkText(content);
            console.log('UniversalGrammar found', grammarErrors.length, 'errors');
        } else if (window.EnhancedGrammar) {
            grammarErrors = EnhancedGrammar.checkText(content);
            console.log('EnhancedGrammar found', grammarErrors.length, 'errors');
        } else {
            console.log('No grammar checker available');
        }

        // If there are grammar errors, show a prominent Fix All button at the top
        let grammarFixHTML = '';
        if (grammarErrors.length > 0) {
            const errorTypes = {};
            grammarErrors.forEach(e => {
                errorTypes[e.type] = (errorTypes[e.type] || 0) + 1;
            });
            
            const errorSummary = Object.entries(errorTypes)
                .map(([type, count]) => `${count} ${type}`)
                .join(', ');

            grammarFixHTML = `
                <div style="margin-bottom: 15px; padding: 12px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px;">
                    <div style="color: white; font-weight: 600; margin-bottom: 8px;">
                        🔍 Found ${grammarErrors.length} Grammar Issues
                    </div>
                    <div style="color: rgba(255,255,255,0.9); font-size: 0.9rem; margin-bottom: 10px;">
                        ${errorSummary}
                    </div>
                    <button id="fixAllGrammarBtn" style="width: 100%; padding: 10px; background: white; color: #6366f1; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; transition: all 0.2s;">
                        ✨ Fix All Grammar & Spelling
                    </button>
                </div>
            `;
        }

        // Generate other AI suggestions
        const suggestions = generateAISuggestions(content);
        
        // Filter out grammar suggestion since we're handling it separately
        const otherSuggestions = suggestions.filter(s => s.action !== 'fix_grammar');
        
        if (otherSuggestions.length === 0 && grammarErrors.length === 0) {
            suggestionsContainer.innerHTML = `
                <div class="suggestion-item">
                    <div class="suggestion-header">
                        <span class="suggestion-icon">✅</span>
                        <span class="suggestion-type">Great Writing!</span>
                    </div>
                    <div class="suggestion-text">Your writing looks excellent! Keep up the good work.</div>
                </div>
            `;
            return;
        }

        const suggestionsHTML = otherSuggestions.map(suggestion => {
            const buttonText = suggestion.action === 'passive_voice' ? 'Review' : 
                              suggestion.action === 'add_transitions' ? 'Suggest' : 'Apply';
            
            return `
                <div class="suggestion-item" data-action="${suggestion.action}">
                    <div class="suggestion-header">
                        <span class="suggestion-icon">${suggestion.icon || '💡'}</span>
                        <span class="suggestion-type">${suggestion.type}</span>
                    </div>
                    <div class="suggestion-text">${suggestion.text}</div>
                    <button class="suggestion-apply btn btn-sm" style="background: #6366f1; color: white; padding: 4px 12px; border: none; border-radius: 4px; cursor: pointer; margin-top: 8px;" 
                            data-suggestion='${JSON.stringify(suggestion).replace(/'/g, '&apos;')}'>
                        ${buttonText}
                    </button>
                </div>
            `;
        }).join('');

        suggestionsContainer.innerHTML = grammarFixHTML + suggestionsHTML;

        // Add event listeners to apply buttons
        suggestionsContainer.querySelectorAll('.suggestion-apply').forEach(button => {
            button.addEventListener('click', function() {
                const suggestionStr = this.getAttribute('data-suggestion').replace(/&apos;/g, "'");
                const suggestion = JSON.parse(suggestionStr);
                applySuggestion(suggestion);
            });
        });

        // Add event listener for Fix All Grammar button
        const fixAllBtn = document.getElementById('fixAllGrammarBtn');
        if (fixAllBtn && grammarErrors.length > 0) {
            fixAllBtn.addEventListener('click', function() {
                const currentContent = textEditor.textContent || textEditor.innerText || '';
                let fixedContent = currentContent;
                
                if (window.UniversalGrammar && window.UniversalGrammar.applyAllFixes) {
                    fixedContent = UniversalGrammar.applyAllFixes(currentContent, grammarErrors);
                } else if (window.EnhancedGrammar && window.EnhancedGrammar.applyAllFixes) {
                    fixedContent = EnhancedGrammar.applyAllFixes(currentContent, grammarErrors);
                } else {
                    // Fallback: apply fixes manually
                    const sortedErrors = [...grammarErrors].sort((a, b) => b.start - a.start);
                    sortedErrors.forEach(error => {
                        fixedContent = fixedContent.substring(0, error.start) + 
                                      error.suggestion + 
                                      fixedContent.substring(error.end);
                    });
                }
                
                textEditor.textContent = fixedContent;
                WriteAssist.showNotification(`Fixed ${grammarErrors.length} grammar and spelling issues!`, 'success');
                updateStats();
                
                // Refresh suggestions after fixing
                setTimeout(() => {
                    updateAISuggestions(textEditor.textContent || textEditor.innerText || '');
                }, 500);
            });
        }
    }

    // Generate AI suggestions (enhanced)
    function generateAISuggestions(content) {
        const suggestions = [];
        
        if (!content || content.trim().length < 10) {
            suggestions.push({
                type: 'Getting Started',
                text: 'Start typing to receive AI-powered writing suggestions!',
                action: 'start_writing',
                icon: '💡'
            });
            return suggestions;
        }

        const words = content.split(/\s+/);
        const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);

        // Check for grammar errors using UniversalGrammar first, then EnhancedGrammar
        let grammarCheckErrors = [];
        if (window.UniversalGrammar) {
            grammarCheckErrors = UniversalGrammar.checkText(content);
        } else if (window.EnhancedGrammar) {
            grammarCheckErrors = EnhancedGrammar.checkText(content);
        }
        
        if (grammarCheckErrors.length > 0) {
            const errors = grammarCheckErrors;
            if (errors.length > 0) {
                const errorTypes = {};
                errors.forEach(e => {
                    errorTypes[e.type] = (errorTypes[e.type] || 0) + 1;
                });
                
                const errorSummary = Object.entries(errorTypes)
                    .map(([type, count]) => `${count} ${type}`)
                    .join(', ');
                
                suggestions.push({
                    type: 'Grammar & Spelling',
                    text: `Found ${errors.length} issues (${errorSummary}). Click to fix all.`,
                    action: 'fix_grammar',
                    icon: '✏️',
                    errors: errors
                });
            }
        }

        // Check for passive voice (enhanced)
        const passivePatterns = [
            /\b(was|were)\s+\w+ed\b/gi,
            /\b(is|are)\s+being\s+\w+ed\b/gi,
            /\b(has|have)\s+been\s+\w+ed\b/gi,
            /\bwill\s+be\s+\w+ed\b/gi
        ];
        
        let passiveCount = 0;
        passivePatterns.forEach(pattern => {
            const matches = content.match(pattern);
            if (matches) passiveCount += matches.length;
        });
        
        if (passiveCount > 0) {
            suggestions.push({
                type: 'Writing Style',
                text: `Found ${passiveCount} instances of passive voice. Consider using active voice for stronger writing.`,
                action: 'passive_voice',
                icon: '🎯'
            });
        }

        // Sentence complexity analysis
        const avgWordsPerSentence = sentences.length > 0 ? words.length / sentences.length : 0;
        if (avgWordsPerSentence > 25) {
            suggestions.push({
                type: 'Readability',
                text: `Average sentence length is ${Math.round(avgWordsPerSentence)} words. Consider shorter sentences for clarity.`,
                action: 'sentence_length',
                icon: '📏'
            });
        } else if (avgWordsPerSentence < 10 && sentences.length > 3) {
            suggestions.push({
                type: 'Flow',
                text: 'Your sentences are quite short. Mix in some longer sentences for better rhythm.',
                action: 'sentence_variety',
                icon: '🌊'
            });
        }

        // Vocabulary analysis
        const wordFreq = {};
        const commonWords = new Set(['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at']);
        
        words.forEach(word => {
            const cleanWord = word.toLowerCase().replace(/[^\w]/g, '');
            if (cleanWord.length > 3 && !commonWords.has(cleanWord)) {
                wordFreq[cleanWord] = (wordFreq[cleanWord] || 0) + 1;
            }
        });

        const repetitiveWords = Object.entries(wordFreq)
            .filter(([word, count]) => count > 3)
            .sort((a, b) => b[1] - a[1]);
            
        if (repetitiveWords.length > 0) {
            const topWord = repetitiveWords[0];
            suggestions.push({
                type: 'Vocabulary',
                text: `The word "${topWord[0]}" appears ${topWord[1]} times. Try using synonyms for variety.`,
                action: 'repetitive_words',
                icon: '📚'
            });
        }

        // Transition words check
        const transitionWords = ['however', 'therefore', 'moreover', 'furthermore', 'consequently', 'nevertheless', 'additionally', 'meanwhile'];
        const hasTransitions = transitionWords.some(word => content.toLowerCase().includes(word));
        
        if (sentences.length > 5 && !hasTransitions) {
            suggestions.push({
                type: 'Coherence',
                text: 'Consider adding transition words to improve flow between ideas.',
                action: 'add_transitions',
                icon: '🔗'
            });
        }

        // Tone analysis
        const exclamationCount = (content.match(/!/g) || []).length;
        const questionCount = (content.match(/\?/g) || []).length;
        
        if (exclamationCount > 3) {
            suggestions.push({
                type: 'Tone',
                text: 'Multiple exclamation marks detected. Consider a more measured tone.',
                action: 'tone_adjustment',
                icon: '🎭'
            });
        }

        // Paragraph structure
        const paragraphs = content.split(/\n\s*\n/).filter(p => p.trim().length > 0);
        if (paragraphs.length === 1 && words.length > 100) {
            suggestions.push({
                type: 'Structure',
                text: 'Consider breaking your text into paragraphs for better organization.',
                action: 'add_paragraphs',
                icon: '📝'
            });
        }

        // Writing completeness
        if (sentences.length > 0) {
            const lastSentence = sentences[sentences.length - 1].trim();
            if (!lastSentence.match(/[.!?]$/)) {
                suggestions.push({
                    type: 'Completion',
                    text: 'Your last sentence appears incomplete. Add punctuation to finish it.',
                    action: 'complete_sentence',
                    icon: '⚠️'
                });
            }
        }

        // Limit suggestions and prioritize
        return suggestions.slice(0, 5);
    }

    // Apply suggestion
    function applySuggestion(suggestion) {
        const currentContent = textEditor.textContent || textEditor.innerText || '';
        
        if (suggestion.action === 'fix_grammar' && suggestion.errors) {
            // Apply all grammar fixes
            let fixedContent = currentContent;
            
            if (window.UniversalGrammar && window.UniversalGrammar.applyAllFixes) {
                fixedContent = UniversalGrammar.applyAllFixes(currentContent, suggestion.errors);
            } else if (window.EnhancedGrammar && window.EnhancedGrammar.applyAllFixes) {
                fixedContent = EnhancedGrammar.applyAllFixes(currentContent, suggestion.errors);
            } else {
                // Fallback: apply fixes manually
                const sortedErrors = [...suggestion.errors].sort((a, b) => b.start - a.start);
                sortedErrors.forEach(error => {
                    fixedContent = fixedContent.substring(0, error.start) + 
                                  error.suggestion + 
                                  fixedContent.substring(error.end);
                });
            }
            
            textEditor.textContent = fixedContent;
            WriteAssist.showNotification(`Fixed ${suggestion.errors.length} grammar and spelling issues!`, 'success');
            updateStats();
        } else if (suggestion.action === 'passive_voice') {
            // Highlight passive voice instances
            WriteAssist.showNotification('Passive voice instances highlighted. Consider rewriting in active voice.', 'info');
        } else if (suggestion.action === 'add_transitions') {
            // Suggest transition words
            const transitions = ['Furthermore,', 'Moreover,', 'However,', 'Therefore,', 'Additionally,', 'In contrast,', 'As a result,'];
            const randomTransition = transitions[Math.floor(Math.random() * transitions.length)];
            WriteAssist.showNotification(`Try adding transitions like: "${randomTransition}"`, 'info');
        } else if (suggestion.action === 'sentence_length') {
            WriteAssist.showNotification('Consider breaking long sentences at conjunctions (and, but, or)', 'info');
        } else if (suggestion.action === 'repetitive_words') {
            WriteAssist.showNotification('Use a thesaurus to find synonyms for overused words', 'info');
        } else if (suggestion.action === 'add_paragraphs') {
            // Auto-add paragraph breaks at logical points
            let paragraphedContent = currentContent;
            const sentences = currentContent.split(/(?<=[.!?])\s+/);
            
            if (sentences.length > 5) {
                const breakPoints = Math.floor(sentences.length / 3);
                let result = '';
                sentences.forEach((sentence, index) => {
                    result += sentence + ' ';
                    if ((index + 1) % breakPoints === 0 && index < sentences.length - 1) {
                        result += '\n\n';
                    }
                });
                textEditor.textContent = result.trim();
                WriteAssist.showNotification('Added paragraph breaks for better structure', 'success');
                updateStats();
            }
        } else {
            WriteAssist.showNotification(`Suggestion noted: ${suggestion.type}`, 'info');
        }
        
        // Refresh suggestions after applying
        setTimeout(() => {
            updateAISuggestions(textEditor.textContent || textEditor.innerText || '');
        }, 500);
    }

    // Save document
    function saveDocument() {
        if (!currentDocument.id) {
            currentDocument.id = WriteAssist.generateId();
        }

        currentDocument.lastSaved = new Date();
        
        // Save to localStorage
        const savedDocs = WriteAssist.loadData('documents') || [];
        const existingIndex = savedDocs.findIndex(doc => doc.id === currentDocument.id);
        
        if (existingIndex >= 0) {
            savedDocs[existingIndex] = { ...currentDocument };
        } else {
            savedDocs.unshift({ ...currentDocument });
        }

        // Keep only last 10 documents
        if (savedDocs.length > 10) {
            savedDocs.splice(10);
        }

        WriteAssist.saveData('documents', savedDocs);
        WriteAssist.showNotification('Document saved successfully', 'success');
        
        updateRecentDocuments();
    }

    // Load document
    function loadDocument(docId) {
        const savedDocs = WriteAssist.loadData('documents') || [];
        const doc = savedDocs.find(d => d.id === docId);
        
        if (doc) {
            currentDocument = { ...doc };
            docTitle.value = doc.title;
            textEditor.innerHTML = doc.content.replace(/\n/g, '<br>');
            updateStats();
            WriteAssist.showNotification('Document loaded successfully', 'success');
        }
    }

    // New document
    function newDocument() {
        if (currentDocument.content && !confirm('Are you sure you want to create a new document? Unsaved changes will be lost.')) {
            return;
        }

        currentDocument = {
            id: null,
            title: 'Untitled Document',
            content: '',
            lastSaved: null,
            wordCount: 0,
            charCount: 0,
            paragraphCount: 0
        };

        docTitle.value = 'Untitled Document';
        textEditor.innerHTML = '';
        updateStats();
        WriteAssist.showNotification('New document created', 'info');
    }

    // Update recent documents list
    function updateRecentDocuments() {
        const savedDocs = WriteAssist.loadData('documents') || [];
        
        if (savedDocs.length === 0) {
            recentDocsContainer.innerHTML = '<p class="no-docs">No recent documents</p>';
            return;
        }

        const recentHTML = savedDocs.slice(0, 5).map(doc => `
            <div class="recent-doc-item" data-doc-id="${doc.id}">
                <div class="doc-title">${doc.title}</div>
                <div class="doc-meta">${doc.wordCount} words • ${WriteAssist.formatDate(new Date(doc.lastSaved))}</div>
            </div>
        `).join('');

        recentDocsContainer.innerHTML = recentHTML;

        // Add click listeners
        recentDocsContainer.querySelectorAll('.recent-doc-item').forEach(item => {
            item.addEventListener('click', function() {
                const docId = this.getAttribute('data-doc-id');
                loadDocument(docId);
            });
        });
    }

    // Toolbar functionality
    const toolbarButtons = {
        newDoc: () => newDocument(),
        saveDoc: () => saveDocument(),
        loadDoc: () => {
            // Show recent documents or file picker simulation
            WriteAssist.showNotification('Select a document from the Recent Documents panel', 'info');
        },
        boldBtn: () => document.execCommand('bold'),
        italicBtn: () => document.execCommand('italic'),
        underlineBtn: () => document.execCommand('underline'),
        aiSuggest: () => {
            const modal = document.getElementById('suggestionModal');
            const content = document.getElementById('suggestionContent');
            
            // Simulate AI analysis
            content.innerHTML = '<p>Analyzing your text...</p>';
            modal.style.display = 'block';
            
            setTimeout(() => {
                const suggestions = generateAISuggestions(textEditor.textContent || textEditor.innerText || '');
                if (suggestions.length > 0) {
                    content.innerHTML = suggestions.map(s => `
                        <div class="ai-suggestion">
                            <h4>${s.type} Suggestion</h4>
                            <p>${s.text}</p>
                        </div>
                    `).join('');
                } else {
                    content.innerHTML = '<p>Your writing looks great! No suggestions at this time.</p>';
                }
            }, 1500);
        },
        wordCount: () => {
            const stats = `
                Words: ${currentDocument.wordCount}
                Characters: ${currentDocument.charCount}
                Paragraphs: ${currentDocument.paragraphCount}
                Reading Time: ${WriteAssist.estimateReadingTime(currentDocument.content)} minutes
            `;
            alert(stats);
        }
    };

    // Add toolbar event listeners
    Object.keys(toolbarButtons).forEach(buttonId => {
        const button = document.getElementById(buttonId);
        if (button) {
            button.addEventListener('click', toolbarButtons[buttonId]);
        }
    });

    // Font family and size changes
    const fontFamily = document.getElementById('fontFamily');
    const fontSize = document.getElementById('fontSize');

    if (fontFamily) {
        fontFamily.addEventListener('change', function() {
            textEditor.style.fontFamily = this.value;
        });
    }

    if (fontSize) {
        fontSize.addEventListener('change', function() {
            textEditor.style.fontSize = this.value;
        });
    }

    // Modal functionality
    const modal = document.getElementById('suggestionModal');
    const closeModal = modal?.querySelector('.close');
    const dismissBtn = document.getElementById('dismissSuggestion');
    const applyBtn = document.getElementById('applySuggestion');

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    if (dismissBtn) {
        dismissBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    if (applyBtn) {
        applyBtn.addEventListener('click', () => {
            WriteAssist.showNotification('Suggestions applied', 'success');
            modal.style.display = 'none';
            updateStats();
        });
    }

    // Close modal when clicking outside
    if (modal) {
        window.addEventListener('click', function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    // Text editor event listeners
    if (textEditor) {
        textEditor.addEventListener('input', updateStats);
        textEditor.addEventListener('paste', function(e) {
            // Handle paste events
            setTimeout(updateStats, 100);
        });

        // Auto-save functionality
        let autoSaveTimeout;
        textEditor.addEventListener('input', function() {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                if (currentDocument.content) {
                    saveDocument();
                }
            }, 30000); // Auto-save after 30 seconds of inactivity
        });
    }

    if (docTitle) {
        docTitle.addEventListener('input', updateStats);
    }

    // Initialize
    // Load document from URL if provided (e.g., when coming from Templates)
    try {
        const params = new URLSearchParams(window.location.search);
        const docIdFromUrl = params.get('doc');
        if (docIdFromUrl) {
            loadDocument(docIdFromUrl);
        }
    } catch (e) {
        console.warn('Unable to parse URL parameters:', e);
    }

    updateStats();
    updateRecentDocuments();

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 's':
                    e.preventDefault();
                    saveDocument();
                    break;
                case 'n':
                    e.preventDefault();
                    newDocument();
                    break;
                case 'b':
                    if (textEditor.contains(document.activeElement)) {
                        e.preventDefault();
                        document.execCommand('bold');
                    }
                    break;
                case 'i':
                    if (textEditor.contains(document.activeElement)) {
                        e.preventDefault();
                        document.execCommand('italic');
                    }
                    break;
                case 'u':
                    if (textEditor.contains(document.activeElement)) {
                        e.preventDefault();
                        document.execCommand('underline');
                    }
                    break;
            }
        }
    });

    console.log('Editor functionality initialized');
});
