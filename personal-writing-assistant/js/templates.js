// Templates functionality for Personal Writing Assistant
document.addEventListener('DOMContentLoaded', function() {
    const templatesGrid = document.getElementById('templatesGrid');
    const templateSearch = document.getElementById('templateSearch');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const templateModal = document.getElementById('templateModal');
    const modalTitle = document.getElementById('modalTitle');
    const templatePreview = document.getElementById('templatePreview');
    const closePreview = document.getElementById('closePreview');
    const useTemplateFromPreview = document.getElementById('useTemplateFromPreview');

    let currentTemplate = null;
    let allTemplates = [];

    // Template data
    const templateData = {
        'essay': {
            title: 'Academic Essay Template',
            category: 'academic',
            content: `# Essay Title

## Introduction

[Write your introduction here. Start with a hook to grab the reader's attention, provide background information on your topic, and end with a clear thesis statement that outlines your main argument.]

**Thesis Statement:** [Your main argument or position]

## Body Paragraph 1

**Topic Sentence:** [Main point of this paragraph]

[Supporting evidence and analysis. Include specific examples, quotes, or data to support your point. Explain how this evidence supports your thesis.]

**Transition:** [Connect to the next paragraph]

## Body Paragraph 2

**Topic Sentence:** [Main point of this paragraph]

[Supporting evidence and analysis. Include specific examples, quotes, or data to support your point. Explain how this evidence supports your thesis.]

**Transition:** [Connect to the next paragraph]

## Body Paragraph 3

**Topic Sentence:** [Main point of this paragraph]

[Supporting evidence and analysis. Include specific examples, quotes, or data to support your point. Explain how this evidence supports your thesis.]

## Conclusion

[Restate your thesis in different words. Summarize your main points. End with a thought-provoking statement or call to action that leaves a lasting impression on the reader.]

## References

[List your sources here in the appropriate citation style (APA, MLA, Chicago, etc.)]`
        },
        'research': {
            title: 'Research Paper Template',
            category: 'academic',
            content: `# Research Paper Title

**Author:** [Your Name]
**Institution:** [Your Institution]
**Date:** [Date]

## Abstract

[Write a 150-250 word summary of your research. Include the purpose, methods, key findings, and conclusions.]

**Keywords:** [List 3-5 relevant keywords]

## 1. Introduction

### 1.1 Background
[Provide context and background information on your research topic]

### 1.2 Problem Statement
[Clearly state the problem or question your research addresses]

### 1.3 Research Objectives
- [Objective 1]
- [Objective 2]
- [Objective 3]

### 1.4 Hypothesis
[State your research hypothesis if applicable]

## 2. Literature Review

### 2.1 Previous Research
[Review and analyze existing research on your topic]

### 2.2 Research Gap
[Identify what your research adds to the existing knowledge]

## 3. Methodology

### 3.1 Research Design
[Describe your research approach and design]

### 3.2 Data Collection
[Explain how you collected your data]

### 3.3 Data Analysis
[Describe your analysis methods]

## 4. Results

### 4.1 Findings
[Present your research findings clearly and objectively]

### 4.2 Data Analysis
[Analyze and interpret your results]

## 5. Discussion

### 5.1 Interpretation
[Discuss what your results mean]

### 5.2 Implications
[Explain the significance of your findings]

### 5.3 Limitations
[Acknowledge any limitations in your research]

## 6. Conclusion

[Summarize your research and its contributions to the field]

## References

[List all sources cited in your paper using appropriate citation style]

## Appendices

[Include any additional materials, data, or supplementary information]`
        },
        'business-letter': {
            title: 'Business Letter Template',
            category: 'business',
            content: `[Your Name]
[Your Title]
[Your Company]
[Your Address]
[City, State ZIP Code]
[Your Email]
[Your Phone Number]

[Date]

[Recipient's Name]
[Recipient's Title]
[Company Name]
[Company Address]
[City, State ZIP Code]

Dear [Mr./Ms./Dr. Last Name],

**Opening Paragraph:**
[State the purpose of your letter clearly and concisely. Mention how you learned about the opportunity or why you are writing.]

**Body Paragraph(s):**
[Provide detailed information, explanations, or requests. Use specific examples and maintain a professional tone. If you have multiple points, use separate paragraphs for each.]

[Second body paragraph if needed - continue your discussion or provide additional supporting information.]

**Closing Paragraph:**
[Summarize your main points and clearly state what action you want the recipient to take. Provide your contact information and mention any attachments.]

Thank you for your time and consideration. I look forward to hearing from you soon.

Sincerely,

[Your Signature]
[Your Typed Name]
[Your Title]

Enclosures: [List any attachments]`
        },
        'business-report': {
            title: 'Business Report Template',
            category: 'business',
            content: `# Business Report Title

**Prepared by:** [Your Name]
**Department:** [Your Department]
**Date:** [Date]
**Report Period:** [Time Period Covered]

## Executive Summary

[Provide a concise overview of the entire report. Include key findings, conclusions, and recommendations. This should be written last but placed first.]

## Table of Contents

1. Introduction
2. Methodology
3. Findings
4. Analysis
5. Recommendations
6. Conclusion
7. Appendices

## 1. Introduction

### 1.1 Purpose
[Explain why this report was created and what it aims to achieve]

### 1.2 Scope
[Define what is and isn't covered in this report]

### 1.3 Background
[Provide relevant context and background information]

## 2. Methodology

[Describe how you gathered and analyzed the information in this report]

## 3. Findings

### 3.1 Key Finding 1
[Present your findings objectively with supporting data]

### 3.2 Key Finding 2
[Continue with additional findings]

### 3.3 Key Finding 3
[Include charts, graphs, or tables as needed]

## 4. Analysis

### 4.1 Interpretation of Results
[Analyze what the findings mean for the organization]

### 4.2 Trends and Patterns
[Identify any significant trends or patterns]

### 4.3 Challenges and Opportunities
[Highlight key challenges and opportunities identified]

## 5. Recommendations

### 5.1 Immediate Actions
- [Recommendation 1 with timeline]
- [Recommendation 2 with timeline]

### 5.2 Long-term Strategies
- [Strategic recommendation 1]
- [Strategic recommendation 2]

### 5.3 Resource Requirements
[Outline what resources will be needed to implement recommendations]

## 6. Conclusion

[Summarize the key points and emphasize the importance of the recommendations]

## 7. Appendices

### Appendix A: [Supporting Data]
### Appendix B: [Additional Charts/Graphs]
### Appendix C: [Detailed Calculations]`
        },
        'short-story': {
            title: 'Short Story Template',
            category: 'creative',
            content: `# Story Title

## Character Development

**Main Character:**
- Name: [Character Name]
- Age: [Age]
- Occupation: [Job/Role]
- Key Traits: [List 3-4 defining characteristics]
- Goal/Motivation: [What does the character want?]
- Conflict: [What's stopping them?]

**Supporting Characters:**
- [Character 2]: [Brief description and role]
- [Character 3]: [Brief description and role]

## Setting

**Time:** [When does the story take place?]
**Place:** [Where does the story happen?]
**Atmosphere:** [What's the mood/feeling of the setting?]

## Plot Outline

### Opening (Hook)
[Start with an engaging scene that draws the reader in immediately]

### Rising Action
[Build tension and develop the conflict. Show the character facing obstacles]

### Climax
[The turning point - the moment of highest tension or the key decision]

### Falling Action
[The consequences of the climax unfold]

### Resolution
[How does the story end? What has changed?]

---

## Your Story Begins Here:

[Write your opening paragraph here. Start in the middle of action or with compelling dialogue to hook your reader immediately.]

[Continue developing your story, focusing on showing rather than telling. Use vivid descriptions, realistic dialogue, and strong character development.]

[Remember to maintain consistent point of view and tense throughout your story.]

## Writing Tips:
- Show, don't tell
- Use all five senses in descriptions
- Make every word count
- End with impact
- Read your dialogue aloud to ensure it sounds natural`
        },
        'blog-post': {
            title: 'Blog Post Template',
            category: 'creative',
            content: `# Compelling Blog Post Title

**Meta Description:** [Write a 150-160 character description for SEO]

**Tags:** [List relevant tags/categories]

## Hook/Opening

[Start with a compelling hook - a question, statistic, story, or bold statement that grabs attention and makes readers want to continue.]

## Introduction

[Introduce your topic and explain why it matters to your readers. Preview what they'll learn or gain from reading this post.]

## Main Content

### Subheading 1: [Descriptive Subheading]

[Provide valuable content, insights, or information. Use bullet points, numbered lists, or short paragraphs for easy reading.]

Key points:
- [Point 1]
- [Point 2]
- [Point 3]

### Subheading 2: [Another Descriptive Subheading]

[Continue with more valuable content. Include examples, case studies, or personal experiences to make your points more relatable.]

**Pro Tip:** [Include helpful tips or insights in highlighted boxes]

### Subheading 3: [Final Main Point]

[Wrap up your main content with actionable advice or key takeaways.]

## Conclusion

[Summarize your main points and reinforce the value you've provided. End with a thought-provoking question or statement.]

## Call to Action

[Encourage reader engagement - ask them to comment, share, subscribe, or take a specific action.]

---

**About the Author:** [Brief bio and credentials]

**Related Posts:**
- [Link to related post 1]
- [Link to related post 2]
- [Link to related post 3]

**SEO Checklist:**
- [ ] Include target keyword in title
- [ ] Use keyword naturally throughout content
- [ ] Add internal and external links
- [ ] Include relevant images with alt text
- [ ] Write compelling meta description`
        },
        'personal-letter': {
            title: 'Personal Letter Template',
            category: 'personal',
            content: `[Your Address]
[City, State ZIP Code]
[Your Email]
[Your Phone Number]

[Date]

Dear [Friend's/Family Member's Name],

**Opening:**
[Start with a warm greeting and mention why you're writing. Ask about their well-being or reference your last conversation/meeting.]

**Main Content:**
[Share your news, thoughts, or the main purpose of your letter. This could include:]

- Updates about your life (work, family, travels, achievements)
- Shared memories or experiences
- Thoughts and feelings you want to express
- Questions about their life and experiences
- Plans for future meetings or activities

[Use multiple paragraphs to organize different topics or thoughts. Keep the tone conversational and personal.]

**Personal Touch:**
[Include something specific to your relationship - an inside joke, reference to shared experiences, or mention of mutual friends/family.]

**Closing:**
[Express your feelings about the relationship, mention when you hope to hear back or see them again, and end on a positive note.]

I hope to hear from you soon. Take care of yourself!

With love/Best wishes/Warm regards,

[Your Signature]
[Your Name]

P.S. [Add any afterthoughts or additional personal notes]`
        },
        'cover-letter': {
            title: 'Cover Letter Template',
            category: 'personal',
            content: `[Your Name]
[Your Address]
[City, State ZIP Code]
[Your Email]
[Your Phone Number]
[LinkedIn Profile URL]

[Date]

[Hiring Manager's Name]
[Title]
[Company Name]
[Company Address]
[City, State ZIP Code]

Dear [Hiring Manager's Name / Hiring Manager],

**Opening Paragraph:**
[State the position you're applying for and how you learned about it. Include a compelling hook that highlights your most relevant qualification or achievement.]

**Body Paragraph 1 - Your Qualifications:**
[Highlight your most relevant experience, skills, and achievements that match the job requirements. Use specific examples and quantify your accomplishments when possible.]

**Body Paragraph 2 - Company Knowledge & Fit:**
[Demonstrate your knowledge of the company and explain why you want to work there. Show how your values align with the company culture and how you can contribute to their goals.]

**Body Paragraph 3 - Value Proposition:**
[Explain what unique value you bring to the role. Mention specific skills, experiences, or perspectives that set you apart from other candidates.]

**Closing Paragraph:**
[Reiterate your interest in the position, mention that you've attached your resume, and indicate your availability for an interview. Thank them for their consideration.]

Thank you for considering my application. I look forward to the opportunity to discuss how my experience and enthusiasm can contribute to [Company Name]'s continued success.

Sincerely,

[Your Signature]
[Your Typed Name]

Attachments: Resume, [Portfolio/References if applicable]

---

**Cover Letter Checklist:**
- [ ] Customized for specific job and company
- [ ] Highlights most relevant qualifications
- [ ] Shows knowledge of the company
- [ ] Includes specific examples and achievements
- [ ] Professional tone and error-free
- [ ] Appropriate length (3-4 paragraphs)
- [ ] Clear call to action`
        }
    };

    // Initialize templates
    function initializeTemplates() {
        allTemplates = Object.keys(templateData).map(key => ({
            id: key,
            ...templateData[key]
        }));
        
        displayTemplates(allTemplates);
    }

    // Display templates
    function displayTemplates(templates) {
        if (!templatesGrid) return;

        if (templates.length === 0) {
            templatesGrid.innerHTML = '<div class="no-templates"><p>No templates found matching your criteria.</p></div>';
            return;
        }

        templatesGrid.innerHTML = templates.map(template => {
            const card = document.querySelector(`[data-template="${template.id}"]`);
            return card ? card.outerHTML : '';
        }).join('');

        // Re-attach event listeners
        attachTemplateEventListeners();
    }

    // Attach event listeners to template cards
    function attachTemplateEventListeners() {
        // Preview buttons
        document.querySelectorAll('.template-preview').forEach(button => {
            button.addEventListener('click', function() {
                const templateId = this.getAttribute('data-template');
                showTemplatePreview(templateId);
            });
        });

        // Use template buttons
        document.querySelectorAll('.template-use').forEach(button => {
            button.addEventListener('click', function() {
                const templateId = this.getAttribute('data-template');
                useTemplate(templateId);
            });
        });
    }

    // Show template preview
    function showTemplatePreview(templateId) {
        const template = templateData[templateId];
        if (!template) return;

        currentTemplate = templateId;
        modalTitle.textContent = template.title;
        templatePreview.innerHTML = `
            <div class="template-preview-content">
                <div class="template-meta">
                    <span class="template-category">${template.category}</span>
                </div>
                <div class="template-content">
                    <pre>${template.content}</pre>
                </div>
            </div>
        `;

        templateModal.style.display = 'block';
    }

    // Use template
    function useTemplate(templateId) {
        const template = templateData[templateId];
        if (!template) return;

        // Save template usage to localStorage
        const templateUsage = WriteAssist.loadData('template_usage') || [];
        templateUsage.unshift({
            id: templateId,
            title: template.title,
            category: template.category,
            usedAt: new Date().toISOString()
        });

        // Keep only last 10 used templates
        if (templateUsage.length > 10) {
            templateUsage.splice(10);
        }

        WriteAssist.saveData('template_usage', templateUsage);

        // Create new document with template content
        const newDoc = {
            id: WriteAssist.generateId(),
            title: template.title,
            content: template.content,
            createdAt: new Date().toISOString(),
            lastModified: new Date().toISOString()
        };

        // Save to documents
        const documents = WriteAssist.loadData('documents') || [];
        documents.unshift(newDoc);
        WriteAssist.saveData('documents', documents);

        WriteAssist.showNotification(`${template.title} loaded in editor`, 'success');

        // Redirect to editor with template
        setTimeout(() => {
            window.location.href = `editor.html?template=${templateId}&doc=${newDoc.id}`;
        }, 1000);
    }

    // Filter templates
    function filterTemplates(category) {
        let filteredTemplates = allTemplates;

        if (category !== 'all') {
            filteredTemplates = allTemplates.filter(template => template.category === category);
        }

        // Apply search filter if search term exists
        const searchTerm = templateSearch?.value.toLowerCase().trim();
        if (searchTerm) {
            filteredTemplates = filteredTemplates.filter(template =>
                template.title.toLowerCase().includes(searchTerm) ||
                template.category.toLowerCase().includes(searchTerm)
            );
        }

        displayTemplates(filteredTemplates);
    }

    // Search templates
    function searchTemplates() {
        const searchTerm = templateSearch.value.toLowerCase().trim();
        const activeCategory = document.querySelector('.filter-btn.active')?.getAttribute('data-category') || 'all';

        let filteredTemplates = allTemplates;

        // Apply category filter
        if (activeCategory !== 'all') {
            filteredTemplates = filteredTemplates.filter(template => template.category === activeCategory);
        }

        // Apply search filter
        if (searchTerm) {
            filteredTemplates = filteredTemplates.filter(template =>
                template.title.toLowerCase().includes(searchTerm) ||
                template.category.toLowerCase().includes(searchTerm)
            );
        }

        displayTemplates(filteredTemplates);
    }

    // Event listeners
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Filter templates
            const category = this.getAttribute('data-category');
            filterTemplates(category);
        });
    });

    if (templateSearch) {
        templateSearch.addEventListener('input', searchTemplates);
    }

    // Modal event listeners
    if (templateModal) {
        const closeModal = templateModal.querySelector('.close');
        
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                templateModal.style.display = 'none';
            });
        }

        if (closePreview) {
            closePreview.addEventListener('click', () => {
                templateModal.style.display = 'none';
            });
        }

        if (useTemplateFromPreview) {
            useTemplateFromPreview.addEventListener('click', () => {
                if (currentTemplate) {
                    templateModal.style.display = 'none';
                    useTemplate(currentTemplate);
                }
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', function(event) {
            if (event.target === templateModal) {
                templateModal.style.display = 'none';
            }
        });
    }

    // Initialize
    initializeTemplates();
    attachTemplateEventListeners();

    console.log('Templates functionality initialized');
});
