const { REST, Routes } = require('discord.js');
const { config } = require('dotenv');
const fs = require('fs');
const path = require('path');

config();

async function deployCommands() {
  const token = process.env.TOKEN || process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;
  
  if (!token) {
    console.error('❌ TOKEN non défini dans les variables d\'environnement');
    process.exit(1);
  }

  if (!clientId) {
    console.error('❌ CLIENT_ID non défini dans les variables d\'environnement');
    process.exit(1);
  }

  if (!guildId) {
    console.error('❌ GUILD_ID non défini dans les variables d\'environnement');
    console.log('⚠️ Le bot doit être déployé en mode GUILD uniquement');
    process.exit(1);
  }

  const commandsPath = path.join(__dirname, '..', 'commands');
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

  const commands = [];

  for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    delete require.cache[require.resolve(filePath)];
    const command = require(filePath);

    if ('data' in command && ('execute' in command || 'run' in command)) {
      commands.push(command.data.toJSON());
      console.log(`📦 Commande chargée: /${command.data.name}`);
    } else {
      console.warn(`⚠️ Commande ignorée: ${file} (format invalide)`);
    }
  }

  if (commands.length === 0) {
    console.log('⚠️ Aucune commande à déployer');
    return;
  }

  const rest = new REST({ version: '10' }).setToken(token);

  try {
    console.log(`\n🚀 Déploiement de ${commands.length} commande(s) en mode GUILD...\n`);
    console.log(`📍 Serveur: ${guildId}\n`);

    const data = await rest.put(
      Routes.applicationGuildCommands(clientId, guildId),
      { body: commands }
    );

    console.log(`✅ ${data.length} commande(s) déployée(s) sur le serveur`);
    console.log('\n✨ Déploiement terminé!');
    console.log('ℹ️  Les commandes guild sont disponibles immédiatement.');
  } catch (error) {
    console.error('❌ Erreur lors du déploiement:', error.message);
    if (error.code === 50001) {
      console.error('⚠️  Le bot n\'a pas les permissions nécessaires sur ce serveur.');
      console.error('💡 Assurez-vous que le bot a la permission "applications.commands" sur le serveur.');
    } else if (error.code === 10004) {
      console.error('⚠️  Le serveur (GUILD_ID) n\'existe pas ou est incorrect.');
    } else if (error.code === 50035) {
      console.error('⚠️  Le CLIENT_ID est incorrect.');
    } else {
      console.error(`💡 Code d'erreur: ${error.code || 'N/A'}`);
      if (error.code) {
        console.error('💡 Erreur complète:', error);
      }
    }
    process.exit(1);
  }
}

deployCommands();

