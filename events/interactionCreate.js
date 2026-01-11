const { handleButton } = require('../utils/inactifHandler');
const {
  createRecruitmentChannel,
  handleStaffDecision,
  handleNotifyJoinTicket,
  handleNotifyJoinStaff,
  handleJoinTicket,
  handleDeleteTicket,
} = require('../utils/recruitmentHandler');
const storage = require('../utils/storage');

module.exports = {
    name: "interactionCreate",
    async execute(interaction, client) {

        // === SLASH COMMANDES ===
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) {
                return interaction.reply({
                    content: "❌ Cette commande n'existe pas.",
                    ephemeral: true
                });
            }

            try {
                // Gérer les deux formats : execute() ou run(client, interaction)
                if (command.execute) {
                    await command.execute(interaction);
                } else if (command.run) {
                    await command.run(client, interaction);
                } else {
                    return interaction.reply({
                        content: "❌ Format de commande invalide.",
                        ephemeral: true
                    });
                }
            } catch (error) {
                console.error(`[ERREUR COMMANDE] ${interaction.commandName}`, error);
                const errorMessage = {
                    content: "❌ Une erreur est survenue pendant l'exécution de la commande.",
                    ephemeral: true
                };
                if (interaction.replied || interaction.deferred) {
                    await interaction.editReply(errorMessage).catch(() => null);
                } else {
                    await interaction.reply(errorMessage).catch(() => null);
                }
            }
        }

        // === BOUTONS ===
        if (interaction.isButton()) {
            // Interception des boutons d'inactivité
            if (["set-inactif", "unset-inactif"].includes(interaction.customId)) {
                return handleButton(interaction, client);
            }

            // Gestion des boutons de recrutement
            const [action, target] = interaction.customId.split(':');

            switch (action) {
                case 'recrutement/start':
                case 'recrutement':
                    {
                        const config = storage.getGuildConfig(interaction.guildId);
                        if (!config) {
                            await interaction.reply({ content: 'Configuration manquante.', ephemeral: true });
                            return;
                        }
                        await createRecruitmentChannel(client, interaction, config);
                    }
                    return;

                case 'ticket-join':
                    await handleJoinTicket(client, interaction, target);
                    return;

                case 'ticket-delete':
                    await handleDeleteTicket(client, interaction, target);
                    return;

                case 'notify-join-ticket':
                    await handleNotifyJoinTicket(client, interaction, target);
                    return;

                case 'notify-join-staff':
                    await handleNotifyJoinStaff(client, interaction, target);
                    return;

                case 'staff-accept':
                    await handleStaffDecision(client, interaction, 'accept', target);
                    return;

                case 'staff-refuse':
                    await handleStaffDecision(client, interaction, 'refuse', target);
                    return;
            }

            // Boutons RAS (ronde)
            const button = client.buttons?.get(interaction.customId);
            if (!button) {
                return interaction.reply({
                    content: "❌ Ce bouton est inconnu.",
                    ephemeral: true
                });
            }

            try {
                await button.runInteraction(client, interaction);
            } catch (error) {
                console.error(`[ERREUR BOUTON] ${interaction.customId}`, error);
                return interaction.reply({
                    content: "❌ Une erreur est survenue lors de l'exécution du bouton.",
                    ephemeral: true
                });
            }
        }

        // === AUTRES TYPES === (à étendre si nécessaire)
    }
};
