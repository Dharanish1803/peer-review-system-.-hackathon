document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggling
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const themeIcon = themeToggle.querySelector('i');

    const toggleTheme = () => {
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        
        if (isDark) {
            themeIcon.classList.replace('fa-moon', 'fa-sun');
        } else {
            themeIcon.classList.replace('fa-sun', 'fa-moon');
        }
    };

    // Load saved theme
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    themeToggle.addEventListener('click', toggleTheme);

    // Tabs logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    let activeInputType = 'file-upload'; // Can be 'file-upload' or 'text-input'

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const target = btn.getAttribute('data-target');
            document.getElementById(target).classList.add('active');
            activeInputType = target;
            validateInput();
        });
    });

    // File Upload Drag and Drop
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const textInput = document.getElementById('manuscript-text');
    const analyzeBtn = document.getElementById('analyze-btn');
    let uploadedFile = null;

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    });

    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            // Validating file type
            const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            
            if (validTypes.includes(file.type) || file.name.endsWith('.pdf') || file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
                uploadedFile = file;
                dropZone.querySelector('h3').textContent = file.name;
                dropZone.querySelector('p').textContent = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
                dropZone.style.borderColor = 'var(--success)';
                validateInput();
            } else {
                showToast("Invalid file format. Please upload a PDF or DOCX file.");
                uploadedFile = null;
                validateInput();
            }
        }
    }

    // Text Input Validation
    textInput.addEventListener('input', validateInput);

    function validateInput() {
        if (activeInputType === 'file-upload' && uploadedFile) {
            analyzeBtn.disabled = false;
        } else if (activeInputType === 'text-input' && textInput.value.trim().length > 50) {
            analyzeBtn.disabled = false;
        } else {
            analyzeBtn.disabled = true;
        }
    }

    // Views transition
    const homeView = document.getElementById('home-view');
    const dashboardView = document.getElementById('dashboard-view');
    const backBtn = document.getElementById('back-btn');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingStatusText = document.getElementById('loading-status');

    backBtn.addEventListener('click', () => {
        dashboardView.classList.remove('active');
        homeView.classList.add('active');
        // Reset inputs
        uploadedFile = null;
        dropZone.querySelector('h3').textContent = 'Drag & Drop Manuscript Here';
        dropZone.querySelector('p').textContent = 'or';
        dropZone.style.borderColor = 'var(--border-color)';
        textInput.value = '';
        validateInput();
    });

    // Mock API Analysis Process
    analyzeBtn.addEventListener('click', async () => {
        // Show loading overlay
        loadingOverlay.classList.add('active');
        
        // Dynamic loading text to simulate AI processing stages
        const stages = [
            "Extracting text and identifying sections...",
            "Routing sections to specialized AI agents...",
            "Methodology Agent evaluating experimental design...",
            "Statistical Agent validating data logic...",
            "Aggregating findings into structured report..."
        ];

        let stageIndex = 0;
        const stageInterval = setInterval(() => {
            stageIndex++;
            if (stageIndex < stages.length) {
                loadingStatusText.textContent = stages[stageIndex];
            }
        }, 1200);

        // --- BACKEND API INTEGRATION PLACEHOLDER ---
        try {
            /* 
            // In a real application, you would send a formData request here:
            const formData = new FormData();
            if (activeInputType === 'file-upload') {
                formData.append('file', uploadedFile);
            } else {
                formData.append('text', textInput.value);
            }
            
            const response = await fetch('/api/v1/analyze', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error('Analysis failed');
            const result = await response.json();
            populateDashboard(result);
            */

            // Simulating API latency (5 seconds total)
            await new Promise(resolve => setTimeout(resolve, 6000));
            
            // Generate mock results
            populateDashboard({
                strengths: [
                    "The research question is well-defined and highly relevant to the field.",
                    "Comprehensive literature review that accurately positions the novel contribution.",
                    "The overall structure of the manuscript adheres strictly to academic standards."
                ],
                weaknesses: [
                    "Sample size justification is missing in the methodology section.",
                    "Some conclusions presented in the discussion overreach the core findings.",
                    "Inadequate discussion regarding the limitations of the proposed model."
                ],
                suggestions: [
                    "Provide a power analysis or explicit rationale for the selected sample size.",
                    "Tone down the prescriptive language in paragraph 3 of the Conclusion.",
                    "Include a dedicated 'Limitations' section before the concluding remarks."
                ],
                methodology: [
                    "The control group parameters are vaguely defined.",
                    "Potential bias in selection criteria for dataset inclusion."
                ],
                statistical: [
                    "p-value threshold (0.05) is applied without correcting for multiple comparisons.",
                    "Assumption of normality for the ANOVA test is not explicitly verified."
                ]
            });

            // Transition to dashboard UI
            clearInterval(stageInterval);
            loadingOverlay.classList.remove('active');
            homeView.classList.remove('active');
            dashboardView.classList.add('active');
            window.scrollTo(0, 0);

        } catch (error) {
            clearInterval(stageInterval);
            loadingOverlay.classList.remove('active');
            showToast("Error processing manuscript: " + error.message);
        }
    });

    function populateDashboard(data) {
        const renderList = (id, items) => {
            const ul = document.getElementById(id);
            ul.innerHTML = '';
            items.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                ul.appendChild(li);
            });
        };

        renderList('report-strengths', data.strengths);
        renderList('report-weaknesses', data.weaknesses);
        renderList('report-suggestions', data.suggestions);
        renderList('report-methodology', data.methodology);
        renderList('report-statistical', data.statistical);
    }

    // Toast Notification System
    function showToast(message) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <i class="fa-solid fa-triangle-exclamation toast-icon"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Trigger reflow for animation
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
});
