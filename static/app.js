document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const html = document.documentElement;
    const themeToggle = document.getElementById('theme-toggle');
    
    const inputText = document.getElementById('input-text');
    const wordCounter = document.getElementById('word-counter');
    const charCounter = document.getElementById('char-counter');
    const pasteBtn = document.getElementById('paste-btn');
    const resetWorkspaceBtn = document.getElementById('reset-workspace-btn');
    const dropZone = document.getElementById('drop-zone');
    
    const shiftKey = document.getElementById('shift-key');
    const rotationDisplay = document.getElementById('rotation-display');
    const rotDec = document.getElementById('rot-dec');
    const rotInc = document.getElementById('rot-inc');
    
    const encryptBtn = document.getElementById('encrypt-btn');
    const decryptBtn = document.getElementById('decrypt-btn');
    const copyResultBtn = document.getElementById('copy-result-btn');
    const swapBtn = document.getElementById('swap-btn');
    const downloadBtn = document.getElementById('download-btn');
    const shareBtn = document.getElementById('share-btn');
    
    const outputText = document.getElementById('output-text');
    const resultCopy = document.getElementById('result-copy');
    const resultDownload = document.getElementById('result-download');
    const resultExpand = document.getElementById('result-expand');
    
    const sumType = document.getElementById('sum-type');
    const sumRotation = document.getElementById('sum-rotation');
    const sumChars = document.getElementById('sum-chars');
    const sumTime = document.getElementById('sum-time');
    const sumUpdated = document.getElementById('sum-updated');
    
    const toastContainer = document.getElementById('toast-container');

    // --- Theme Toggle ---
    let isDark = false;
    themeToggle.addEventListener('click', () => {
        isDark = !isDark;
        html.setAttribute('data-theme', isDark ? 'dark' : 'light');
        themeToggle.innerHTML = isDark ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
        lucide.createIcons();
    });

    // --- Ripple Effect for Buttons ---
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            this.classList.remove('animating');
            void this.offsetWidth; // trigger reflow
            this.classList.add('animating');
            setTimeout(() => this.classList.remove('animating'), 600);
        });
    });

    // --- Workspace Counters & Auto-resize ---
    const updateCounters = () => {
        const val = inputText.value;
        charCounter.textContent = `${val.length} chars`;
        const words = val.trim() === '' ? 0 : val.trim().split(/\s+/).length;
        wordCounter.textContent = `${words} words`;
        
        // Auto-resize
        inputText.style.height = 'auto';
        inputText.style.height = (inputText.scrollHeight) + 'px';
    };
    inputText.addEventListener('input', updateCounters);
    window.addEventListener('resize', updateCounters);

    // --- Drag and Drop File Import ---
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
        const file = e.dataTransfer.files[0];
        if (file && file.type.match('text.*')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                inputText.value = e.target.result;
                updateCounters();
                showToast('File imported successfully', 'success', 'check-circle');
            };
            reader.readAsText(file);
        } else {
            showToast('Only .txt files are supported', 'error', 'alert-circle');
        }
    });

    // --- Button Actions ---
    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            inputText.value += text;
            updateCounters();
            showToast('Pasted from clipboard', 'success', 'clipboard-check');
        } catch (err) {
            showToast('Failed to paste', 'error', 'alert-circle');
        }
    });

    resetWorkspaceBtn.addEventListener('click', () => {
        inputText.value = '';
        outputText.textContent = '';
        updateCounters();
        sumType.textContent = '--';
        sumRotation.textContent = '--';
        sumChars.textContent = '0';
        sumTime.textContent = '0ms';
        sumUpdated.textContent = '--';
    });

    // --- Shift Slider ---
    shiftKey.addEventListener('input', () => {
        rotationDisplay.textContent = shiftKey.value;
    });
    rotDec.addEventListener('click', () => {
        shiftKey.value = Math.max(parseInt(shiftKey.min), parseInt(shiftKey.value) - 1);
        rotationDisplay.textContent = shiftKey.value;
    });
    rotInc.addEventListener('click', () => {
        shiftKey.value = Math.min(parseInt(shiftKey.max), parseInt(shiftKey.value) + 1);
        rotationDisplay.textContent = shiftKey.value;
    });

    // --- API Processing ---
    async function processText(action) {
        const text = inputText.value.trim();
        const key = parseInt(shiftKey.value, 10);
        
        if (!text) {
            showToast('Please enter some text', 'error', 'alert-circle');
            return;
        }

        const startTime = performance.now();

        try {
            const response = await fetch('/api/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, key, action })
            });
            const result = await response.json();

            if (response.ok && result.status === 'success') {
                outputText.textContent = result.processed_text;
                const endTime = performance.now();
                
                // Update Activity Summary
                sumType.textContent = action === 'encrypt' ? 'Encoded' : 'Decoded';
                sumRotation.textContent = key;
                sumChars.textContent = text.length;
                sumTime.textContent = `${(endTime - startTime).toFixed(1)}ms`;
                sumUpdated.textContent = new Date().toLocaleTimeString();
                
                showToast(`Successfully ${action}ed`, 'success', 'check-circle');
            } else {
                showToast(result.message || 'Processing failed', 'error', 'alert-circle');
            }
        } catch (err) {
            console.error(err);
            showToast('Network error', 'error', 'wifi-off');
        }
    }

    encryptBtn.addEventListener('click', () => processText('encrypt'));
    decryptBtn.addEventListener('click', () => processText('decrypt'));

    // --- Action Button Grid ---
    swapBtn.addEventListener('click', () => {
        const currentIn = inputText.value;
        const currentOut = outputText.textContent;
        inputText.value = currentOut;
        outputText.textContent = currentIn;
        updateCounters();
        showToast('Input and Output swapped', 'success', 'arrow-right-left');
    });

    const copyOutput = async () => {
        if (!outputText.textContent) return showToast('Nothing to copy', 'error');
        try {
            await navigator.clipboard.writeText(outputText.textContent);
            showToast('Copied to clipboard', 'success', 'check-circle');
        } catch (e) {
            showToast('Failed to copy', 'error');
        }
    };
    copyResultBtn.addEventListener('click', copyOutput);
    resultCopy.addEventListener('click', copyOutput);

    const downloadOutput = () => {
        if (!outputText.textContent) return showToast('Nothing to download', 'error');
        const blob = new Blob([outputText.textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `krypta_result_${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Download started', 'success', 'download');
    };
    downloadBtn.addEventListener('click', downloadOutput);
    resultDownload.addEventListener('click', downloadOutput);

    shareBtn.addEventListener('click', async () => {
        if (!outputText.textContent) return showToast('Nothing to share', 'error');
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Cipher Studio Result',
                    text: outputText.textContent,
                });
            } catch (err) {
                console.log('Share cancelled', err);
            }
        } else {
            showToast('Web Share not supported on this browser', 'error');
        }
    });
    
    resultExpand.addEventListener('click', () => {
        // Simple expand: scroll to view it entirely or could implement a modal
        document.querySelector('.result-card').scrollIntoView({ behavior: 'smooth' });
        showToast('Expanded view (scroll focused)', 'success');
    });

    // --- Toast Notifications ---
    function showToast(message, type = 'success', icon = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i data-lucide="${icon}"></i> <span>${message}</span>`;
        toastContainer.appendChild(toast);
        lucide.createIcons();
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            toast.addEventListener('animationend', () => toast.remove());
        }, 3000);
    }
});
