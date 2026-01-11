const { REST, Routes } = require('discord.js');
const { config } = require('dotenv');

config();

async function cleanCommands() {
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
    console.log('🧹 Nettoyage des commandes...\n');
    console.log('═══════════════════════════════════════════');
    console.log(`🏠 SUPPRESSION DES COMMANDES DU SERVEUR ${guildId}`);
    console.log('═══════════════════════════════════════════\n');
    
    try {
      const guildCommands = await rest.get(
        Routes.applicationGuildCommands(clientId, guildId)
      );
      
      if (guildCommands.length === 0) {
        console.log('   Aucune commande à supprimer sur ce serveur\n');
      } else {
        console.log(`   ${guildCommands.length} commande(s) trouvée(s)`);
        
        await rest.put(
          Routes.applicationGuildCommands(clientId, guildId),
          { body: [] }
        );
        
        console.log(`   ✅ ${guildCommands.length} commande(s) supprimée(s)\n`);
      }
    } catch (error) {
      console.log(`   ❌ Erreur: ${error.message}`);
      if (error.code === 50001) {
        console.log('   ⚠️  Le bot n\'a pas les permissions nécessaires sur ce serveur.');
        console.log('   💡 Assurez-vous que le bot a la permission "applications.commands" sur le serveur.\n');
      } else if (error.code === 10004) {
        console.log('   ⚠️  Le serveur (GUILD_ID) n\'existe pas ou est incorrect.\n');
      } else if (error.code === 50035) {
        console.log('   ⚠️  Le CLIENT_ID est incorrect.\n');
      } else {
        console.log(`   💡 Code d'erreur: ${error.code || 'N/A'}\n`);
      }
    }

    console.log('✨ Nettoyage terminé!');
  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error);
    process.exit(1);
  }
}

cleanCommands();

