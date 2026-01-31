/**
 * VoicePlay - Voice Recognition Engine
 * Handles Web Speech API integration for voice command recognition
 */

class VoiceEngine {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.isSupported = false;
        this.language = 'en-US';
        this.confidenceThreshold = 0.7;
        this.continuous = true;
        
        // Callbacks
        this.onResult = null;
        this.onStateChange = null;
        this.onError = null;
        
        this._init();
    }
    
    /**
     * Initialize the speech recognition engine
     */
    _init() {
        // Check for browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            this.isSupported = false;
            console.warn('VoiceEngine: Speech Recognition not supported in this browser');
            return;
        }
        
        this.isSupported = true;
        this.recognition = new SpeechRecognition();
        
        // Configure recognition
        this._configure();
        
        // Set up event handlers
        this._setupEventHandlers();
    }
    
    /**
     * Configure the speech recognition settings
     */
    _configure() {
        if (!this.recognition) return;
        
        this.recognition.continuous = this.continuous;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 3;
        this.recognition.lang = this.language;
    }
    
    /**
     * Set up all event handlers for the recognition engine
     */
    _setupEventHandlers() {
        if (!this.recognition) return;
        
        this.recognition.onstart = () => {
            this.isListening = true;
            this._emitStateChange('listening');
        };
        
        this.recognition.onend = () => {
            const wasListening = this.isListening;
            
            // Auto-restart if continuous mode is on and we were listening
            if (this.continuous && wasListening && this.isListening) {
                try {
                    this.recognition.start();
                } catch (e) {
                    // Ignore - may already be starting
                }
            } else {
                this.isListening = false;
                this._emitStateChange('stopped');
            }
        };
        
        this.recognition.onresult = (event) => {
            this._handleResult(event);
        };
        
        this.recognition.onerror = (event) => {
            this._handleError(event);
        };
        
        this.recognition.onnomatch = () => {
            this._emitStateChange('no-match');
        };
        
        this.recognition.onsoundstart = () => {
            this._emitStateChange('sound-detected');
        };
        
        this.recognition.onspeechstart = () => {
            this._emitStateChange('speech-detected');
        };
    }
    
    /**
     * Handle speech recognition results
     */
    _handleResult(event) {
        const results = event.results;
        const latestResult = results[results.length - 1];
        
        // Get the best transcript
        const transcript = latestResult[0].transcript.trim().toLowerCase();
        const confidence = latestResult[0].confidence;
        const isFinal = latestResult.isFinal;
        
        // Get alternatives
        const alternatives = [];
        for (let i = 0; i < latestResult.length; i++) {
            alternatives.push({
                transcript: latestResult[i].transcript.trim().toLowerCase(),
                confidence: latestResult[i].confidence
            });
        }
        
        // Emit result
        if (this.onResult) {
            this.onResult({
                transcript,
                confidence,
                isFinal,
                alternatives,
                meetsThreshold: confidence >= this.confidenceThreshold
            });
        }
    }
    
    /**
     * Handle recognition errors
     */
    _handleError(event) {
        const errorMap = {
            'no-speech': 'No speech was detected. Try speaking louder.',
            'audio-capture': 'No microphone was found or microphone access denied.',
            'not-allowed': 'Microphone permission was denied. Please allow access.',
            'network': 'Network error occurred. Retrying...',
            'aborted': 'Speech recognition was aborted.',
            'language-not-supported': 'The selected language is not supported.',
            'service-not-allowed': 'Speech recognition service is not allowed.'
        };
        
        const message = errorMap[event.error] || `Unknown error: ${event.error}`;
        
        // Don't stop listening for no-speech errors
        if (event.error === 'no-speech') {
            this._emitStateChange('no-speech');
            return;
        }
        
        // Auto-retry on network errors (common Web Speech API quirk)
        if (event.error === 'network' || event.error === 'aborted') {
            console.log('VoiceEngine: Network error, retrying in 500ms...');
            setTimeout(() => {
                if (this.isListening) {
                    try {
                        this.recognition.start();
                    } catch (e) {
                        console.log('VoiceEngine: Retry failed, will try on next onend');
                    }
                }
            }, 500);
            return;
        }
        
        // Stop listening on critical errors
        if (['not-allowed', 'audio-capture', 'service-not-allowed'].includes(event.error)) {
            this.isListening = false;
            this._emitStateChange('error');
        }
        
        if (this.onError) {
            this.onError({
                error: event.error,
                message
            });
        }
    }
    
    /**
     * Emit state change event
     */
    _emitStateChange(state) {
        if (this.onStateChange) {
            this.onStateChange(state, this.isListening);
        }
    }
    
    /**
     * Start listening for voice commands
     */
    start() {
        if (!this.isSupported) {
            this._handleError({ error: 'not-supported' });
            return false;
        }
        
        if (this.isListening) {
            return true;
        }
        
        try {
            this.recognition.start();
            return true;
        } catch (error) {
            console.error('VoiceEngine: Failed to start recognition', error);
            return false;
        }
    }
    
    /**
     * Stop listening for voice commands
     */
    stop() {
        if (!this.recognition) return;
        
        this.isListening = false;
        
        try {
            this.recognition.stop();
        } catch (error) {
            // Ignore - may already be stopped
        }
    }
    
    /**
     * Toggle listening state
     */
    toggle() {
        if (this.isListening) {
            this.stop();
        } else {
            this.start();
        }
        return this.isListening;
    }
    
    /**
     * Set the recognition language
     */
    setLanguage(lang) {
        this.language = lang;
        if (this.recognition) {
            this.recognition.lang = lang;
        }
    }
    
    /**
     * Set the confidence threshold
     */
    setConfidenceThreshold(threshold) {
        this.confidenceThreshold = threshold;
    }
    
    /**
     * Set continuous listening mode
     */
    setContinuous(continuous) {
        this.continuous = continuous;
        if (this.recognition) {
            this.recognition.continuous = continuous;
        }
    }
    
    /**
     * Check if browser supports speech recognition
     */
    static checkSupport() {
        return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    }
}

// Export for use
window.VoiceEngine = VoiceEngine;
