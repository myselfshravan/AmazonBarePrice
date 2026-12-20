// Get the toggle elements
const animationToggle = document.getElementById('animationToggle');
const speedModeToggle = document.getElementById('speedModeToggle');

// Tell the content script in the active tab about a setting change.
// The active tab may not be an Amazon page (no content script listening), so
// swallow the "Receiving end does not exist" error instead of surfacing it.
const notifyActiveTab = (message) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs && tabs[0];
        if (!tab || tab.id === undefined) return;
        chrome.tabs.sendMessage(tab.id, message, () => {
            void chrome.runtime.lastError;
        });
    });
};

// Load saved preferences
chrome.storage.sync.get(['animationsEnabled', 'speedModeEnabled'], (result) => {
    // Default animations to true if not set
    const animEnabled = result.animationsEnabled !== false;
    animationToggle.checked = animEnabled;
    
    // Default speed mode to false if not set
    const speedEnabled = result.speedModeEnabled === true;
    speedModeToggle.checked = speedEnabled;
});

// Save animation preference when changed
animationToggle.addEventListener('change', (e) => {
    const enabled = e.target.checked;
    
    // Save to storage
    chrome.storage.sync.set({ animationsEnabled: enabled });
    
    // Notify content script
    notifyActiveTab({ action: 'toggleAnimations', enabled });
});

// Save speed mode preference when changed
speedModeToggle.addEventListener('change', (e) => {
    const enabled = e.target.checked;
    
    // Save to storage
    chrome.storage.sync.set({ speedModeEnabled: enabled });
    
    // Notify content script
    notifyActiveTab({ action: 'toggleSpeedMode', enabled });
});
