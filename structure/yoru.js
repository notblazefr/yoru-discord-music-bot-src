const { Client, GatewayIntentBits, Collection } = require('discord.js');
const path = require('path');
const DatabaseManager = require('./database'); // 🗄️ Import our new SQLite DB manager
require('dotenv').config();

class Yoru extends Client {
    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent
            ]
        });

        this.commands = new Collection();
        this.voiceTimeouts = new Map();
        this.config = require('../config.json');

        // Instantiate the dedicated SQLite manager layer
        this.db = new DatabaseManager(this);

        this.boot();
    }

    async boot() {
        const requiredEnv = ['TOKEN', 'CLIENT_ID', 'LAVALINK_HOST', 'LAVALINK_PORT', 'LAVALINK_PASSWORD'];
        const missingEnv = requiredEnv.filter(key => !process.env[key]?.trim());
        const port = Number(process.env.LAVALINK_PORT);
        if (missingEnv.length) {
            throw new Error(`Missing required environment variable(s): ${missingEnv.join(', ')}. Configure your .env file before starting Yoru.`);
        }
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            throw new Error('LAVALINK_PORT must be a valid TCP port between 1 and 65535.');
        }

        try {
            // Orchestrate core framework systems
            require(path.join(__dirname, '../handles/lavalinkHandler'))(this);
            require(path.join(__dirname, '../handles/eventHandler'))(this); 
            require(path.join(__dirname, '../handles/CmdHandler'))(this);
            require(path.join(__dirname, '../handles/chatHandler'))(this);
        } catch (error) {
            console.error('❌ [CRITICAL] Failed to wire up application handles:', error);
            throw error;
        }

        await this.login(process.env.TOKEN);
    }
}

module.exports = Yoru;