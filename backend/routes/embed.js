// routes/embed.js
const fs = require('fs').promises
const path = require('path')

// Initialiser le client Discord
const { Client, GatewayIntentBits } = require('discord.js')
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
})

// client.login(process.env.DISCORD_TOKEN) // Commenté pour les tests

async function embedRoutes(fastify, options) {
  // Route pour récupérer les canaux
  fastify.get('/channels', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const guild = client.guilds.cache.get(request.user.guildId)
      if (!guild) return reply.code(404).send({ error: 'Serveur non trouvé' })

      const channels = guild.channels.cache
        .filter(channel => channel.type === 0) // TEXT CHANNELS
        .map(channel => ({
          id: channel.id,
          name: channel.name,
          type: channel.type,
          position: channel.position
        }))
        .sort((a, b) => a.position - b.position)

      reply.send({ channels })
    } catch (error) {
      console.error('Erreur lors de la récupération des canaux:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour sauvegarder un embed
  fastify.post('/save', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const { name, data } = request.body
      const embedData = {
        id: Date.now().toString(),
        name,
        data,
        createdAt: new Date().toISOString(),
        userId: request.user.id,
        guildId: request.user.guildId
      }

      // Sauvegarder dans un fichier JSON
      const embedsPath = path.join(__dirname, '../../data/embeds.json')
      let embeds = []
      try {
        const data = await fs.readFile(embedsPath, 'utf8')
        embeds = JSON.parse(data)
      } catch (error) {
        // Fichier n'existe pas encore
      }

      embeds.push(embedData)
      await fs.writeFile(embedsPath, JSON.stringify(embeds, null, 2))

      reply.send({ success: true, embed: embedData })
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour récupérer les embeds sauvegardés
  fastify.get('/saved', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const embedsPath = path.join(__dirname, '../../data/embeds.json')
      let embeds = []
      try {
        const data = await fs.readFile(embedsPath, 'utf8')
        embeds = JSON.parse(data)
      } catch (error) {
        // Fichier n'existe pas encore
      }

      // Filtrer par utilisateur et serveur
      const userEmbeds = embeds.filter(embed =>
        embed.userId === request.user.id && embed.guildId === request.user.guildId
      )

      reply.send({ embeds: userEmbeds })
    } catch (error) {
      console.error('Erreur lors du chargement des embeds:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour envoyer un embed
  fastify.post('/send', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const { embed, channelId, schedule } = request.body

      const guild = client.guilds.cache.get(request.user.guildId)
      if (!guild) return reply.code(404).send({ error: 'Serveur non trouvé' })

      const channel = guild.channels.cache.get(channelId)
      if (!channel) return reply.code(404).send({ error: 'Salon non trouvé' })

      // Convertir l'embed en format Discord.js
      const discordEmbed = {
        title: embed.title,
        description: embed.description,
        color: parseInt(embed.color.replace('#', ''), 16),
        footer: embed.footer.text ? {
          text: embed.footer.text,
          iconURL: embed.footer.icon_url
        } : undefined,
        image: embed.image.url ? { url: embed.image.url } : undefined,
        thumbnail: embed.thumbnail.url ? { url: embed.thumbnail.url } : undefined,
        author: embed.author.name ? {
          name: embed.author.name,
          iconURL: embed.author.icon_url
        } : undefined,
        fields: embed.fields.map(field => ({
          name: field.name,
          value: field.value,
          inline: field.inline
        }))
      }

      // Créer les boutons si présents
      const components = embed.buttons && embed.buttons.length > 0 ? [{
        type: 1, // ACTION_ROW
        components: embed.buttons.map(button => ({
          type: 2, // BUTTON
          style: getButtonStyle(button.style),
          label: button.label,
          url: button.url
        }))
      }] : []

      if (schedule && schedule.enabled) {
        // Programmation future - pour l'instant, envoyer immédiatement
        // TODO: Implémenter la programmation avec un scheduler
        console.log('Programmation demandée pour:', schedule)
      }

      await channel.send({
        embeds: [discordEmbed],
        components: components.length > 0 ? components : undefined
      })

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })
}

function getButtonStyle(style) {
  const styles = {
    primary: 1,
    secondary: 2,
    success: 3,
    danger: 4,
    link: 5
  }
  return styles[style] || 1
}

module.exports = embedRoutes