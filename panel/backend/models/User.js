// models/User.js - Modèle User
class User {
  constructor(db) {
    this.db = db
  }

  // Méthodes CRUD pour User
  async findByDiscordId(discordId) {
    // Logique DB
  }

  async create(userData) {
    // Logique DB
  }
}

module.exports = User