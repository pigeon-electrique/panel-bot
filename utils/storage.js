const path = require('node:path');
const { ensureFile, readJson, writeJson } = require('fs-extra');

const DATA_DIR = path.join(__dirname, '..', 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const TICKETS_PATH = path.join(DATA_DIR, 'tickets.json');

class Storage {
  constructor() {
    this.config = new Map();
    this.tickets = new Map();
  }

  async init() {
    await ensureFile(CONFIG_PATH);
    await ensureFile(TICKETS_PATH);

    const [configData, ticketsData] = await Promise.all([
      readJson(CONFIG_PATH).catch(() => ({})),
      readJson(TICKETS_PATH).catch(() => ({})),
    ]);

    this.config = new Map(Object.entries(configData));
    this.tickets = new Map(Object.entries(ticketsData));
  }

  async saveConfig() {
    const plain = Object.fromEntries(this.config);
    await writeJson(CONFIG_PATH, plain, { spaces: 2 });
  }

  async saveTickets() {
    const plain = Object.fromEntries(this.tickets);
    await writeJson(TICKETS_PATH, plain, { spaces: 2 });
  }

  getAllTickets() {
    return Array.from(this.tickets.entries()).map(([channelId, data]) => ({ channelId, data }));
  }

  getGuildConfig(guildId) {
    return this.config.get(guildId) ?? null;
  }

  async setGuildConfig(guildId, value) {
    this.config.set(guildId, value);
    await this.saveConfig();
  }

  getTicket(channelId) {
    const ticket = this.tickets.get(channelId);
    return ticket ?? null;
  }

  getTicketByUser(guildId, userId) {
    for (const ticket of this.tickets.values()) {
      if (ticket.guildId === guildId && ticket.userId === userId) {
        return ticket;
      }
    }
    return null;
  }

  getTicketByStaffChannel(staffChannelId) {
    for (const ticket of this.tickets.values()) {
      if (ticket.staffChannelId === staffChannelId) {
        return ticket;
      }
    }
    return null;
  }

  async setTicket(channelId, data) {
    this.tickets.set(channelId, data);
    await this.saveTickets();
  }

  async deleteTicket(channelId) {
    this.tickets.delete(channelId);
    await this.saveTickets();
  }
}

module.exports = new Storage();

