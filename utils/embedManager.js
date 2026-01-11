const fs = require('fs');
const path = require('path');

const EMBEDS_FILE = path.join(__dirname, '../data/embeds.json');

class EmbedManager {
  constructor() {
    this.data = this.loadEmbeds();
  }

  loadEmbeds() {
    try {
      if (fs.existsSync(EMBEDS_FILE)) {
        const content = fs.readFileSync(EMBEDS_FILE, 'utf8');
        return JSON.parse(content);
      }
    } catch (error) {
      console.error('Erreur lecture embeds:', error.message);
    }
    return {
      embeds: {},
      templates: {},
      scheduled: [],
      lastUpdated: new Date().toISOString()
    };
  }

  saveEmbeds() {
    try {
      fs.writeFileSync(EMBEDS_FILE, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Erreur sauvegarde embeds:', error.message);
    }
  }

  // Créer un nouvel embed
  createEmbed(embedData, name) {
    const id = Date.now().toString();
    this.data.embeds[id] = {
      id,
      name,
      data: embedData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.saveEmbeds();
    return id;
  }

  // Mettre à jour un embed
  updateEmbed(id, embedData, name) {
    if (!this.data.embeds[id]) {
      throw new Error('Embed non trouvé');
    }
    this.data.embeds[id].name = name || this.data.embeds[id].name;
    this.data.embeds[id].data = embedData;
    this.data.embeds[id].updatedAt = new Date().toISOString();
    this.saveEmbeds();
  }

  // Supprimer un embed
  deleteEmbed(id) {
    if (!this.data.embeds[id]) {
      throw new Error('Embed non trouvé');
    }
    delete this.data.embeds[id];
    this.saveEmbeds();
  }

  // Obtenir tous les embeds
  getAllEmbeds() {
    return Object.values(this.data.embeds).sort((a, b) =>
      new Date(b.updatedAt) - new Date(a.updatedAt)
    );
  }

  // Obtenir un embed par ID
  getEmbed(id) {
    return this.data.embeds[id] || null;
  }

  // Créer un template d'envoi
  createTemplate(templateData) {
    const id = Date.now().toString();
    this.data.templates[id] = {
      id,
      ...templateData,
      createdAt: new Date().toISOString()
    };
    this.saveEmbeds();
    return id;
  }

  // Programmer un envoi
  scheduleEmbed(embedId, templateId, scheduleData) {
    const schedule = {
      id: Date.now().toString(),
      embedId,
      templateId,
      schedule: scheduleData,
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      nextRun: this.calculateNextRun(scheduleData)
    };
    this.data.scheduled.push(schedule);
    this.saveEmbeds();
    return schedule.id;
  }

  // Calculer la prochaine exécution
  calculateNextRun(scheduleData) {
    const now = new Date();
    const { type, dates, time, repeat } = scheduleData;

    if (type === 'once') {
      const [date, timeStr] = dates[0].split('T');
      return new Date(`${date}T${time}`).toISOString();
    }

    if (type === 'daily') {
      const [hours, minutes] = time.split(':');
      const nextRun = new Date(now);
      nextRun.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      if (nextRun <= now) {
        nextRun.setDate(nextRun.getDate() + 1);
      }
      return nextRun.toISOString();
    }

    if (type === 'weekly') {
      const [hours, minutes] = time.split(':');
      const nextRun = new Date(now);
      nextRun.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      // Trouver le prochain jour de la semaine
      const currentDay = now.getDay();
      const targetDays = scheduleData.days || [];
      let daysToAdd = 7; // Maximum une semaine

      for (const targetDay of targetDays) {
        let diff = targetDay - currentDay;
        if (diff <= 0) diff += 7;
        if (diff < daysToAdd) daysToAdd = diff;
      }

      nextRun.setDate(nextRun.getDate() + daysToAdd);
      return nextRun.toISOString();
    }

    return null;
  }

  // Obtenir les programmations actives
  getScheduledEmbeds() {
    return this.data.scheduled.filter(s => s.status === 'scheduled');
  }

  // Marquer une programmation comme exécutée
  markAsExecuted(scheduleId) {
    const schedule = this.data.scheduled.find(s => s.id === scheduleId);
    if (schedule) {
      schedule.lastRun = new Date().toISOString();
      schedule.nextRun = this.calculateNextRun(schedule.schedule);
      this.saveEmbeds();
    }
  }

  // Convertir les données embed en format Discord.js
  toDiscordEmbed(embedData) {
    const embed = {};

    if (embedData.title) embed.title = embedData.title;
    if (embedData.description) embed.description = embedData.description;
    if (embedData.url) embed.url = embedData.url;
    if (embedData.color) embed.color = parseInt(embedData.color.replace('#', ''), 16);
    if (embedData.timestamp) embed.timestamp = new Date(embedData.timestamp);

    if (embedData.author) {
      embed.author = {};
      if (embedData.author.name) embed.author.name = embedData.author.name;
      if (embedData.author.url) embed.author.url = embedData.author.url;
      if (embedData.author.icon_url) embed.author.iconURL = embedData.author.icon_url;
    }

    if (embedData.thumbnail?.url) embed.thumbnail = { url: embedData.thumbnail.url };
    if (embedData.image?.url) embed.image = { url: embedData.image.url };

    if (embedData.footer) {
      embed.footer = {};
      if (embedData.footer.text) embed.footer.text = embedData.footer.text;
      if (embedData.footer.icon_url) embed.footer.iconURL = embedData.footer.icon_url;
    }

    if (embedData.fields?.length > 0) {
      embed.fields = embedData.fields.map(field => ({
        name: field.name || '',
        value: field.value || '',
        inline: field.inline || false
      }));
    }

    return embed;
  }

  // Convertir les boutons en format Discord.js
  toDiscordComponents(embedData) {
    if (!embedData.buttons?.length) return [];

    const components = [];
    const buttons = embedData.buttons.slice(0, 5); // Max 5 boutons par ligne

    for (let i = 0; i < buttons.length; i += 5) {
      const row = {
        type: 1, // ACTION_ROW
        components: buttons.slice(i, i + 5).map(button => ({
          type: 2, // BUTTON
          style: this.getButtonStyle(button.style),
          label: button.label || '',
          custom_id: button.custom_id || `button_${Date.now()}_${Math.random()}`,
          url: button.url || undefined,
          emoji: button.emoji || undefined,
          disabled: button.disabled || false
        }))
      };
      components.push(row);
    }

    return components;
  }

  getButtonStyle(style) {
    const styles = {
      primary: 1,    // PRIMARY
      secondary: 2,  // SECONDARY
      success: 3,    // SUCCESS
      danger: 4,     // DANGER
      link: 5        // LINK
    };
    return styles[style] || 2;
  }
}

module.exports = new EmbedManager();
