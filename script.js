// Replace this with your Railway backend URL after deployment
const API_URL = 'http://localhost:8000'; // Change this to your Railway URL

// Show empty state initially
showEmptyState();

function showEmptyState() {
    const messagesDiv = document.getElementById('messages');
    if (messagesDiv.children.length === 0) {
        messagesDiv.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💬</div>
                <div class="empty-state-text">Ask a question to get started</div>
            </div>
        `;
    }
}

async function askQuestion() {
    const input = document.getElementById('question-input');
    const question = input.value.trim();
    
    if (!question) return;
    
    // Clear input and hide error
    input.value = '';
    hideError();
    
    // Show question in chat
    addMessage(question, 'question');
    
    // Disable button and show loading
    setLoading(true);
    
    try {
        const response = await fetch(`${API_URL}/ask`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                question: question,
                top_k: 8
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Show answer in chat
        addMessage(data.answer, 'answer', data.citations, data.vision_used);
        
    } catch (error) {
        console.error('Error:', error);
        showError('Failed to get answer. Please check if the API is running and try again.');
        addMessage('Sorry, I encountered an error. Please try again.', 'answer');
    } finally {
        setLoading(false);
    }
}

function addMessage(text, type, citations = null, visionUsed = false) {
    const messagesDiv = document.getElementById('messages');
    
    // Remove empty state if it exists
    const emptyState = messagesDiv.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    
    let content = `<div class="message-content">${escapeHtml(text)}`;
    
    if (visionUsed) {
        content += '<span class="vision-badge">👁️ Vision</span>';
    }
    
    content += '</div>';
    
    if (citations && citations.length > 0) {
        content += '<div class="citations">';
        content += '<div class="citations-title">📚 Sources:</div>';
        citations.forEach(citation => {
            content += `<div class="citation">• ${citation.source} (Page ${citation.page}) - ${citation.modality}</div>`;
        });
        content += '</div>';
    }
    
    messageDiv.innerHTML = content;
    messagesDiv.appendChild(messageDiv);
    
    // Scroll to bottom
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function setLoading(loading) {
    const button = document.getElementById('ask-button');
    const buttonText = document.getElementById('button-text');
    const spinner = document.getElementById('loading-spinner');
    
    button.disabled = loading;
    buttonText.classList.toggle('hidden', loading);
    spinner.classList.toggle('hidden', !loading);
}

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    const errorDiv = document.getElementById('error-message');
    errorDiv.classList.add('hidden');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Allow Enter to submit (Shift+Enter for new line)
document.getElementById('question-input').addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        askQuestion();
    }
});