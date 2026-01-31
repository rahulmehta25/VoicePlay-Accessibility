/**
 * VoicePlay - Command Mapper
 * Maps voice commands to keyboard keys and handles matching
 */

class CommandMapper {
    constructor() {
        // Default mappings for common gaming actions
        this.mappings = new Map();
        this.aliases = new Map(); // Alternative pronunciations
        
        // Initialize with default gaming mappings
        this._initDefaults();
    }
    
    /**
     * Initialize default command mappings
     */
    _initDefaults() {
        const defaults = [
            { command: 'jump', key: 'Space', keyCode: 32 },
            { command: 'left', key: 'ArrowLeft', keyCode: 37 },
            { command: 'right', key: 'ArrowRight', keyCode: 39 },
            { command: 'up', key: 'ArrowUp', keyCode: 38 },
            { command: 'down', key: 'ArrowDown', keyCode: 40 },
            { command: 'shoot', key: 'KeyX', keyCode: 88, display: 'X' },
            { command: 'action', key: 'KeyE', keyCode: 69, display: 'E' },
            { command: 'start', key: 'Enter', keyCode: 13 },
            { command: 'pause', key: 'Escape', keyCode: 27 },
        ];
        
        defaults.forEach(mapping => {
            this.addMapping(mapping.command, mapping.key, mapping.keyCode, mapping.display);
        });
        
        // Add common aliases
        this._initAliases();
    }
    
    /**
     * Initialize command aliases (alternative ways to say commands)
     */
    _initAliases() {
        const aliases = {
            'jump': ['hop', 'leap', 'spring', 'bounce'],
            'left': ['go left', 'move left'],
            'right': ['go right', 'move right'],
            'up': ['go up', 'move up', 'forward'],
            'down': ['go down', 'move down', 'back'],
            'shoot': ['fire', 'attack', 'blast'],
            'action': ['use', 'interact', 'activate'],
            'start': ['go', 'begin', 'play'],
            'pause': ['stop', 'wait', 'hold']
        };
        
        Object.entries(aliases).forEach(([command, aliasList]) => {
            aliasList.forEach(alias => {
                this.aliases.set(alias, command);
            });
        });
    }
    
    /**
     * Add a new command mapping
     */
    addMapping(command, key, keyCode = null, display = null) {
        const normalizedCommand = command.toLowerCase().trim();
        
        this.mappings.set(normalizedCommand, {
            command: normalizedCommand,
            key: key,
            keyCode: keyCode || this._getKeyCode(key),
            display: display || this._getDisplayName(key),
            timestamp: Date.now()
        });
        
        return this.mappings.get(normalizedCommand);
    }
    
    /**
     * Remove a command mapping
     */
    removeMapping(command) {
        const normalizedCommand = command.toLowerCase().trim();
        return this.mappings.delete(normalizedCommand);
    }
    
    /**
     * Update an existing mapping
     */
    updateMapping(command, newKey, newKeyCode = null, newDisplay = null) {
        return this.addMapping(command, newKey, newKeyCode, newDisplay);
    }
    
    /**
     * Get mapping for a command
     */
    getMapping(command) {
        const normalizedCommand = command.toLowerCase().trim();
        
        // Direct match
        if (this.mappings.has(normalizedCommand)) {
            return this.mappings.get(normalizedCommand);
        }
        
        // Check aliases
        if (this.aliases.has(normalizedCommand)) {
            const aliasTarget = this.aliases.get(normalizedCommand);
            return this.mappings.get(aliasTarget);
        }
        
        return null;
    }
    
    /**
     * Find the best matching command from speech input
     */
    findMatch(transcript) {
        const words = transcript.toLowerCase().trim();
        
        // First try exact match
        let mapping = this.getMapping(words);
        if (mapping) {
            return { mapping, matchType: 'exact', confidence: 1.0 };
        }
        
        // Try to find command within the transcript
        for (const [command, data] of this.mappings) {
            if (words.includes(command)) {
                return { mapping: data, matchType: 'contains', confidence: 0.9 };
            }
        }
        
        // Check aliases within transcript
        for (const [alias, targetCommand] of this.aliases) {
            if (words.includes(alias)) {
                const mapping = this.mappings.get(targetCommand);
                if (mapping) {
                    return { mapping, matchType: 'alias', confidence: 0.85 };
                }
            }
        }
        
        // Fuzzy match - find similar words
        const bestFuzzy = this._fuzzyMatch(words);
        if (bestFuzzy) {
            return bestFuzzy;
        }
        
        return null;
    }
    
    /**
     * Perform fuzzy matching for commands
     */
    _fuzzyMatch(transcript) {
        const words = transcript.split(/\s+/);
        let bestMatch = null;
        let bestScore = 0;
        
        for (const word of words) {
            for (const [command, data] of this.mappings) {
                const score = this._calculateSimilarity(word, command);
                if (score > bestScore && score >= 0.7) {
                    bestScore = score;
                    bestMatch = { mapping: data, matchType: 'fuzzy', confidence: score };
                }
            }
        }
        
        return bestMatch;
    }
    
