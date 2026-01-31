/**
 * VoicePlay - Profile Manager
 * Handles saving, loading, and managing command profiles
 */

class ProfileManager {
    constructor(storageKey = 'voiceplay_profiles') {
        this.storageKey = storageKey;
        this.profiles = {};
        this.activeProfileName = 'default';
        
        // Callbacks
        this.onProfileChange = null;
        this.onProfilesUpdate = null;
        
        // Load saved profiles
        this._loadFromStorage();
        
        // Ensure default profile exists
        this._ensureDefault();
    }
    
    /**
     * Ensure default profile exists
     */
    _ensureDefault() {
        if (!this.profiles['default']) {
            this.profiles['default'] = {
                name: 'default',
                displayName: 'Default',
                description: 'Default gaming controls',
                mappings: this._getDefaultMappings(),
                settings: this._getDefaultSettings(),
                created: Date.now(),
                modified: Date.now()
            };
            this._saveToStorage();
        }
    }
    
    /**
     * Get default command mappings
     */
    _getDefaultMappings() {
        return [
            { command: 'jump', key: 'Space', keyCode: 32, display: '␣ Space' },
            { command: 'left', key: 'ArrowLeft', keyCode: 37, display: '← Left' },
            { command: 'right', key: 'ArrowRight', keyCode: 39, display: '→ Right' },
            { command: 'up', key: 'ArrowUp', keyCode: 38, display: '↑ Up' },
            { command: 'down', key: 'ArrowDown', keyCode: 40, display: '↓ Down' },
            { command: 'shoot', key: 'KeyX', keyCode: 88, display: 'X' },
            { command: 'action', key: 'KeyE', keyCode: 69, display: 'E' },
            { command: 'start', key: 'Enter', keyCode: 13, display: '↵ Enter' },
            { command: 'pause', key: 'Escape', keyCode: 27, display: 'Esc' }
        ];
    }
    
    /**
     * Get default settings
     */
    _getDefaultSettings() {
        return {
            language: 'en-US',
            confidenceThreshold: 0.7,
            continuous: true
        };
    }
    
