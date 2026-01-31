/**
 * VoicePlay - Main Application
 * Ties together all components and handles UI
 */

class VoicePlayApp {
    constructor() {
        // Components
        this.voiceEngine = null;
        this.commandMapper = null;
        this.profileManager = null;
        this.demoGame = null;
        
        // UI Elements
        this.elements = {};
        
        // State
        this.isInitialized = false;
        this.soundEnabled = true;
        
        // Audio context for feedback sounds
        this.audioContext = null;
        
        // Command history
        this.commandHistory = [];
        this.maxHistoryItems = 10;
        
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }
    
    /**
     * Initialize the application
     */
    init() {
        console.log('VoicePlay: Initializing...');
        
        // Cache DOM elements
        this._cacheElements();
        
        // Check browser support
        this._checkBrowserSupport();
        
        // Initialize components
        this._initVoiceEngine();
        this._initCommandMapper();
        this._initProfileManager();
        this._initDemoGame();
        
        // Set up UI
        this._setupNavigation();
        this._setupVoiceControls();
        this._setupMappingUI();
        this._setupProfileUI();
        this._setupSettingsUI();
        
        // Load settings
        this._loadSettings();
        
        // Render initial state
        this._renderMappings();
        this._updateProfilePreview();
        
        this.isInitialized = true;
        console.log('VoicePlay: Initialized successfully');
    }
    
    /**
     * Cache frequently used DOM elements
     */
    _cacheElements() {
        this.elements = {
            // Navigation
            navButtons: document.querySelectorAll('.nav-btn'),
            panels: document.querySelectorAll('.panel'),
            
            // Voice controls
            btnListen: document.getElementById('btn-listen'),
            micStatus: document.getElementById('mic-status'),
            voiceState: document.getElementById('voice-state'),
            
            // Command feedback
            commandText: document.getElementById('command-text'),
            commandKey: document.getElementById('command-key'),
            commandHistory: document.getElementById('command-history'),
            
            // Mappings
            mappingsList: document.getElementById('mappings-list'),
            mappingTemplate: document.getElementById('mapping-template'),
            btnAddMapping: document.getElementById('btn-add-mapping'),
            
            // Profiles
            profileSelect: document.getElementById('profile-select'),
            profilePreview: document.getElementById('profile-preview'),
            btnSaveProfile: document.getElementById('btn-save-profile'),
            btnNewProfile: document.getElementById('btn-new-profile'),
            btnDeleteProfile: document.getElementById('btn-delete-profile'),
            btnExport: document.getElementById('btn-export'),
            btnImport: document.getElementById('btn-import'),
            importFile: document.getElementById('import-file'),
            
            // Demo game
            gameCanvas: document.getElementById('game-canvas'),
            gameOverlay: document.getElementById('game-overlay'),
            gameScore: document.getElementById('game-score'),
            gameStatus: document.getElementById('game-status'),
            btnStartGame: document.getElementById('btn-start-game'),
            btnResetGame: document.getElementById('btn-reset-game'),
            
            // Settings
            settingLanguage: document.getElementById('setting-language'),
            settingConfidence: document.getElementById('setting-confidence'),
            confidenceValue: document.getElementById('confidence-value'),
            settingContinuous: document.getElementById('setting-continuous'),
            settingHighContrast: document.getElementById('setting-high-contrast'),
            settingReduceMotion: document.getElementById('setting-reduce-motion'),
            settingSoundFeedback: document.getElementById('setting-sound-feedback'),
            settingFontSize: document.getElementById('setting-font-size'),
            
            // Toast container
            toastContainer: document.getElementById('toast-container'),
            
            // Browser support
            browserSupportStatus: document.getElementById('browser-support-status')
        };
    }
    
    /**
     * Check browser support for required features
     */
    _checkBrowserSupport() {
        const speechSupported = VoiceEngine.checkSupport();
        const status = this.elements.browserSupportStatus;
        
        if (speechSupported) {
            status.innerHTML = '<span class="supported">✓ Voice recognition supported</span>';
        } else {
            status.innerHTML = '<span class="unsupported">✗ Voice recognition not supported. Try Chrome or Edge.</span>';
            this.elements.btnListen.disabled = true;
        }
    }
    
    /**
     * Initialize voice engine
     */
    _initVoiceEngine() {
        this.voiceEngine = new VoiceEngine();
        
        this.voiceEngine.onResult = (result) => {
            this._handleVoiceResult(result);
        };
        
        this.voiceEngine.onStateChange = (state, isListening) => {
            this._updateVoiceUI(state, isListening);
        };
        
        this.voiceEngine.onError = (error) => {
            this._showToast(error.message, 'error');
            this._updateVoiceUI('error', false);
        };
    }
    