    /**
     * Calculate string similarity (Levenshtein-based)
     */
    _calculateSimilarity(str1, str2) {
        const len1 = str1.length;
        const len2 = str2.length;
        
        if (len1 === 0) return len2 === 0 ? 1 : 0;
        if (len2 === 0) return 0;
        
        // Simple Levenshtein distance
        const matrix = [];
        
        for (let i = 0; i <= len1; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= len2; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= len1; i++) {
            for (let j = 1; j <= len2; j++) {
                const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
                matrix[i][j] = Math.min(
                    matrix[i - 1][j] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j - 1] + cost
                );
            }
        }
        
        const distance = matrix[len1][len2];
        const maxLen = Math.max(len1, len2);
        return 1 - distance / maxLen;
    }
    
    /**
     * Get all current mappings as an array
     */
    getAllMappings() {
        return Array.from(this.mappings.values());
    }
    
    /**
     * Set all mappings from an array
     */
    setAllMappings(mappingsArray) {
        this.mappings.clear();
        
        mappingsArray.forEach(mapping => {
            this.addMapping(mapping.command, mapping.key, mapping.keyCode, mapping.display);
        });
    }
    
    /**
     * Clear all mappings
     */
    clearMappings() {
        this.mappings.clear();
    }
    
    /**
     * Get display name for a key
     */
    _getDisplayName(key) {
        const displayNames = {
            'Space': '␣ Space',
            'ArrowLeft': '← Left',
            'ArrowRight': '→ Right',
            'ArrowUp': '↑ Up',
            'ArrowDown': '↓ Down',
            'Enter': '↵ Enter',
            'Escape': 'Esc',
            'Tab': '⇥ Tab',
            'Backspace': '⌫ Back',
            'ShiftLeft': '⇧ Shift',
            'ShiftRight': '⇧ Shift',
            'ControlLeft': 'Ctrl',
            'ControlRight': 'Ctrl',
            'AltLeft': 'Alt',
            'AltRight': 'Alt',
            'MetaLeft': '⌘ Cmd',
            'MetaRight': '⌘ Cmd'
        };
        
        if (displayNames[key]) {
            return displayNames[key];
        }
        
        // Handle letter keys (KeyA, KeyB, etc.)
        if (key.startsWith('Key')) {
            return key.slice(3);
        }
        
        // Handle digit keys (Digit1, Digit2, etc.)
        if (key.startsWith('Digit')) {
            return key.slice(5);
        }
        
        // Handle numpad keys
        if (key.startsWith('Numpad')) {
            return 'Num ' + key.slice(6);
        }
        
        return key;
    }
    
    /**
     * Get key code for a key
     */
    _getKeyCode(key) {
        const keyCodes = {
            'Space': 32,
            'ArrowLeft': 37,
            'ArrowUp': 38,
            'ArrowRight': 39,
            'ArrowDown': 40,
            'Enter': 13,
            'Escape': 27,
            'Tab': 9,
            'Backspace': 8,
            'ShiftLeft': 16,
            'ShiftRight': 16,
            'ControlLeft': 17,
            'ControlRight': 17,
            'AltLeft': 18,
            'AltRight': 18
        };
        
        if (keyCodes[key]) {
            return keyCodes[key];
        }
        
        // Letter keys
        if (key.startsWith('Key')) {
            return key.charCodeAt(3);
        }
        
        // Digit keys
        if (key.startsWith('Digit')) {
            return 48 + parseInt(key.slice(5));
        }
        
        return null;
    }
    
    /**
     * Simulate a key press (for the demo)
     */
    simulateKeyPress(mapping, targetElement = document) {
        const keydownEvent = new KeyboardEvent('keydown', {
            key: mapping.display || mapping.key,
            code: mapping.key,
            keyCode: mapping.keyCode,
            which: mapping.keyCode,
            bubbles: true,
            cancelable: true
        });
        
        const keyupEvent = new KeyboardEvent('keyup', {
            key: mapping.display || mapping.key,
            code: mapping.key,
            keyCode: mapping.keyCode,
            which: mapping.keyCode,
            bubbles: true,
            cancelable: true
        });
        
        targetElement.dispatchEvent(keydownEvent);
        
        // Small delay before keyup
        setTimeout(() => {
            targetElement.dispatchEvent(keyupEvent);
        }, 100);
        
        return { keydown: keydownEvent, keyup: keyupEvent };
    }
    
    /**
     * Add a custom alias for a command
     */
    addAlias(alias, targetCommand) {
        this.aliases.set(alias.toLowerCase().trim(), targetCommand.toLowerCase().trim());
    }
    
    /**
     * Remove an alias
     */
    removeAlias(alias) {
        return this.aliases.delete(alias.toLowerCase().trim());
    }
    
    /**
     * Export mappings as JSON
     */
    exportJSON() {
        return JSON.stringify({
            mappings: this.getAllMappings(),
            aliases: Array.from(this.aliases.entries())
        }, null, 2);
    }
    
    /**
     * Import mappings from JSON
     */
    importJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            
            if (data.mappings) {
                this.setAllMappings(data.mappings);
            }
            
            if (data.aliases) {
                this.aliases.clear();
                data.aliases.forEach(([alias, target]) => {
                    this.aliases.set(alias, target);
                });
            }
            
            return true;
        } catch (error) {
            console.error('CommandMapper: Failed to import JSON', error);
            return false;
        }
    }
}

// Export for use
window.CommandMapper = CommandMapper;
