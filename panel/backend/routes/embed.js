const embedManager = require('../../../utils/embedManager');

// GET /api/embed - Liste de tous les embeds
async function getEmbeds(request, reply) {
  try {
    const embeds = embedManager.getAllEmbeds();
    reply.send({ embeds });
  } catch (error) {
    console.error('Erreur récupération embeds:', error);
    reply.code(500).send({ error: error.message });
  }
}

// GET /api/embed/:id - Détails d'un embed
async function getEmbed(request, reply) {
  try {
    const { id } = request.params;
    const embed = embedManager.getEmbed(id);

    if (!embed) {
      return reply.code(404).send({ error: 'Embed non trouvé' });
    }

    reply.send({ embed });
  } catch (error) {
    console.error('Erreur récupération embed:', error);
    reply.code(500).send({ error: error.message });
  }
}

// POST /api/embed - Créer un nouvel embed
async function createEmbed(request, reply) {
  try {
    const { embedData, name } = request.body;

    if (!embedData || !name) {
      return reply.code(400).send({ error: 'Données embed et nom requis' });
    }

    const id = embedManager.createEmbed(embedData, name);
    reply.code(201).send({ id, message: 'Embed créé avec succès' });
  } catch (error) {
    console.error('Erreur création embed:', error);
    reply.code(500).send({ error: error.message });
  }
}

// PUT /api/embed/:id - Mettre à jour un embed
async function updateEmbed(request, reply) {
  try {
    const { id } = request.params;
    const { embedData, name } = request.body;

    embedManager.updateEmbed(id, embedData, name);
    reply.send({ message: 'Embed mis à jour avec succès' });
  } catch (error) {
    console.error('Erreur mise à jour embed:', error);
    reply.code(500).send({ error: error.message });
  }
}

// DELETE /api/embed/:id - Supprimer un embed
async function deleteEmbed(request, reply) {
  try {
    const { id } = request.params;
    embedManager.deleteEmbed(id);
    reply.send({ message: 'Embed supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression embed:', error);
    reply.code(500).send({ error: error.message });
  }
}

// POST /api/embed/:id/send - Envoyer un embed
async function sendEmbed(request, reply) {
  try {
    const { id } = request.params;
    const { channelId } = request.body;

    if (!channelId) {
      return reply.code(400).send({ error: 'Channel ID requis' });
    }

    const embed = embedManager.getEmbed(id);
    if (!embed) {
      return reply.code(404).send({ error: 'Embed non trouvé' });
    }

    // Ici on devrait envoyer via le bot Discord
    // Pour l'instant, on simule
    console.log(`Envoi embed "${embed.name}" vers channel ${channelId}`);

    reply.send({ message: 'Embed envoyé avec succès' });
  } catch (error) {
    console.error('Erreur envoi embed:', error);
    reply.code(500).send({ error: error.message });
  }
}

// POST /api/embed/:id/schedule - Programmer un embed
async function scheduleEmbed(request, reply) {
  try {
    const { id } = request.params;
    const { templateId, scheduleData } = request.body;

    const scheduleId = embedManager.scheduleEmbed(id, templateId, scheduleData);
    reply.code(201).send({ scheduleId, message: 'Programmation créée avec succès' });
  } catch (error) {
    console.error('Erreur programmation embed:', error);
    reply.code(500).send({ error: error.message });
  }
}

// GET /api/embed/templates - Liste des templates
async function getTemplates(request, reply) {
  try {
    // Templates prédéfinis
    const templates = [
      {
        id: 'announcement',
        name: 'Annonce',
        description: 'Pour annoncer des événements importants',
        category: 'communication'
      },
      {
        id: 'event',
        name: 'Événement',
        description: 'Pour promouvoir un événement',
        category: 'event'
      },
      {
        id: 'news',
        name: 'Actualité',
        description: 'Pour partager des nouvelles',
        category: 'information'
      },
      {
        id: 'poll',
        name: 'Sondage',
        description: 'Pour créer un sondage interactif',
        category: 'interaction'
      },
      {
        id: 'welcome',
        name: 'Bienvenue',
        description: 'Message de bienvenue personnalisé',
        category: 'welcome'
      }
    ];

    reply.send({ templates });
  } catch (error) {
    console.error('Erreur récupération templates:', error);
    reply.code(500).send({ error: error.message });
  }
}

// GET /api/embed/scheduled - Liste des programmations
async function getScheduled(request, reply) {
  try {
    const scheduled = embedManager.getScheduledEmbeds();
    reply.send({ scheduled });
  } catch (error) {
    console.error('Erreur récupération programmations:', error);
    reply.code(500).send({ error: error.message });
  }
}

// GET /api/embed/channels/list - Liste des salons Discord
async function getChannels(request, reply) {
  try {
    const client = request.server.discordClient;
    const { GUILD_ID } = process.env;

    if (!client || !GUILD_ID) {
      return reply.code(500).send({ error: 'Client Discord ou GUILD_ID non disponible' });
    }

    const guild = client.guilds.cache.get(GUILD_ID);
    if (!guild) {
      return reply.code(404).send({ error: 'Serveur Discord non trouvé' });
    }

    // Récupérer tous les salons textuels
    const channels = guild.channels.cache
      .filter(channel =>
        channel.type === 0 && // GUILD_TEXT
        channel.permissionsFor(client.user).has('SendMessages')
      )
      .map(channel => ({
        id: channel.id,
        name: channel.name,
        position: channel.position,
        parentId: channel.parentId,
        parentName: channel.parent?.name || null
      }))
      .sort((a, b) => {
        // Trier par catégorie puis par position
        if (a.parentId !== b.parentId) {
          if (!a.parentId) return -1;
          if (!b.parentId) return 1;
          return a.parentName.localeCompare(b.parentName);
        }
        return a.position - b.position;
      });

    reply.send({ channels });
  } catch (error) {
    console.error('Erreur récupération salons:', error);
    reply.code(500).send({ error: error.message });
  }
}

module.exports = async function(fastify) {
  fastify.get('/', getEmbeds);
  fastify.get('/:id', getEmbed);
  fastify.post('/', createEmbed);
  fastify.put('/:id', updateEmbed);
  fastify.delete('/:id', deleteEmbed);
  fastify.post('/:id/send', sendEmbed);
  fastify.post('/:id/schedule', scheduleEmbed);
  fastify.get('/templates/list', getTemplates);
  fastify.get('/scheduled/list', getScheduled);
  fastify.get('/channels/list', getChannels);
};