    /**
     * Initialize command mapper
     */
    _initCommandMapper() {
        this.commandMapper = new CommandMapper();
    }
    
    /**
     * Initialize profile manager
     */
    _initProfileManager() {
        this.profileManager = new ProfileManager();
        
        this.profileManager.onProfileChange = (profile) => {
            if (profile) {
                this.commandMapper.setAllMappings(profile.mappings);
                this._renderMappings();
                this._applyProfileSettings(profile.settings);
            }
        };
        
        this.profileManager.onProfilesUpdate = () => {
            this._renderProfileSelect();
        };
        
        // Load active profile
        const activeProfile = this.profileManager.getActiveProfile();
        if (activeProfile) {
            this.commandMapper.setAllMappings(activeProfile.mappings);
        }
    }
    
    /**
     * Initialize demo game
     */
    _initDemoGame() {
        this.demoGame = new DemoGame('game-canvas');
        
        this.demoGame.onScoreUpdate = (score) => {
            this.elements.gameScore.textContent = score;
        };
        
        this.demoGame.onStateChange = (state) => {
            this._updateGameUI(state);
        };
        
        this.demoGame.onGameOver = (score, highScore) => {
            this._showToast(`Game Over! Score: ${score}`, score >= highScore ? 'success' : 'warning');
        };
    }
    