    /**
     * Load profiles from localStorage
     */
    _loadFromStorage() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                const data = JSON.parse(saved);
                this.profiles = data.profiles || {};
                this.activeProfileName = data.activeProfile || 'default';
            }
        } catch (error) {
            console.error('ProfileManager: Failed to load from storage', error);
            this.profiles = {};
            this.activeProfileName = 'default';
        }
    }
    
    /**
     * Save profiles to localStorage
     */
    _saveToStorage() {
        try {
            const data = {
                profiles: this.profiles,
                activeProfile: this.activeProfileName,
                lastSaved: Date.now()
            };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('ProfileManager: Failed to save to storage', error);
            return false;
        }
    }
    
    /**
     * Emit profile change event
     */
    _emitProfileChange(profileName) {
        if (this.onProfileChange) {
            this.onProfileChange(this.getProfile(profileName), profileName);
        }
    }
    
    /**
     * Emit profiles update event
     */
    _emitProfilesUpdate() {
        if (this.onProfilesUpdate) {
            this.onProfilesUpdate(this.getProfileList());
        }
    }
    
    /**
     * Get a profile by name
     */
    getProfile(name) {
        return this.profiles[name] || null;
    }
    
    /**
     * Get the currently active profile
     */
    getActiveProfile() {
        return this.profiles[this.activeProfileName] || this.profiles['default'];
    }
    
    /**
     * Get the active profile name
     */
    getActiveProfileName() {
        return this.activeProfileName;
    }
    
    /**
     * Get list of all profile names
     */
    getProfileList() {
        return Object.keys(this.profiles).map(name => ({
            name: name,
            displayName: this.profiles[name].displayName || name,
            description: this.profiles[name].description || '',
            isActive: name === this.activeProfileName
        }));
    }
    
    /**
     * Set the active profile
     */
    setActiveProfile(name) {
        if (!this.profiles[name]) {
            console.error(`ProfileManager: Profile '${name}' not found`);
            return false;
        }
        
        this.activeProfileName = name;
        this._saveToStorage();
        this._emitProfileChange(name);
        return true;
    }
    
    /**
     * Create a new profile
     */
    createProfile(name, displayName = null, description = '', basedOn = null) {
        // Normalize name
        const normalizedName = name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
        
        if (this.profiles[normalizedName]) {
            console.error(`ProfileManager: Profile '${normalizedName}' already exists`);
            return null;
        }
        
        // Get base mappings
        let baseMappings;
        let baseSettings;
        
        if (basedOn && this.profiles[basedOn]) {
            baseMappings = JSON.parse(JSON.stringify(this.profiles[basedOn].mappings));
            baseSettings = JSON.parse(JSON.stringify(this.profiles[basedOn].settings));
        } else {
            baseMappings = this._getDefaultMappings();
            baseSettings = this._getDefaultSettings();
        }
        
        // Create profile
        this.profiles[normalizedName] = {
            name: normalizedName,
            displayName: displayName || name,
            description: description,
            mappings: baseMappings,
            settings: baseSettings,
            created: Date.now(),
            modified: Date.now()
        };
        
        this._saveToStorage();
        this._emitProfilesUpdate();
        
        return this.profiles[normalizedName];
    }
    
    /**
     * Update profile mappings
     */
    updateProfileMappings(name, mappings) {
        if (!this.profiles[name]) {
            console.error(`ProfileManager: Profile '${name}' not found`);
            return false;
        }
        
        this.profiles[name].mappings = mappings;
        this.profiles[name].modified = Date.now();
        
        this._saveToStorage();
        
        if (name === this.activeProfileName) {
            this._emitProfileChange(name);
        }
        
        return true;
    }
    
    /**
     * Update profile settings
     */
    updateProfileSettings(name, settings) {
        if (!this.profiles[name]) {
            console.error(`ProfileManager: Profile '${name}' not found`);
            return false;
        }
        
        this.profiles[name].settings = {
            ...this.profiles[name].settings,
            ...settings
        };
        this.profiles[name].modified = Date.now();
        
        this._saveToStorage();
        
        if (name === this.activeProfileName) {
            this._emitProfileChange(name);
        }
        
        return true;
    }
    
    /**
     * Update profile metadata
     */
    updateProfileMetadata(name, metadata) {
        if (!this.profiles[name]) {
            console.error(`ProfileManager: Profile '${name}' not found`);
            return false;
        }
        
        if (metadata.displayName !== undefined) {
            this.profiles[name].displayName = metadata.displayName;
        }
        if (metadata.description !== undefined) {
            this.profiles[name].description = metadata.description;
        }
        
        this.profiles[name].modified = Date.now();
        this._saveToStorage();
        this._emitProfilesUpdate();
        
        return true;
    }
    
    /**
     * Delete a profile
     */
    deleteProfile(name) {
        if (name === 'default') {
            console.error('ProfileManager: Cannot delete default profile');
            return false;
        }
        
        if (!this.profiles[name]) {
            console.error(`ProfileManager: Profile '${name}' not found`);
            return false;
        }
        
        // If deleting active profile, switch to default
        if (name === this.activeProfileName) {
            this.activeProfileName = 'default';
            this._emitProfileChange('default');
        }
        
        delete this.profiles[name];
        this._saveToStorage();
        this._emitProfilesUpdate();
        
        return true;
    }
    
    /**
     * Rename a profile
     */
    renameProfile(oldName, newName, newDisplayName = null) {
        if (oldName === 'default') {
            console.error('ProfileManager: Cannot rename default profile');
            return false;
        }
        
        if (!this.profiles[oldName]) {
            console.error(`ProfileManager: Profile '${oldName}' not found`);
            return false;
        }
        
        const normalizedNewName = newName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
        
        if (this.profiles[normalizedNewName]) {
            console.error(`ProfileManager: Profile '${normalizedNewName}' already exists`);
            return false;
        }
        
        // Copy to new name
        this.profiles[normalizedNewName] = {
            ...this.profiles[oldName],
            name: normalizedNewName,
            displayName: newDisplayName || newName,
            modified: Date.now()
        };
        
        // Update active profile if needed
        if (this.activeProfileName === oldName) {
            this.activeProfileName = normalizedNewName;
        }
        
        // Delete old
        delete this.profiles[oldName];
        
        this._saveToStorage();
        this._emitProfilesUpdate();
        
        return true;
    }
    
    /**
     * Duplicate a profile
     */
    duplicateProfile(sourceName, newName, newDisplayName = null) {
        return this.createProfile(
            newName,
            newDisplayName || `${this.profiles[sourceName]?.displayName || sourceName} (Copy)`,
            this.profiles[sourceName]?.description || '',
            sourceName
        );
    }
    
    /**
     * Export all profiles as JSON
     */
    exportAllJSON() {
        return JSON.stringify({
            version: '1.0',
            exported: new Date().toISOString(),
            profiles: this.profiles,
            activeProfile: this.activeProfileName
        }, null, 2);
    }
    
    /**
     * Export a single profile as JSON
     */
    exportProfileJSON(name) {
        if (!this.profiles[name]) {
            return null;
        }
        
        return JSON.stringify({
            version: '1.0',
            exported: new Date().toISOString(),
            profile: this.profiles[name]
        }, null, 2);
    }
    
    /**
     * Import profiles from JSON
     */
    importJSON(jsonString, overwrite = false) {
        try {
            const data = JSON.parse(jsonString);
            
            // Single profile import
            if (data.profile) {
                const profile = data.profile;
                const name = profile.name;
                
                if (this.profiles[name] && !overwrite) {
                    // Create with new name
                    return this.createProfile(
                        name + '_imported',
                        profile.displayName + ' (Imported)',
                        profile.description
                    );
                }
                
                this.profiles[name] = profile;
                this._saveToStorage();
                this._emitProfilesUpdate();
                return profile;
            }
            
            // Multiple profiles import
            if (data.profiles) {
                const importedNames = [];
                
                Object.entries(data.profiles).forEach(([name, profile]) => {
                    if (name === 'default' && !overwrite) {
                        // Skip default unless overwriting
                        return;
                    }
                    
                    if (this.profiles[name] && !overwrite) {
                        // Create with new name
                        const newName = name + '_imported';
                        profile.name = newName;
                        profile.displayName = (profile.displayName || name) + ' (Imported)';
                        this.profiles[newName] = profile;
                        importedNames.push(newName);
                    } else {
                        this.profiles[name] = profile;
                        importedNames.push(name);
                    }
                });
                
                this._saveToStorage();
                this._emitProfilesUpdate();
                return importedNames;
            }
            
            return null;
        } catch (error) {
            console.error('ProfileManager: Failed to import JSON', error);
            return null;
        }
    }
    
    /**
     * Reset to defaults (clear all and recreate default)
     */
    resetToDefaults() {
        this.profiles = {};
        this.activeProfileName = 'default';
        this._ensureDefault();
        this._emitProfilesUpdate();
        this._emitProfileChange('default');
    }
    
    /**
     * Get game-specific preset profiles
     */
    static getPresets() {
        return {
            'platformer': {
                displayName: 'Platformer',
                description: 'Optimized for side-scrolling platformer games',
                mappings: [
                    { command: 'jump', key: 'Space', keyCode: 32, display: '␣ Space' },
                    { command: 'left', key: 'ArrowLeft', keyCode: 37, display: '← Left' },
                    { command: 'right', key: 'ArrowRight', keyCode: 39, display: '→ Right' },
                    { command: 'duck', key: 'ArrowDown', keyCode: 40, display: '↓ Down' },
                    { command: 'run', key: 'ShiftLeft', keyCode: 16, display: 'Shift' },
                    { command: 'attack', key: 'KeyX', keyCode: 88, display: 'X' }
                ]
            },
            'fps': {
                displayName: 'FPS / Shooter',
                description: 'Optimized for first-person shooter games',
                mappings: [
                    { command: 'forward', key: 'KeyW', keyCode: 87, display: 'W' },
                    { command: 'back', key: 'KeyS', keyCode: 83, display: 'S' },
                    { command: 'left', key: 'KeyA', keyCode: 65, display: 'A' },
                    { command: 'right', key: 'KeyD', keyCode: 68, display: 'D' },
                    { command: 'jump', key: 'Space', keyCode: 32, display: '␣ Space' },
                    { command: 'crouch', key: 'ControlLeft', keyCode: 17, display: 'Ctrl' },
                    { command: 'reload', key: 'KeyR', keyCode: 82, display: 'R' },
                    { command: 'use', key: 'KeyE', keyCode: 69, display: 'E' }
                ]
            },
            'racing': {
                displayName: 'Racing',
                description: 'Optimized for racing games',
                mappings: [
                    { command: 'gas', key: 'ArrowUp', keyCode: 38, display: '↑ Up' },
                    { command: 'brake', key: 'ArrowDown', keyCode: 40, display: '↓ Down' },
                    { command: 'left', key: 'ArrowLeft', keyCode: 37, display: '← Left' },
                    { command: 'right', key: 'ArrowRight', keyCode: 39, display: '→ Right' },
                    { command: 'nitro', key: 'Space', keyCode: 32, display: '␣ Space' },
                    { command: 'honk', key: 'KeyH', keyCode: 72, display: 'H' }
                ]
            },
            'rpg': {
                displayName: 'RPG / Adventure',
                description: 'Optimized for role-playing games',
                mappings: [
                    { command: 'up', key: 'KeyW', keyCode: 87, display: 'W' },
                    { command: 'down', key: 'KeyS', keyCode: 83, display: 'S' },
                    { command: 'left', key: 'KeyA', keyCode: 65, display: 'A' },
                    { command: 'right', key: 'KeyD', keyCode: 68, display: 'D' },
                    { command: 'interact', key: 'KeyE', keyCode: 69, display: 'E' },
                    { command: 'inventory', key: 'KeyI', keyCode: 73, display: 'I' },
                    { command: 'map', key: 'KeyM', keyCode: 77, display: 'M' },
                    { command: 'attack', key: 'Space', keyCode: 32, display: '␣ Space' }
                ]
            }
        };
    }
    
    /**
     * Apply a preset to create a new profile
     */
    applyPreset(presetName, profileName = null) {
        const presets = ProfileManager.getPresets();
        const preset = presets[presetName];
        
        if (!preset) {
            console.error(`ProfileManager: Preset '${presetName}' not found`);
            return null;
        }
        
        const name = profileName || presetName;
        
        // Delete if exists
        if (this.profiles[name] && name !== 'default') {
            delete this.profiles[name];
        }
        
        // Create new profile with preset
        this.profiles[name] = {
            name: name,
            displayName: preset.displayName,
            description: preset.description,
            mappings: JSON.parse(JSON.stringify(preset.mappings)),
            settings: this._getDefaultSettings(),
            created: Date.now(),
            modified: Date.now()
        };
        
        this._saveToStorage();
        this._emitProfilesUpdate();
        
        return this.profiles[name];
    }
}

// Export for use
window.ProfileManager = ProfileManager;
