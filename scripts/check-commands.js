const { REST, Routes } = require('discord.js');
const { config } = require('dotenv');

config();

async function checkCommands() {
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
    process.exit(1);
  }

  const rest = new REST({ version: '10' }).setToken(token);

  try {
    console.log('🔍 Vérification des commandes enregistrées...\n');
    console.log('═══════════════════════════════════════════');
    console.log(`🏠 COMMANDES DU SERVEUR ${guildId}`);
    console.log('═══════════════════════════════════════════\n');
    
    const guildCommands = await rest.get(
      Routes.applicationGuildCommands(clientId, guildId)
    );
    
    if (guildCommands.length === 0) {
      console.log('   Aucune commande enregistrée sur ce serveur\n');
    } else {
      console.log(`   ${guildCommands.length} commande(s) trouvée(s):\n`);
      for (const cmd of guildCommands) {
        console.log(`   📍 /${cmd.name}`);
        console.log(`      ID: ${cmd.id}`);
        console.log(`      Description: ${cmd.description}`);
        if (cmd.options && cmd.options.length > 0) {
          console.log(`      Options: ${cmd.options.map(o => o.name).join(', ')}`);
        }
        console.log('');
      }
    }

    console.log('✅ Vérification terminée!');
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error.message);
    if (error.code === 50001) {
      console.error('⚠️  Le bot n\'a pas les permissions nécessaires sur ce serveur.');
      console.error('💡 Assurez-vous que le bot a la permission "applications.commands" sur le serveur.');
    } else if (error.code === 10004) {
      console.error('⚠️  Le serveur (GUILD_ID) n\'existe pas ou est incorrect.');
    } else if (error.code === 50035) {
      console.error('⚠️  Le CLIENT_ID est incorrect.');
    } else {
      console.error(`💡 Code d'erreur: ${error.code || 'N/A'}`);
    }
    process.exit(1);
  }
}

checkCommands();