    /**
     * Set up navigation
     */
    _setupNavigation() {
        this.elements.navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const panelId = 'panel-' + btn.id.replace('btn-', '');
                this._switchPanel(panelId);
            });
        });
    }
    
    /**
     * Switch to a panel
     */
    _switchPanel(panelId) {
        // Update nav buttons
        this.elements.navButtons.forEach(btn => {
            const isActive = ('panel-' + btn.id.replace('btn-', '')) === panelId;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive);
        });
        
        // Update panels
        this.elements.panels.forEach(panel => {
            const isActive = panel.id === panelId;
            panel.classList.toggle('active', isActive);
            panel.hidden = !isActive;
        });
    }
    
    /**
     * Set up voice controls
     */
    _setupVoiceControls() {
        this.elements.btnListen.addEventListener('click', () => {
            this.voiceEngine.toggle();
        });
    }
    
    /**
     * Handle voice recognition result
     */
    _handleVoiceResult(result) {
        console.log('🎤 Voice result:', result);
        if (!result.isFinal) return;
        
        const { transcript, confidence, meetsThreshold } = result;
        console.log('🎤 Final transcript:', transcript, 'confidence:', confidence, 'meetsThreshold:', meetsThreshold);
        
        // Find matching command
        const match = this.commandMapper.findMatch(transcript);
        console.log('🎤 Match found:', match);
        
        if (match && meetsThreshold) {
            const { mapping } = match;
            
            // Update UI
            this._displayCommand(mapping.command, mapping.display);
            
            // Add to history
            this._addToHistory(mapping.command, mapping.display);
            
            // Play sound feedback
            if (this.soundEnabled) {
                this._playFeedbackSound(true);
            }
            
            // Simulate key press for demo game
            if (this.demoGame) {
                this.demoGame.processCommand(mapping.command);
            }
            
            // Simulate key press (for other uses)
            this.commandMapper.simulateKeyPress(mapping, document);
            
        } else if (!match && transcript.length > 2) {
            // Unknown command
            this._displayCommand(transcript, '?');
            
            if (this.soundEnabled) {
                this._playFeedbackSound(false);
            }
        }
    }
    
    /**
     * Update voice UI based on state
     */
    _updateVoiceUI(state, isListening) {
        const micIcon = this.elements.micStatus;
        const stateText = this.elements.voiceState;
        const btn = this.elements.btnListen;
        
        // Update mic icon
        micIcon.classList.remove('listening', 'error');
        if (isListening) {
            micIcon.classList.add('listening');
        } else if (state === 'error') {
            micIcon.classList.add('error');
        }
        
        // Update state text
        const stateMessages = {
            'listening': 'Listening...',
            'stopped': 'Ready to listen',
            'error': 'Error - check permissions',
            'no-speech': 'No speech detected',
            'speech-detected': 'Speech detected...',
            'sound-detected': 'Sound detected...',
            'no-match': 'No match found'
        };
        stateText.textContent = stateMessages[state] || state;
        
        // Update button
        btn.textContent = isListening ? 'Stop Listening' : 'Start Listening';
        btn.classList.toggle('btn-danger', isListening);
        btn.classList.toggle('btn-primary', !isListening);
    }
    
    /**
     * Display recognized command
     */
    _displayCommand(command, key) {
        const cmdText = this.elements.commandText;
        const keyBadge = this.elements.commandKey;
        
        cmdText.textContent = command;
        keyBadge.textContent = key;
        
        // Animate
        cmdText.classList.remove('recognized');
        void cmdText.offsetWidth; // Trigger reflow
        cmdText.classList.add('recognized');
    }
    
    /**
     * Add command to history
     */
    _addToHistory(command, key) {
        this.commandHistory.unshift({ command, key, time: Date.now() });
        
        // Limit history
        if (this.commandHistory.length > this.maxHistoryItems) {
            this.commandHistory.pop();
        }
        
        this._renderHistory();
    }
    
    /**
     * Render command history
     */
    _renderHistory() {
        const container = this.elements.commandHistory;
        container.innerHTML = '';
        
        this.commandHistory.forEach(item => {
            const el = document.createElement('span');
            el.className = 'history-item';
            el.textContent = `${item.command} → ${item.key}`;
            container.appendChild(el);
        });
    }
    
    /**
     * Play feedback sound
     */
    _playFeedbackSound(success) {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                return;
            }
        }
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(success ? 880 : 440, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }
    
    /**
     * Set up mapping UI
     */
    _setupMappingUI() {
        // Add mapping button
        this.elements.btnAddMapping.addEventListener('click', () => {
            this._addMappingRow();
        });
    }
    
    /**
     * Render all mappings
     */
    _renderMappings() {
        const container = this.elements.mappingsList;
        container.innerHTML = '';
        
        const mappings = this.commandMapper.getAllMappings();
        
        mappings.forEach(mapping => {
            this._createMappingRow(mapping);
        });
        
        // Add empty row if no mappings
        if (mappings.length === 0) {
            this._addMappingRow();
        }
    }
    
    /**
     * Create a mapping row
     */
    _createMappingRow(mapping = null) {
        const template = this.elements.mappingTemplate;
        const clone = template.content.cloneNode(true);
        
        const row = clone.querySelector('.mapping-item');
        const commandInput = clone.querySelector('.input-command');
        const keyInput = clone.querySelector('.input-key');
        const deleteBtn = clone.querySelector('.btn-delete');
        
        // Set values if mapping provided
        if (mapping) {
            commandInput.value = mapping.command;
            keyInput.value = mapping.display || mapping.key;
            keyInput.dataset.key = mapping.key;
            keyInput.dataset.keyCode = mapping.keyCode;
        }
        
        // Command input handler
        commandInput.addEventListener('change', () => {
            this._updateMappingFromRow(row);
        });
        
        // Key capture handler
        keyInput.addEventListener('focus', () => {
            keyInput.classList.add('capturing');
            keyInput.value = 'Press a key...';
        });
        
        keyInput.addEventListener('blur', () => {
            keyInput.classList.remove('capturing');
            if (keyInput.value === 'Press a key...') {
                keyInput.value = keyInput.dataset.display || '';
            }
        });
        
        keyInput.addEventListener('keydown', (e) => {
            e.preventDefault();
            
            const displayName = this.commandMapper._getDisplayName(e.code);
            
            keyInput.value = displayName;
            keyInput.dataset.key = e.code;
            keyInput.dataset.keyCode = e.keyCode;
            keyInput.dataset.display = displayName;
            keyInput.classList.remove('capturing');
            keyInput.blur();
            
            this._updateMappingFromRow(row);
        });
        
        // Delete handler
        deleteBtn.addEventListener('click', () => {
            const command = commandInput.value.toLowerCase().trim();
            if (command) {
                this.commandMapper.removeMapping(command);
            }
            row.remove();
            this._saveMappingsToProfile();
        });
        
        this.elements.mappingsList.appendChild(clone);
    }
    
    /**
     * Add empty mapping row
     */
    _addMappingRow() {
        this._createMappingRow();
    }
    
    /**
     * Update mapping from row inputs
     */
    _updateMappingFromRow(row) {
        const commandInput = row.querySelector('.input-command');
        const keyInput = row.querySelector('.input-key');
        
        const command = commandInput.value.toLowerCase().trim();
        const key = keyInput.dataset.key;
        const keyCode = parseInt(keyInput.dataset.keyCode) || null;
        const display = keyInput.dataset.display || keyInput.value;
        
        if (command && key) {
            this.commandMapper.addMapping(command, key, keyCode, display);
            this._saveMappingsToProfile();
        }
    }
    
    /**
     * Save current mappings to active profile
     */
    _saveMappingsToProfile() {
        const activeName = this.profileManager.getActiveProfileName();
        const mappings = this.commandMapper.getAllMappings();
        this.profileManager.updateProfileMappings(activeName, mappings);
        this._updateProfilePreview();
    }
    
    /**
     * Set up profile UI
     */
    _setupProfileUI() {
        // Render profile select
        this._renderProfileSelect();
        
        // Profile select change
        this.elements.profileSelect.addEventListener('change', (e) => {
            this.profileManager.setActiveProfile(e.target.value);
            this._updateProfilePreview();
        });
        
        // Save profile
        this.elements.btnSaveProfile.addEventListener('click', () => {
            this._saveMappingsToProfile();
            this._showToast('Profile saved!', 'success');
        });
        
        // New profile
        this.elements.btnNewProfile.addEventListener('click', () => {
            const name = prompt('Enter profile name:');
            if (name) {
                const profile = this.profileManager.createProfile(name);
                if (profile) {
                    this.profileManager.setActiveProfile(profile.name);
                    this._renderProfileSelect();
                    this._showToast(`Profile "${name}" created!`, 'success');
                } else {
                    this._showToast('Profile name already exists', 'error');
                }
            }
        });
        
        // Delete profile
        this.elements.btnDeleteProfile.addEventListener('click', () => {
            const name = this.profileManager.getActiveProfileName();
            if (name === 'default') {
                this._showToast('Cannot delete default profile', 'error');
                return;
            }
            
            if (confirm(`Delete profile "${name}"?`)) {
                this.profileManager.deleteProfile(name);
                this._renderProfileSelect();
                this._showToast('Profile deleted', 'success');
            }
        });
        
        // Export
        this.elements.btnExport.addEventListener('click', () => {
            const json = this.profileManager.exportAllJSON();
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'voiceplay-profiles.json';
            a.click();
            
            URL.revokeObjectURL(url);
            this._showToast('Profiles exported!', 'success');
        });
        
        // Import
        this.elements.btnImport.addEventListener('click', () => {
            this.elements.importFile.click();
        });
        
        this.elements.importFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = this.profileManager.importJSON(event.target.result);
                if (result) {
                    this._renderProfileSelect();
                    this._renderMappings();
                    this._showToast('Profiles imported!', 'success');
                } else {
                    this._showToast('Failed to import profiles', 'error');
                }
            };
            reader.readAsText(file);
            
            // Reset input
            e.target.value = '';
        });
    }
    
    /**
     * Render profile select dropdown
     */
    _renderProfileSelect() {
        const select = this.elements.profileSelect;
        const activeName = this.profileManager.getActiveProfileName();
        
        select.innerHTML = '';
        
        this.profileManager.getProfileList().forEach(profile => {
            const option = document.createElement('option');
            option.value = profile.name;
            option.textContent = profile.displayName;
            option.selected = profile.name === activeName;
            select.appendChild(option);
        });
    }
    
    /**
     * Update profile preview
     */
    _updateProfilePreview() {
        const container = this.elements.profilePreview;
        const profile = this.profileManager.getActiveProfile();
        
        container.innerHTML = '';
        
        if (profile && profile.mappings) {
            profile.mappings.forEach(mapping => {
                const item = document.createElement('span');
                item.className = 'preview-item';
                item.textContent = `${mapping.command} → ${mapping.display || mapping.key}`;
                container.appendChild(item);
            });
        }
    }
    
    /**
     * Apply profile settings
     */
    _applyProfileSettings(settings) {
        if (!settings) return;
        
        if (settings.language) {
            this.voiceEngine.setLanguage(settings.language);
            this.elements.settingLanguage.value = settings.language;
        }
        
        if (settings.confidenceThreshold !== undefined) {
            this.voiceEngine.setConfidenceThreshold(settings.confidenceThreshold);
            this.elements.settingConfidence.value = settings.confidenceThreshold * 100;
            this.elements.confidenceValue.textContent = Math.round(settings.confidenceThreshold * 100) + '%';
        }
        
        if (settings.continuous !== undefined) {
            this.voiceEngine.setContinuous(settings.continuous);
            this.elements.settingContinuous.checked = settings.continuous;
        }
    }
    
    /**
     * Set up settings UI
     */
    _setupSettingsUI() {
        // Language
        this.elements.settingLanguage.addEventListener('change', (e) => {
            this.voiceEngine.setLanguage(e.target.value);
            this._saveSettingToProfile('language', e.target.value);
        });
        
        // Confidence threshold
        this.elements.settingConfidence.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            this.elements.confidenceValue.textContent = value + '%';
            this.voiceEngine.setConfidenceThreshold(value / 100);
            this._saveSettingToProfile('confidenceThreshold', value / 100);
        });
        
        // Continuous listening
        this.elements.settingContinuous.addEventListener('change', (e) => {
            this.voiceEngine.setContinuous(e.target.checked);
            this._saveSettingToProfile('continuous', e.target.checked);
        });
        
        // High contrast
        this.elements.settingHighContrast.addEventListener('change', (e) => {
            document.documentElement.dataset.highContrast = e.target.checked;
            localStorage.setItem('voiceplay_highContrast', e.target.checked);
        });
        
        // Reduce motion
        this.elements.settingReduceMotion.addEventListener('change', (e) => {
            document.documentElement.dataset.reduceMotion = e.target.checked;
            localStorage.setItem('voiceplay_reduceMotion', e.target.checked);
        });
        
        // Sound feedback
        this.elements.settingSoundFeedback.addEventListener('change', (e) => {
            this.soundEnabled = e.target.checked;
            localStorage.setItem('voiceplay_soundFeedback', e.target.checked);
        });
        
        // Font size
        this.elements.settingFontSize.addEventListener('change', (e) => {
            document.documentElement.dataset.fontSize = e.target.value;
            localStorage.setItem('voiceplay_fontSize', e.target.value);
        });
    }
    
    /**
     * Save setting to active profile
     */
    _saveSettingToProfile(key, value) {
        const activeName = this.profileManager.getActiveProfileName();
        this.profileManager.updateProfileSettings(activeName, { [key]: value });
    }
    
    /**
     * Load saved settings
     */
    _loadSettings() {
        // Load accessibility settings from localStorage
        const highContrast = localStorage.getItem('voiceplay_highContrast') === 'true';
        const reduceMotion = localStorage.getItem('voiceplay_reduceMotion') === 'true';
        const soundFeedback = localStorage.getItem('voiceplay_soundFeedback') !== 'false';
        const fontSize = localStorage.getItem('voiceplay_fontSize') || 'normal';
        
        this.elements.settingHighContrast.checked = highContrast;
        this.elements.settingReduceMotion.checked = reduceMotion;
        this.elements.settingSoundFeedback.checked = soundFeedback;
        this.elements.settingFontSize.value = fontSize;
        
        document.documentElement.dataset.highContrast = highContrast;
        document.documentElement.dataset.reduceMotion = reduceMotion;
        document.documentElement.dataset.fontSize = fontSize;
        
        this.soundEnabled = soundFeedback;
        
        // Load profile settings
        const activeProfile = this.profileManager.getActiveProfile();
        if (activeProfile && activeProfile.settings) {
            this._applyProfileSettings(activeProfile.settings);
        }
    }
    
    /**
     * Update game UI
     */
    _updateGameUI(state) {
        const overlay = this.elements.gameOverlay;
        const status = this.elements.gameStatus;
        const startBtn = this.elements.btnStartGame;
        
        switch (state) {
            case 'running':
                overlay.classList.add('hidden');
                status.textContent = 'Playing';
                startBtn.textContent = 'Pause';
                break;
            case 'paused':
                overlay.classList.remove('hidden');
                overlay.innerHTML = '<p>PAUSED - Say <strong>"start"</strong> to resume</p>';
                status.textContent = 'Paused';
                startBtn.textContent = 'Resume';
                break;
            case 'stopped':
            case 'gameover':
                overlay.classList.remove('hidden');
                overlay.innerHTML = '<p>Say <strong>"start"</strong> or click <kbd>Start Game</kbd></p>';
                status.textContent = state === 'gameover' ? 'Game Over' : 'Ready';
                startBtn.textContent = 'Start Game';
                break;
        }
        
        // Game buttons
        this.elements.btnStartGame.onclick = () => {
            if (this.demoGame.getState() === 'running') {
                this.demoGame.togglePause();
            } else if (this.demoGame.getState() === 'paused') {
                this.demoGame.togglePause();
            } else {
                this.demoGame.start();
            }
        };
        
        this.elements.btnResetGame.onclick = () => {
            this.demoGame.reset();
        };
    }
    
    /**
     * Show toast notification
     */
    _showToast(message, type = 'info') {
        const container = this.elements.toastContainer;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toast.setAttribute('role', 'alert');
        
        container.appendChild(toast);
        
        // Remove after delay
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Initialize app
const app = new VoicePlayApp();

// Make available globally for debugging
window.VoicePlayApp = VoicePlayApp;
window.app = app;
