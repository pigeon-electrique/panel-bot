const fs = require('node:fs');
const path = require('node:path');

const configPath = path.join(__dirname, '..', 'data', 'guilds.json');

// Lire la config actuelle
function loadConfigs() {
    if (!fs.existsSync(configPath)) return {};
    return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
}

// Sauvegarder une config complète
function saveConfigs(configs) {
    fs.writeFileSync(configPath, JSON.stringify(configs, null, 2), 'utf-8');
}

// Obtenir la config d’un serveur
function getGuildConfig(guildId) {
    const configs = loadConfigs();
    return configs[guildId] || null;
}

// Définir/mettre à jour la config d’un serveur
function setGuildConfig(guildId, newConfig) {
    const configs = loadConfigs();
    configs[guildId] = newConfig;
    saveConfigs(configs);
}

// Supprimer la config d’un serveur
function deleteGuildConfig(guildId) {
    const configs = loadConfigs();
    delete configs[guildId];
    saveConfigs(configs);
}

// Initialiser une config vide pour un nouveau serveur
function initGuildConfig(guildId) {
    const configs = loadConfigs();
    if (!configs[guildId]) {
        configs[guildId] = {
            HistoriqueSalonId: null,
            LogChannelId: null,
            InactivityLogChannelId: null,
            InactivityReturnChannelId: null,
            InactifRoleId: null,
            RasData: {},
            PreviousRoles: {}
        };
        saveConfigs(configs);
    }
}

module.exports = {
    getGuildConfig,
    setGuildConfig,
    deleteGuildConfig,
    initGuildConfig
};