require('dotenv').config();

const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction, Partials.GuildMember]
});

// Collections
client.commands = new Collection();
client.buttons = new Collection();

// Chargement des commandes
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  
  if (command.data) {
    if (command.execute) {
      client.commands.set(command.data.name, command);
    } else if (command.run) {
      client.commands.set(command.data.name, command);
    }
    console.log(`✅ Commande chargée : ${command.data.name}`);
  }
}

// Chargement des boutons
const buttonsPath = path.join(__dirname, 'buttons');
if (fs.existsSync(buttonsPath)) {
  const buttonFiles = fs.readdirSync(buttonsPath).filter(file => file.endsWith('.js'));
  
  for (const file of buttonFiles) {
    const button = require(path.join(buttonsPath, file));
    if (button.name && button.runInteraction) {
      client.buttons.set(button.name, button);
      console.log(`🔘 Bouton chargé : ${button.name}`);
    } else if (button.button && button.button.customId) {
      client.buttons.set(button.button.customId, button);
      console.log(`🔘 Bouton chargé : ${button.button.customId}`);
    }
  }
}

// Chargement des événements
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
  console.log(`📅 Événement chargé : ${event.name}`);
}

// Handlers pour les erreurs process (pas des events Discord)
process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});

// Connexion
const token = process.env.TOKEN || process.env.DISCORD_TOKEN;
if (!token) {
  console.error('❌ TOKEN non défini dans le .env');
  process.exit(1);
}

client.login(token)
  .then(() => console.log('🔄 Connexion en cours...'))
  .catch((error) => {
    console.error('❌ Impossible de se connecter:', error.message);
    process.exit(1);
  });

