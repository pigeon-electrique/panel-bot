const { getGuildConfig, setGuildConfig } = require('./configManager');

module.exports = {
    async handleButton(interaction, client) {
        const guildId = interaction.guild.id;
        const member = interaction.member;
        const config = getGuildConfig(guildId);
        if (!config) return;

        const logChannel = client.channels.cache.get(config.InactivityLogChannelId);
        
        const inactifRole = config.InactifRoleId 
            ? interaction.guild.roles.cache.get(config.InactifRoleId)
            : interaction.guild.roles.cache.find(r => r.name.toLowerCase() === "inactif");
            
        if (!inactifRole) {
            return interaction.reply({ content: "❌ Le rôle Inactif n'est pas configuré. Utilisez `/setup` pour le définir.", ephemeral: true });
        }

        if (interaction.customId === "set-inactif") {
            const rolesToRemove = member.roles.cache
                .filter(r => r.id !== interaction.guild.id && r.id !== inactifRole.id)
                .map(r => r.id);

            config.PreviousRoles = config.PreviousRoles || {};
            config.PreviousRoles[member.id] = rolesToRemove;

            try {
                await member.roles.remove(rolesToRemove);
                await member.roles.add(inactifRole);

                if (logChannel) logChannel.send(`📴 ${member} est maintenant inactif.`);

                const retourChannel = client.channels.cache.get(config.InactivityReturnChannelId);
                
                if (retourChannel) {
                    const messages = await retourChannel.messages.fetch({ limit: 10 });
                    const alreadyExists = messages.some(msg =>
                        msg.components?.[0]?.components?.some(btn => btn.customId === "unset-inactif")
                    );

                    if (!alreadyExists) {
                        const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

                        const retourEmbed = new EmbedBuilder()
                            .setColor('Orange')
                            .setTitle('🔁 Vous êtes de retour ?')
                            .setDescription("Si vous n'êtes plus inactif, cliquez simplement sur le bouton ci-dessous pour retrouver vos rôles.");

                        const retourRow = new ActionRowBuilder().addComponents(
                            new ButtonBuilder()
                                .setCustomId("unset-inactif")
                                .setLabel("Je ne suis plus inactif")
                                .setStyle(ButtonStyle.Success)
                        );

                        await retourChannel.send({
                            embeds: [retourEmbed],
                            components: [retourRow]
                        });
                    }
                }

                await interaction.reply({
                    content: `✅ Tu es maintenant inactif. Tu pourras redevenir actif via le salon <#${config.InactivityReturnChannelId}>.`,
                    ephemeral: true
                });

                setGuildConfig(guildId, config);
            } catch (e) {
                console.error("Erreur inactif:", e);
            }
        }


        if (interaction.customId === "unset-inactif") {
            const oldRoles = config.PreviousRoles?.[member.id] || [];

            try {
                await member.roles.remove(inactifRole);
                await member.roles.add(oldRoles);

                await interaction.reply({
                    content: "✅ Tu n'es plus inactif, tes rôles ont été restaurés.",
                    ephemeral: true
                });

                if (logChannel) logChannel.send(`✅ ${member} n'est plus inactif.`);

                delete config.PreviousRoles[member.id];
                setGuildConfig(guildId, config);
            } catch (e) {
                console.error("Erreur retour actif:", e);
                await interaction.reply({
                    content: "❌ Une erreur est survenue lors du retour actif.",
                    ephemeral: true
                });
            }
        }

    }
};
